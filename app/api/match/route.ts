import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const MAX_RUNS_PER_DAY = 5;
export async function POST() {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return NextResponse.json({ error: "AI matching isn't configured yet (GEMINI_API_KEY missing)." }, { status: 503 });
  const sb = await createClient(); const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  const { data: p } = await sb.from("vp_profiles").select("headline,bio,skills,hourly_rate").eq("id", user.id).single();
  if (!p?.headline && !p?.skills && !p?.bio) return NextResponse.json({ error: "Add a headline, bio or skills to your profile first." }, { status: 400 });
  const since = new Date(Date.now() - 864e5).toISOString();
  const { count } = await sb.from("vp_ai_runs").select("id", { count: "exact", head: true }).eq("user_id", user.id).gte("created_at", since);
  if ((count || 0) >= MAX_RUNS_PER_DAY) return NextResponse.json({ error: "Daily matching limit reached. Try again tomorrow." }, { status: 429 });
  const { data: roles } = await sb.from("vp_roles").select("id,title,description,category,rate_min,rate_max").eq("status", "open").limit(40);
  if (!roles?.length) return NextResponse.json({ error: "No open roles to match." }, { status: 400 });

  const prompt = `You match experts to roles. Score each role 0-100 for fit with the expert. Be honest; low scores are fine. Reply as JSON array of {"id": string, "score": integer, "reason": string under 140 chars}.\nEXPERT: ${JSON.stringify(p)}\nROLES: ${JSON.stringify(roles)}`;
  let items: any;
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_MODEL || "gemini-2.5-flash"}:generateContent`, {
      method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json", temperature: 0.2 } }) });
    if (!res.ok) return NextResponse.json({ error: `AI provider error (${res.status}).` }, { status: 502 });
    const j = await res.json(); items = JSON.parse(j.candidates?.[0]?.content?.parts?.[0]?.text || "[]");
  } catch { return NextResponse.json({ error: "Could not parse AI response." }, { status: 502 }); }
  const valid = new Set(roles.map((r: any) => r.id));
  const rows = (Array.isArray(items) ? items : []).filter((x: any) => valid.has(x?.id) && Number.isFinite(x?.score))
    .map((x: any) => ({ role_id: x.id, score: Math.max(0, Math.min(100, Math.round(x.score))), reason: String(x.reason || "").slice(0, 200) }));
  if (!rows.length) return NextResponse.json({ error: "AI returned no usable matches." }, { status: 502 });
  const { data: run } = await sb.from("vp_ai_runs").insert({ user_id: user.id }).select("id").single();
  const { error } = await sb.from("vp_ai_matches").insert(rows.map((r) => ({ ...r, user_id: user.id, run_id: run?.id })));
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ count: rows.length });
}
