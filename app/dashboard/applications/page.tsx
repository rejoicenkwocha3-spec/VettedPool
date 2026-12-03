import Flash from "@/components/Flash";
import { requireUser } from "@/lib/auth";
import { withdraw } from "../actions";
export default async function Apps({ searchParams }: { searchParams: Promise<any> }) {
  const { sb, user } = await requireUser();
  const { data } = await sb.from("vp_applications").select("id,status,created_at,note,roles:vp_roles(title,rate_min,rate_max)").eq("user_id", user.id).order("created_at", { ascending: false });
  return (<div><h1 className="mb-6 text-3xl font-medium">My applications</h1><Flash sp={searchParams} />
    <ul className="space-y-3">{(data || []).map((a: any) => (<li key={a.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white p-5">
      <div><div className="font-medium">{a.roles?.title}</div><div className="text-sm text-muted">Applied {new Date(a.created_at).toLocaleDateString()}</div></div>
      <div className="flex items-center gap-3"><span className="rounded-full bg-soft px-3 py-1 text-sm capitalize">{a.status}</span>
        {a.status === "submitted" && <form action={withdraw}><input type="hidden" name="id" value={a.id} /><button className="btn-ghost">Withdraw</button></form>}</div></li>))}
      {!data?.length && <li className="text-muted">You haven't applied to any roles yet.</li>}</ul></div>);
}
