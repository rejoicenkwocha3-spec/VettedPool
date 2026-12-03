import Link from "next/link";
import Logo from "./Logo";
const COLS: [string, [string, string][]][] = [
  ["Research", [["Benchmarks", "/research"], ["Evaluations", "/research#evals"], ["Post-training data", "/research#data"]]],
  ["Enterprise", [["AI labs", "/enterprise"], ["Companies", "/enterprise#companies"], ["Sell data", "/enterprise#data"]]],
  ["Experts", [["Find work", "/experts"], ["Open roles", "/experts#roles"], ["Vetting", "/experts#vetting"]]],
  ["Company", [["About", "/company"], ["Pricing", "/pricing"], ["Contact", "/contact"]]],
];
export default function Footer() {
  return (
    <footer className="bg-ink text-white">
      <div className="container-x grid gap-12 py-16 md:grid-cols-[1.4fr_repeat(4,1fr)]">
        <div><Logo light /><p className="mt-4 max-w-xs text-[15px] text-white/60">Vetted experts, matched to the teams building and evaluating AI.</p></div>
        {COLS.map(([t, links]) => (
          <div key={t}><div className="mb-4 text-sm text-white/50">{t}</div>
            <ul className="space-y-2.5">{links.map(([l, h]) => (<li key={l}><Link href={h} className="text-[15px] text-white/85 hover:text-white">{l}</Link></li>))}</ul></div>
        ))}
      </div>
      <div className="border-t border-white/10"><div className="container-x flex flex-col justify-between gap-2 py-6 text-sm text-white/50 md:flex-row">
        <span>© {new Date().getFullYear()} VettedPool. All rights reserved.</span>
        <span className="flex gap-5"><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/contact">Support</Link></span></div></div>
    </footer>
  );
}
