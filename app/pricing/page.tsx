import { PLANS } from "@/lib/data";
export const metadata = { title: "VettedPool — Pricing" };
export default function Pricing() {
  return (
    <main className="container-x py-20">
      <h1 className="text-5xl font-normal tracking-tight md:text-6xl">Simple, transparent pricing</h1>
      <p className="mt-5 max-w-2xl text-xl text-muted">Pick the plan that fits how you work with the VettedPool network. Checkout is handled securely by Selar.</p>
      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {PLANS.map((p) => (
          <div key={p.id} className={`flex flex-col rounded-2xl border p-8 ${p.featured ? "border-brand shadow-lg" : "border-line"}`}>
            <div className="text-xl font-medium">{p.name}</div><p className="mt-1 text-muted">{p.blurb}</p>
            <div className="mt-6 text-5xl font-light">${p.price}<span className="text-lg text-muted"> USD</span></div>
            <ul className="mt-6 flex-1 space-y-3">{p.feats.map((f) => <li key={f} className="flex gap-2"><span className="text-brand">✓</span>{f}</li>)}</ul>
            <a href={p.url} target="_blank" rel="noopener noreferrer" className={`mt-8 ${p.featured ? "btn-primary" : "btn-ghost"}`}>Choose {p.name}</a>
          </div>))}
      </div>
      <p className="mt-8 text-sm text-muted">Access upgrades are applied after payment is verified by our team.</p>
    </main>
  );
}
