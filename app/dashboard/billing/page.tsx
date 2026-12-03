import Flash from "@/components/Flash";
import { requireUser, monthStart, PLAN_LIMIT } from "@/lib/auth";
import { PLANS } from "@/lib/data";
import { submitClaim } from "../actions";
export default async function Billing({ searchParams }: { searchParams: Promise<any> }) {
  const { sb, user, profile } = await requireUser();
  const [{ data: claims }, { count: used }] = await Promise.all([
    sb.from("vp_payment_claims").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
    sb.from("vp_applications").select("id", { count: "exact", head: true }).eq("user_id", user.id).gte("created_at", monthStart())]);
  const lim = PLAN_LIMIT[profile.plan];
  return (<div><h1 className="mb-6 text-3xl font-medium">Billing</h1><Flash sp={searchParams} />
    <div className="rounded-2xl border border-line bg-white p-6"><div className="text-muted">Current plan</div><div className="text-3xl font-light capitalize">{profile.plan}</div>
      <div className="mt-2 text-sm text-muted">Applications this month: {used || 0} / {lim === Infinity ? "unlimited" : lim}</div></div>
    <div className="mt-6 grid gap-4 md:grid-cols-3">{PLANS.map((p) => (<div key={p.id} className="rounded-2xl border border-line bg-white p-6"><div className="font-medium">{p.name}</div><div className="text-3xl font-light">${p.price}</div>
      <a href={p.url} target="_blank" rel="noopener noreferrer" className="btn-primary mt-4 w-full">Pay on Selar</a></div>))}</div>
    <form action={submitClaim} className="mt-6 space-y-3 rounded-2xl border border-line bg-white p-6"><h2 className="font-medium">Already paid? Confirm your payment</h2>
      <p className="text-sm text-muted">Enter the plan and the order reference from your Selar receipt. We verify it and activate your plan.</p>
      <select name="plan" className="input max-w-xs">{PLANS.map((p) => <option key={p.id} value={p.id}>{p.name} (${p.price})</option>)}</select>
      <input name="reference" required placeholder="Selar order reference" className="input max-w-md" /><button className="btn-primary">Submit for verification</button></form>
    <h2 className="mb-3 mt-8 font-medium">Payment history</h2><ul className="space-y-2">{(claims || []).map((c: any) => <li key={c.id} className="rounded-xl border border-line bg-white px-4 py-3 text-sm">{c.plan} · {c.reference} · <b className="capitalize">{c.status}</b></li>)}{!claims?.length && <li className="text-muted">No payments submitted.</li>}</ul></div>);
}
