import { redirect } from "next/navigation";
import Flash from "@/components/Flash";
import { requireUser } from "@/lib/auth";
import { postRole, setRoleStatus, setApplicationStatus } from "../actions";
const STATUSES = ["submitted", "reviewing", "shortlisted", "hired", "declined"];
export default async function Company({ searchParams }: { searchParams: Promise<any> }) {
  const { sb, user, profile } = await requireUser();
  if (profile.account_type !== "company") redirect("/dashboard");
  const { data: roles } = await sb.from("vp_roles").select("*").eq("posted_by", user.id).order("created_at", { ascending: false });
  const { data: apps } = await sb.from("vp_applications").select("id,role_id,status,note,created_at,profiles:vp_profiles(full_name,headline,skills,hourly_rate,email)").in("role_id", (roles || []).map((r: any) => r.id));
  return (<div><h1 className="mb-6 text-3xl font-medium">Post & manage roles</h1><Flash sp={searchParams} />
    <form action={postRole} className="grid gap-3 rounded-2xl border border-line bg-white p-6 md:grid-cols-2">
      <input name="title" required placeholder="Role title" className="input md:col-span-2" /><input name="category" placeholder="Category (e.g. Legal)" className="input" />
      <div className="flex gap-2"><input name="rate_min" type="number" placeholder="Min $/hr" className="input" /><input name="rate_max" type="number" placeholder="Max $/hr" className="input" /></div>
      <textarea name="description" required rows={3} placeholder="What will the expert do?" className="input md:col-span-2" /><button className="btn-primary md:w-fit">Post role</button></form>
    <div className="mt-8 space-y-6">{(roles || []).map((r: any) => { const ra = (apps || []).filter((a: any) => a.role_id === r.id); return (
      <div key={r.id} className="rounded-2xl border border-line bg-white p-6"><div className="flex items-center justify-between gap-3"><div><h2 className="text-xl font-medium">{r.title}</h2><div className="text-sm text-muted">{r.status} · {ra.length} applicant{ra.length === 1 ? "" : "s"}</div></div>
        <form action={setRoleStatus}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="status" value={r.status === "open" ? "closed" : "open"} /><button className="btn-ghost">{r.status === "open" ? "Close" : "Reopen"}</button></form></div>
        <ul className="mt-4 divide-y divide-line">{ra.map((a: any) => (<li key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-3"><div><div className="font-medium">{a.profiles?.full_name || a.profiles?.email}</div><div className="text-sm text-muted">{a.profiles?.headline} {a.profiles?.skills ? `· ${a.profiles.skills}` : ""}</div>{a.note && <div className="text-sm">“{a.note}”</div>}</div>
          <form action={setApplicationStatus} className="flex gap-2"><input type="hidden" name="id" value={a.id} /><select name="status" defaultValue={a.status} className="input w-auto">{STATUSES.map((s) => <option key={s}>{s}</option>)}</select><button className="btn-ghost">Update</button></form></li>))}</ul></div>); })}
      {!roles?.length && <p className="text-muted">You haven't posted any roles yet.</p>}</div></div>);
}
