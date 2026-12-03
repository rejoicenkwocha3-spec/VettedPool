import Link from "next/link";
import { requireUser, monthStart, PLAN_LIMIT } from "@/lib/auth";
export default async function Overview() {
  const { sb, user, profile } = await requireUser();
  const company = profile.account_type === "company";
  const [{ count: apps }, { count: month }, { count: roles }] = await Promise.all([
    sb.from("vp_applications").select("id", { count: "exact", head: true }).eq("user_id", user.id),
    sb.from("vp_applications").select("id", { count: "exact", head: true }).eq("user_id", user.id).gte("created_at", monthStart()),
    company ? sb.from("vp_roles").select("id", { count: "exact", head: true }).eq("posted_by", user.id) : sb.from("vp_roles").select("id", { count: "exact", head: true }).eq("status", "open")]);
  const lim = PLAN_LIMIT[profile.plan];
  const done = [profile.full_name, profile.headline, profile.bio, profile.skills, profile.hourly_rate].filter(Boolean).length;
  const cards: [string, string | number][] = company ? [["Roles posted", roles || 0], ["Plan", profile.plan]] : [["Open roles", roles || 0], ["Applications", apps || 0], ["Used this month", `${month || 0} / ${lim === Infinity ? "∞" : lim}`]];
  return (<div>
    <h1 className="text-4xl font-medium tracking-tight">Welcome{profile.full_name ? `, ${profile.full_name}` : ""}</h1>
    <div className="mt-8 grid gap-4 sm:grid-cols-3">{cards.map(([l, v]) => <div key={l} className="rounded-2xl border border-line bg-white p-6"><div className="text-muted">{l}</div><div className="mt-2 text-4xl font-light capitalize">{v}</div></div>)}</div>
    <div className="mt-6 rounded-2xl border border-line bg-white p-6"><div className="font-medium">Profile completeness: {done * 20}%</div>
      <div className="mt-3 h-2 rounded-full bg-soft"><div className="h-2 rounded-full bg-brand" style={{ width: `${done * 20}%` }} /></div>
      {done < 5 && <Link href="/dashboard/profile" className="mt-4 inline-block text-brand">Complete your profile →</Link>}</div>
    <div className="mt-6 flex gap-3">{company ? <Link href="/dashboard/company" className="btn-primary">Post a role</Link> : <Link href="/dashboard/roles" className="btn-primary">Browse roles</Link>}<Link href="/pricing" className="btn-ghost">View plans</Link></div>
  </div>);
}
