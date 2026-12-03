import Flash from "@/components/Flash";
import AiMatch from "@/components/AiMatch";
import { requireUser, monthStart, PLAN_LIMIT } from "@/lib/auth";
import { applyToRole } from "../actions";
export default async function Roles({ searchParams }: { searchParams: Promise<any> }) {
  const { sb, user, profile } = await requireUser();
  const [{ data: roles }, { data: mine }, { count: used }, { data: matches }] = await Promise.all([
    sb.from("vp_roles").select("*").eq("status", "open").order("created_at", { ascending: false }),
    sb.from("vp_applications").select("role_id").eq("user_id", user.id),
    sb.from("vp_applications").select("id", { count: "exact", head: true }).eq("user_id", user.id).gte("created_at", monthStart()),
    sb.from("vp_ai_matches").select("role_id,score,reason,created_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(50)]);
  const applied = new Set((mine || []).map((a: any) => a.role_id)); const lim = PLAN_LIMIT[profile.plan];
  const score = new Map<string, any>(); (matches || []).forEach((m: any) => { if (!score.has(m.role_id)) score.set(m.role_id, m); });
  return (<div><h1 className="text-3xl font-medium">Open roles</h1>
    <p className="mb-6 mt-1 text-muted">{used || 0} of {lim === Infinity ? "unlimited" : lim} applications used this month on the {profile.plan} plan.</p>
    <Flash sp={searchParams} /><AiMatch />
    <ul className="space-y-4">{(roles || []).map((r: any) => (
      <li key={r.id} className="rounded-2xl border border-line bg-white p-6"><div className="flex flex-wrap items-start justify-between gap-3">
        <div><h2 className="text-xl font-medium">{r.title}</h2><div className="text-sm text-muted">{r.category} · {r.location} · ${r.rate_min}{r.rate_max && r.rate_max !== r.rate_min ? `–$${r.rate_max}` : ""}/hr</div></div>
        {score.has(r.id) && <span className="rounded-full bg-brand/10 px-3 py-1 text-sm text-brand">AI match {score.get(r.id).score}%</span>}</div>
        <p className="mt-3 text-ink/80">{r.description}</p>{score.has(r.id) && <p className="mt-2 text-sm text-muted">Why: {score.get(r.id).reason}</p>}
        {applied.has(r.id) ? <div className="mt-4 text-sm text-green-700">Applied ✓</div> : (
          <form action={applyToRole} className="mt-4 flex flex-wrap gap-2"><input type="hidden" name="role_id" value={r.id} /><input name="note" placeholder="Short note (optional)" className="input max-w-sm" /><button className="btn-primary">Apply</button></form>)}</li>))}
      {!roles?.length && <li className="text-muted">No open roles yet.</li>}</ul></div>);
}
