import Link from "next/link";
import { requireUser } from "@/lib/auth";
export const dynamic = "force-dynamic";
export default async function DashLayout({ children }: { children: React.ReactNode }) {
  const { sb, user, profile, setupError } = await requireUser();
  if (setupError) return (
    <main className="container-x py-20"><div className="max-w-2xl rounded-2xl border border-amber-300 bg-amber-50 p-8">
      <h1 className="text-2xl font-medium">Database setup needed</h1>
      <p className="mt-3 text-ink/80">Signed in as {user.email}, but the database tables aren't ready ({setupError}). Run <code>supabase/schema.sql</code> in the Supabase SQL editor, then refresh.</p></div></main>);
  const { count } = await sb.from("vp_notifications").select("id", { count: "exact", head: true }).eq("read", false);
  const company = profile.account_type === "company";
  const links: [string, string][] = [["Overview", "/dashboard"], ...(company ? [["Post & manage roles", "/dashboard/company"]] as [string, string][] : [["Open roles", "/dashboard/roles"], ["My applications", "/dashboard/applications"]] as [string, string][]), ["Notifications" + (count ? ` (${count})` : ""), "/dashboard/notifications"], ["Profile", "/dashboard/profile"], ["Billing", "/dashboard/billing"], ...(profile.is_admin ? [["Admin", "/dashboard/admin"]] as [string, string][] : [])];
  return (
    <div className="min-h-[calc(100vh-74px)] bg-soft"><div className="container-x grid gap-8 py-10 lg:grid-cols-[230px_1fr]">
      <aside className="h-fit rounded-2xl border border-line bg-white p-3">
        <div className="px-3 py-3"><div className="font-medium">{profile.full_name || "Your account"}</div><div className="truncate text-sm text-muted">{user.email}</div>
          <span className="mt-2 inline-block rounded-full bg-soft px-2.5 py-0.5 text-xs capitalize">{profile.plan} plan · {profile.account_type}</span></div>
        <nav className="flex flex-wrap gap-1 lg:block">{links.map(([l, h]) => <Link key={h} href={h} className="block rounded-lg px-3 py-2 text-[15px] hover:bg-soft">{l}</Link>)}</nav>
        <form action="/auth/signout" method="post" className="px-3 pb-2 pt-2"><button className="text-sm text-muted hover:text-ink">Sign out</button></form>
      </aside>
      <section className="min-w-0">{children}</section></div></div>);
}
