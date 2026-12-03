import Link from "next/link";
import { notFound } from "next/navigation";
const PAGES: Record<string, { title: string; lead: string; blocks: [string, string][] }> = {
  research: { title: "Research", lead: "Rigorous evaluations and post-training data from verified professionals.", blocks: [["Benchmarks", "Open, industry-partnered benchmarks that score agents on finished professional work."], ["Evaluations", "Custom rubrics written and graded by practising experts, with confidence intervals reported."], ["Post-training data", "Expert demonstrations, preference rankings and critiques for model improvement."]] },
  enterprise: { title: "Enterprise", lead: "Expert capacity and evaluation infrastructure for AI labs and companies.", blocks: [["For AI labs", "Staff expert teams across medicine, law, finance and engineering in days, not months."], ["For companies", "Build evals that measure whether an agent is ready to carry real responsibility."], ["Sell your data", "License proprietary business data to teams training domain-specific models."]] },
  experts: { title: "Experts", lead: "Get paid for what you know. Work flexibly on projects that shape AI.", blocks: [["Find work", "Browse open roles matched to your credentials and experience."], ["Open roles", "Surgeons, attorneys, accountants, engineers and more — rates from $69 to $200/hr."], ["How vetting works", "A short AI-led interview verifies your expertise, then matches you with fitting projects."]] },
  company: { title: "Company", lead: "We're organizing human intelligence to power the AI economy.", blocks: [["Mission", "Make expert judgement a scalable input to every AI system."], ["Approach", "Interview, verify, match, and pay — one pipeline from credential to contract."], ["Careers", "We're hiring across engineering, operations and research. Write to us via the contact page."]] },
  contact: { title: "Contact", lead: "Questions about the network, enterprise projects or your account?", blocks: [["Support", "Email support@vettedpool.com and we'll reply within one business day."], ["Enterprise", "Tell us about your project and we'll scope a pilot."]] },
  privacy: { title: "Privacy Policy", lead: "How we handle your information.", blocks: [["Summary", "We collect only what is needed to run your account and match you with work. Replace this placeholder with your counsel-approved policy before launch."]] },
  terms: { title: "Terms of Service", lead: "The rules for using VettedPool.", blocks: [["Summary", "Placeholder terms — replace with counsel-approved text before launch."]] },
};
export function generateStaticParams() { return Object.keys(PAGES).map((slug) => ({ slug })); }
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const p = PAGES[(await params).slug]; if (!p) notFound();
  return (
    <main>
      <section className="container-x py-20"><h1 className="text-5xl font-normal tracking-tight md:text-7xl">{p.title}</h1><p className="mt-6 max-w-2xl text-xl leading-8 text-muted">{p.lead}</p>
        <div className="mt-8 flex gap-3"><Link href="/signup" className="btn-primary">Get started</Link><Link href="/signin" className="btn-ghost">Sign in</Link></div></section>
      <section className="container-x grid gap-6 pb-24 md:grid-cols-3">
        {p.blocks.map(([t, d]) => (<div key={t} id={t.toLowerCase().replace(/[^a-z]+/g, "-")} className="rounded-2xl border border-line p-8"><h2 className="text-2xl font-medium">{t}</h2><p className="mt-3 text-lg leading-8 text-muted">{d}</p></div>))}
      </section>
    </main>
  );
}
