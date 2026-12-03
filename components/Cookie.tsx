"use client";
import { useEffect, useState } from "react";
export default function Cookie() {
  const [show, setShow] = useState(false);
  useEffect(() => { try { if (!localStorage.getItem("vp_cookie")) setShow(true); } catch {} }, []);
  const set = (v: string) => { try { localStorage.setItem("vp_cookie", v); } catch {} setShow(false); };
  if (!show) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-white p-4 shadow-2xl">
      <div className="mx-auto flex max-w-[1200px] flex-col items-start gap-3 md:flex-row md:items-center">
        <p className="flex-1 text-sm text-ink/80">We use cookies to run the site, analyze traffic and personalize content. You can choose which categories to allow.</p>
        <div className="flex gap-2"><button className="btn-ghost" onClick={() => set("custom")}>Customize</button>
          <button className="btn-ghost" onClick={() => set("reject")}>Reject all</button>
          <button className="btn-ghost" onClick={() => set("accept")}>Accept all</button></div>
      </div>
    </div>
  );
}
