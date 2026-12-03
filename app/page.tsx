import Link from "next/link";
import { ROLES, NEWS } from "@/lib/data";
import Leaderboards from "@/components/Leaderboard";
import { createClient } from "@/lib/supabase/server";

const HERO_LINKS = [
  ["Find work", "Join our network of vetted experts solving AI challenges", "/signup?type=expert"],
  ["Evaluate AI", "See how AI performs on valuable, real-world work", "/research"],
  ["Build evals", "Evaluate AI against professional standards", "/enterprise"],
  ["Sell data", "Monetize your business data", "/enterprise#data"],
];
export const dynamic = "force-dynamic";
export default async function Home() {
  let live: { slug: string; title: string; rate: string; sub: string }[] = ROLES.slice(0, 3).map((r) => ({ slug: r.slug, title: r.title, rate: r.rate, sub: "Open role" }));
  let stats: [string, string, string][] = [["—", "", "Average role rate"], ["—", "", "Open roles"], ["—", "", "Fields covered"]];
  try {
    const { data } = await (await createClient()).from("vp_roles").select("slug,title,category,rate_min,rate_max").eq("status", "open").order("created_at", { ascending: false });
    if (data?.length) {
      const fmt = (r: any) => `$${r.rate_min}${r.rate_max && r.rate_max !== r.rate_min ? `–$${r.rate_max}` : ""}/hr`;
      live = data.slice(0, 3).map((r: any) => ({ slug: r.slug || r.title, title: r.title, rate: fmt(r), sub: r.category || "Open role" }));
      const mids = data.filter((r: any) => r.rate_min).map((r: any) => (r.rate_min + (r.rate_max || r.rate_min)) / 2);
      const avg = mids.length ? Math.round(mids.reduce((x: number, y: number) => x + y, 0) / mids.length) : 0;
      stats = [[avg ? `$${avg}` : "—", "/hr", "Average role rate"], [String(data.length), "", "Open roles"], [String(new Set(data.map((r: any) => r.category).filter(Boolean)).size), "", "Fields covered"]];
    }
  } catch {}
  return (
    <main>
      <section className="container-x grid min-h-[620px] gap-12 py-16 lg:grid-cols-2 lg:items-end lg:py-24">
        <h1 className="text-[44px] font-normal leading-[1.1] tracking-tight sm:text-6xl lg:text-[68px]">
          <span className="font-medium">VettedPool</span> is organizing human intelligence to power the AI economy.
        </h1>
        <ul className="divide-y divide-line">
          {HERO_LINKS.map(([t, d, h]) => (
            <li key={t}><Link href={h} className="group block py-7">
              <div className="flex items-center gap-2 text-3xl font-normal">{t}<span className="text-muted transition group-hover:translate-x-1">›</span></div>
              <div className="mt-1.5 text-lg text-muted">{d}</div></Link></li>))}
        </ul>
      </section>

      <section className="bg-gradient-to-br from-[#1b1340] via-[#3a2a8f] to-[#8a5a2b] text-white">
        <div className="container-x grid gap-12 py-16 lg:grid-cols-2 lg:py-24">
          <div className="flex flex-col justify-between gap-16"><div className="text-xl">Experts</div>
            <div className="space-y-8">
              {stats.map(([v, u, l]) => (
                <div key={l} className="border-b border-white/15 pb-6 last:border-0"><div className="text-6xl font-light md:text-7xl">{v}<span className="text-3xl">{u}</span></div><div className="mt-1 text-lg text-white/70">{l}</div></div>))}
            </div></div>
          <div className="self-end rounded-2xl bg-black/20 p-6 backdrop-blur">
            <div className="mb-4 text-white/80">Latest roles</div>
            {live.slice(0, 3).map((r) => (
              <div key={r.slug} className="flex justify-between gap-4 border-t border-white/15 py-5"><div><div className="text-xl">{r.title}</div><div className="mt-1 text-white/60">{r.sub}</div></div><div className="whitespace-nowrap text-lg">{r.rate}</div></div>))}
            <Link href="/signup?type=expert" className="mt-4 inline-block rounded-lg border border-white/30 px-5 py-3 hover:bg-white/10">View all roles</Link>
          </div>
        </div>
      </section>

      <section className="container-x py-20">
        <h2 className="text-5xl font-normal tracking-tight md:text-6xl">Industry partner benchmarks</h2>
        <p className="mt-6 max-w-2xl text-xl leading-8 text-muted">VettedPool collaborates with enterprises to build benchmarks that measure AI capabilities relevant to their specific industries, products, and workflows.</p>
        <div className="mt-14"><Leaderboards /></div>
      </section>

      <section className="container-x pb-24">
        <h2 className="mb-10 text-4xl font-normal tracking-tight">Latest from VettedPool</h2>
        <div className="overflow-hidden rounded-2xl border border-line md:grid md:grid-cols-2">
          <div className="relative flex min-h-[320px] items-end bg-gradient-to-br from-[#0b0640] via-[#4f46e5] to-[#c9c8ff] p-8"><div className="text-[140px] font-semibold leading-none text-white">20B</div>
            <span className="absolute left-8 top-8 rounded-full border border-white/70 px-3 py-1 text-white">Series D</span></div>
          <div className="flex flex-col justify-between p-8 md:p-10"><div><div className="text-lg text-muted">{NEWS[0].date}</div>
            <h3 className="mt-4 text-4xl font-medium leading-tight md:text-5xl">{NEWS[0].title}</h3><p className="mt-5 text-lg leading-8 text-ink/80">{NEWS[0].body}</p></div>
            <div className="mt-8 text-muted">{NEWS[0].tag}</div></div>
        </div>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {NEWS.slice(1).map((n) => (<div key={n.title} className="flex min-h-[300px] flex-col justify-between rounded-2xl border border-line p-8"><div><div className="text-muted">{n.date}</div><h3 className="mt-6 text-3xl font-normal leading-tight">{n.title}</h3></div><div className="text-muted">{n.tag}</div></div>))}
        </div>
      </section>
    </main>
  );
}
