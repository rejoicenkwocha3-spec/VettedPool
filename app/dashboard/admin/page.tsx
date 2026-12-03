import { redirect } from "next/navigation";
import Flash from "@/components/Flash";
import { requireUser } from "@/lib/auth";
import { decideClaim, setPlan } from "../actions";
export default async function Admin({ searchParams }: { searchParams: Promise<any> }) {
  const { sb, profile } = await requireUser();
  if (!profile.is_admin) redirect("/dashboard");
  const [{ data: claims }, { data: users }, { data: msgs }] = await Promise.all([
    sb.from("vp_payment_claims").select("*,profiles:vp_profiles(email,full_name)").eq("status", "pending").order("created_at"),
    sb.from("vp_profiles").select("id,email,full_name,account_type,plan").order("created_at", { ascending: false }).limit(100),
    sb.from("vp_contact_messages").select("*").order("created_at", { ascending: false }).limit(20)]);
  return (<div><h1 className="mb-6 text-3xl font-medium">Admin</h1><Flash sp={searchParams} />
    <h2 className="mb-3 font-medium">Pending payment claims</h2><ul className="space-y-3">{(claims || []).map((c: any) => (<li key={c.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white p-5">
      <div><div>{c.profiles?.email} → <b>{c.plan}</b></div><div className="text-sm text-muted">Ref: {c.reference}</div></div>
      <div className="flex gap-2">{["approve", "reject"].map((d) => <form key={d} action={decideClaim}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="user_id" value={c.user_id} /><input type="hidden" name="plan" value={c.plan} /><input type="hidden" name="decision" value={d} /><button className={d === "approve" ? "btn-primary" : "btn-ghost"}>{d === "approve" ? "Approve" : "Reject"}</button></form>)}</div></li>))}{!claims?.length && <li className="text-muted">None pending.</li>}</ul>
    <h2 className="mb-3 mt-8 font-medium">Users</h2><ul className="space-y-2">{(users || []).map((u: any) => (<li key={u.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-white px-4 py-2 text-sm"><span>{u.email} · {u.account_type}</span>
      <form action={setPlan} className="flex gap-2"><input type="hidden" name="user_id" value={u.id} /><select name="plan" defaultValue={u.plan} className="input w-auto py-1">{["free", "starter", "growth", "pro"].map((p) => <option key={p}>{p}</option>)}</select><button className="btn-ghost py-1">Set</button></form></li>))}</ul>
    <h2 className="mb-3 mt-8 font-medium">Contact messages</h2><ul className="space-y-2">{(msgs || []).map((m: any) => <li key={m.id} className="rounded-xl border border-line bg-white px-4 py-3 text-sm"><b>{m.name}</b> ({m.email}) · {m.topic}<div>{m.message}</div></li>)}{!msgs?.length && <li className="text-muted">None.</li>}</ul></div>);
}
