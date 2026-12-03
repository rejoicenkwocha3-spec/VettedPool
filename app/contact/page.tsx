"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
export default function Contact() {
  const [state, setState] = useState<"idle" | "busy" | "ok" | string>("idle");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setState("busy"); const f = new FormData(e.currentTarget);
    const { error } = await createClient().from("vp_contact_messages").insert({ name: String(f.get("name")), email: String(f.get("email")), topic: String(f.get("topic")), message: String(f.get("message")) });
    if (error) setState(error.message); else { setState("ok"); (e.target as HTMLFormElement).reset(); }
  }
  return (<main className="container-x grid gap-12 py-20 lg:grid-cols-2">
    <div><h1 className="text-5xl font-normal tracking-tight md:text-7xl">Get in touch</h1><p className="mt-6 max-w-md text-xl leading-8 text-muted">Questions about the network, an enterprise project or your account? Send us a note and we'll reply within one business day.</p></div>
    <form onSubmit={submit} className="space-y-4 rounded-2xl border border-line p-8">
      <input name="name" required placeholder="Your name" className="input" /><input name="email" type="email" required placeholder="Email" className="input" />
      <select name="topic" className="input"><option>General</option><option>Enterprise project</option><option>Expert support</option><option>Billing</option></select>
      <textarea name="message" required rows={5} placeholder="How can we help?" className="input" />
      {state === "ok" && <div role="status" className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-800">Thanks — your message was sent.</div>}
      {state !== "ok" && state !== "idle" && state !== "busy" && <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state}</div>}
      <button disabled={state === "busy"} className="btn-primary">{state === "busy" ? "Sending…" : "Send message"}</button></form></main>);
}
