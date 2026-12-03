"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
export default function AiMatch() {
  const r = useRouter(); const [busy, setBusy] = useState(false); const [msg, setMsg] = useState("");
  async function run() {
    setBusy(true); setMsg("");
    try { const res = await fetch("/api/match", { method: "POST" }); const j = await res.json();
      if (!res.ok) setMsg(j.error || "Matching failed."); else { setMsg(`Scored ${j.count} roles.`); r.refresh(); }
    } catch { setMsg("Network error."); } finally { setBusy(false); }
  }
  return (<div className="mb-6 flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-white p-5">
    <div className="flex-1"><div className="font-medium">AI role matching</div><div className="text-sm text-muted">Scores open roles against your profile. Fill in your profile first.</div></div>
    {msg && <span className="text-sm">{msg}</span>}<button onClick={run} disabled={busy} className="btn-primary disabled:opacity-60">{busy ? "Matching…" : "Match me"}</button></div>);
}
