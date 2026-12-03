"use client";
import { useState } from "react";
import { BOARDS, type Board } from "@/lib/data";

function Card({ b }: { b: Board }) {
  const [tab, setTab] = useState(b.tabs[0]);
  const dark = b.key !== "accounting";
  const fg = dark ? "text-white" : "text-ink";
  return (
    <div className="overflow-hidden rounded-2xl border border-line">
      <div className={`flex flex-col justify-between gap-6 p-8 md:flex-row md:p-10 ${fg}`} style={{ background: b.bg }}>
        <div><h3 className="text-4xl font-medium md:text-[40px]">{b.name}</h3><p className={`mt-3 max-w-md text-lg leading-8 ${dark ? "text-white/90" : "text-ink/80"}`}>{b.blurb}</p></div>
        <div className="md:text-right"><div className={`text-lg ${dark ? "text-white/60" : "text-ink/60"}`}>In partnership with</div><div className="mt-2 text-3xl font-semibold tracking-wide">{b.partner}</div></div>
      </div>
      <div className="bg-white p-8 md:p-10">
        <h4 className="text-3xl font-medium">{b.title}</h4>
        <p className="mt-3 max-w-4xl text-lg leading-8 text-muted">{b.desc}</p>
        <div className="mt-8 flex gap-3">
          {b.tabs.map((t) => (<button key={t} onClick={() => setTab(t)} className="rounded-lg px-5 py-3 text-[17px] transition" style={t === tab ? { background: b.bg, color: dark ? "#fff" : "#0b1020" } : { background: "#f2f3f6" }}>{t}</button>))}
        </div>
        {tab === "Leaderboard" ? (
          <div className="mt-10 space-y-7">
            {b.rows.map(([n, lvl, score, ci, w]) => (
              <div key={n}>
                <div className="flex items-baseline justify-between"><div className="text-2xl font-medium">{n} <span className="text-base font-normal text-muted">{lvl}</span></div>
                  <div className="font-mono text-xl">{score}% <span className="text-sm text-muted">±{ci.toFixed(1)}%</span></div></div>
                <div className="relative mt-3 h-2 rounded-full bg-soft">
                  <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${w}%`, background: `linear-gradient(90deg, ${b.bg}, ${b.accent})` }} />
                  <div className="absolute top-1/2 h-px bg-ink/40" style={{ left: `${Math.max(w - ci, 0)}%`, width: `${ci * 2}%` }} />
                </div>
              </div>))}
            <p className="text-xs text-muted">Illustrative sample figures for demonstration. Real results will be published here.</p>
          </div>
        ) : (<p className="mt-10 rounded-xl bg-soft p-6 text-muted">The {tab.toLowerCase()} for {b.title} will be published here.</p>)}
      </div>
    </div>
  );
}
export default function Leaderboards() { return <div className="space-y-8">{BOARDS.map((b) => <Card key={b.key} b={b} />)}</div>; }
