"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Logo from "./Logo";
import { createClient } from "@/lib/supabase/client";

const MENU = [
  { label: "Research", items: [["Benchmarks", "/research"], ["Evaluations", "/research#evals"], ["Post-training data", "/research#data"]] },
  { label: "Enterprise", items: [["For AI labs", "/enterprise"], ["For companies", "/enterprise#companies"], ["Sell your data", "/enterprise#data"]] },
  { label: "Experts", items: [["Find work", "/experts"], ["Open roles", "/experts#roles"], ["How vetting works", "/experts#vetting"]] },
  { label: "Company", items: [["About", "/company"], ["Pricing", "/pricing"], ["Contact", "/contact"]] },
];

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    const sb = createClient();
    sb.auth.getUser().then(({ data }) => setSignedIn(!!data.user));
    const { data: sub } = sb.auth.onAuthStateChange((_e, s) => setSignedIn(!!s?.user));
    return () => sub.subscription.unsubscribe();
  }, []);
  return (
    <header className="sticky top-0 z-40 border-b border-line/60 bg-white/90 backdrop-blur">
      <div className="container-x flex h-[74px] items-center justify-between">
        <div className="flex items-center gap-10">
          <Logo />
          <nav className="hidden items-center gap-1 lg:flex">
            {MENU.map((m) => (
              <div key={m.label} className="group relative">
                <button className="flex items-center gap-1.5 rounded-md px-3 py-2 text-[17px] text-ink/90 hover:text-brand">
                  {m.label}
                  <svg width="12" height="12" viewBox="0 0 12 12" className="text-muted"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
                </button>
                <div className="invisible absolute left-0 top-full w-56 translate-y-1 rounded-xl border border-line bg-white p-2 opacity-0 shadow-xl transition group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                  {m.items.map(([l, h]) => (<Link key={l} href={h} className="block rounded-lg px-3 py-2 text-[15px] hover:bg-soft">{l}</Link>))}
                </div>
              </div>
            ))}
          </nav>
        </div>
        <div className="hidden items-center gap-3 lg:flex">
          {signedIn ? (<Link href="/dashboard" className="btn-primary">Dashboard</Link>) : (<>
            <Link href="/signin" className="btn-ghost">Sign in</Link>
            <Link href="/signup" className="btn-primary">Get started</Link></>)}
        </div>
        <button className="lg:hidden" aria-label="Menu" onClick={() => setOpen(!open)}>
          <svg width="26" height="26" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" fill="none"><path d={open ? "M5 5l14 14M19 5L5 19" : "M4 7h16M4 12h16M4 17h16"} /></svg>
        </button>
      </div>
      {open && (
        <div className="border-t border-line bg-white px-5 pb-6 lg:hidden">
          {MENU.map((m) => (
            <div key={m.label} className="border-b border-line py-3">
              <div className="mb-1 text-sm font-medium text-muted">{m.label}</div>
              {m.items.map(([l, h]) => (<Link key={l} href={h} onClick={() => setOpen(false)} className="block py-1.5 text-[17px]">{l}</Link>))}
            </div>
          ))}
          <div className="mt-4 flex gap-3">
            {signedIn ? <Link href="/dashboard" className="btn-primary flex-1">Dashboard</Link> : (<>
              <Link href="/signin" className="btn-ghost flex-1">Sign in</Link>
              <Link href="/signup" className="btn-primary flex-1">Get started</Link></>)}
          </div>
        </div>
      )}
    </header>
  );
}
