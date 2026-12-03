import Flash from "@/components/Flash";
import { requireUser } from "@/lib/auth";
import { markAllRead } from "../actions";
export default async function Notes({ searchParams }: { searchParams: Promise<any> }) {
  const { sb } = await requireUser();
  const { data } = await sb.from("vp_notifications").select("*").order("created_at", { ascending: false }).limit(50);
  return (<div><div className="mb-6 flex items-center justify-between"><h1 className="text-3xl font-medium">Notifications</h1><form action={markAllRead}><button className="btn-ghost">Mark all read</button></form></div><Flash sp={searchParams} />
    <ul className="space-y-3">{(data || []).map((n: any) => (<li key={n.id} className={`rounded-2xl border bg-white p-5 ${n.read ? "border-line" : "border-brand"}`}><div className="font-medium">{n.title}</div><div className="text-ink/80">{n.body}</div><div className="mt-1 text-xs text-muted">{new Date(n.created_at).toLocaleString()}</div></li>))}
      {!data?.length && <li className="text-muted">Nothing yet.</li>}</ul></div>);
}
