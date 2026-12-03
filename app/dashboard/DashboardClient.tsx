"use client";
import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { ROLES } from "@/lib/data";

export default function DashboardClient({ email, meta }: { email: string; meta: Record<string, any> }) {
  const [m, setM] = useState(meta); const [note, setNote] = useState(""); const [busy, setBusy] = useState(false);
  const applied: string[] = m.applications || [];
  async function save(patch: Record<string, any>, ok: string) {
    setBusy(true); setNote("");
    const { data, error } = await createClient().auth.updateUser({ data: patch });
    setBusy(false);
    if (error) return setNote(error.message);
    setM(data.user?.user_metadata || { ...m, ...patch }); setNote(ok);
  }
  const apply = (slug: string) => save({ applications: applied.includes(slug) ? applied.filter((s) => s !== slug) : [...applied, slug] }, applied.includes(slug) ? "Application withdrawn." : "Application submitted.");
  return (
    <main className="min-h-[calc(100vh-74px)] bg-soft py-12">
      <div className="container-x">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div><h1 className="text-4xl font-medium tracking-tight">Welcome{m.full_name ? `, ${m.full_name}` : ""}</h1><p className="mt-1 text-muted">{email} · {m.account_type === "company" ? "Company account" : "Expert account"}</p></div>
          <form action="/auth/signout" method="post"><button className="btn-ghost">Sign out</button></form>
        </div>
        {note && <div role="status" className="mt-6 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800">{note}</div>}
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.3fr]">
          <form onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); save({ full_name: f.get("full_name"), headline: f.get("headline"), skills: String(f.get("skills") || ""), hourly_rate: f.get("rate") }, "Profile saved."); }} className="space-y-4 rounded-2xl border border-line bg-white p-7">
            <h2 className="text-xl font-medium">Your profile</h2>
            {[["full_name", "Full name", m.full_name], ["headline", "Headline (e.g. Cardiac surgeon, 12 yrs)", m.headline], ["skills", "Skills (comma separated)", m.skills], ["rate", "Target hourly rate (USD)", m.hourly_rate]].map(([k, l, v]) => (
              <label key={k as string} className="block"><span className="mb-1.5 block text-sm font-medium">{l}</span><input name={k as string} defaultValue={(v as string) || ""} className="input" /></label>))}
            <button disabled={busy} className="btn-primary">Save profile</button>
          </form>
          <div className="rounded-2xl border border-line bg-white p-7">
            <h2 className="text-xl font-medium">Open roles</h2>
            <ul className="mt-4 divide-y divide-line">{ROLES.map((r) => (
              <li key={r.slug} className="flex items-center justify-between gap-4 py-4"><div><div className="font-medium">{r.title}</div><div className="text-sm text-muted">{r.rate} · {r.hired} recently hired</div></div>
                <button disabled={busy} onClick={() => apply(r.slug)} className={applied.includes(r.slug) ? "btn-ghost" : "btn-primary"}>{applied.includes(r.slug) ? "Applied ✓" : "Apply"}</button></li>))}</ul>
            <p className="mt-5 text-sm text-muted">{applied.length} application{applied.length === 1 ? "" : "s"} submitted. Need more capacity? <Link href="/pricing" className="text-brand">View plans</Link>.</p>
          </div>
        </div>
      </div>
    </main>
  );
}
