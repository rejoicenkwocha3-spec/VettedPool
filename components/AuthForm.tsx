"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Mode = "signin" | "signup" | "forgot" | "reset";
const TITLE: Record<Mode, string> = { signin: "Sign in", signup: "Create your account", forgot: "Reset your password", reset: "Choose a new password" };

export default function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const params = useSearchParams();
  const [err, setErr] = useState(""); const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  const site = typeof window !== "undefined" ? window.location.origin : "";

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr(""); setMsg(""); setBusy(true);
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email") || "").trim(); const password = String(f.get("password") || "");
    const sb = createClient();
    try {
      if (mode === "signup") {
        const { data, error } = await sb.auth.signUp({ email, password, options: { emailRedirectTo: `${site}/auth/callback`, data: { full_name: String(f.get("name") || ""), account_type: String(f.get("type") || "expert") } } });
        if (error) throw error;
        if (data.session) { router.push("/dashboard"); router.refresh(); }
        else setMsg("Check your email to confirm your account, then sign in.");
      } else if (mode === "signin") {
        const { error } = await sb.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push(params.get("next") || "/dashboard"); router.refresh();
      } else if (mode === "forgot") {
        const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: `${site}/auth/callback?next=/reset-password` });
        if (error) throw error; setMsg("If an account exists for that email, a reset link is on its way.");
      } else {
        const { error } = await sb.auth.updateUser({ password }); if (error) throw error;
        router.push("/dashboard"); router.refresh();
      }
    } catch (x: any) { setErr(x?.message || "Something went wrong. Please try again."); } finally { setBusy(false); }
  }

  return (
    <main className="flex min-h-[calc(100vh-74px)] items-center justify-center bg-soft px-5 py-16">
      <div className="w-full max-w-[440px] rounded-2xl border border-line bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-medium tracking-tight">{TITLE[mode]}</h1>
        <p className="mt-2 text-muted">{mode === "signup" ? "Join the VettedPool network." : mode === "signin" ? "Welcome back to VettedPool." : mode === "forgot" ? "We'll email you a reset link." : "Enter your new password below."}</p>
        <form onSubmit={submit} className="mt-7 space-y-4">
          {mode === "signup" && (<>
            <label className="block"><span className="mb-1.5 block text-sm font-medium">Full name</span><input name="name" required className="input" autoComplete="name" /></label>
            <label className="block"><span className="mb-1.5 block text-sm font-medium">I am joining as</span>
              <select name="type" defaultValue={params.get("type") === "company" ? "company" : "expert"} className="input"><option value="expert">An expert looking for work</option><option value="company">A company hiring experts</option></select></label></>)}
          {mode !== "reset" && <label className="block"><span className="mb-1.5 block text-sm font-medium">Email</span><input name="email" type="email" required className="input" autoComplete="email" /></label>}
          {mode !== "forgot" && <label className="block"><span className="mb-1.5 block text-sm font-medium">Password</span><input name="password" type="password" required minLength={6} className="input" autoComplete={mode === "signin" ? "current-password" : "new-password"} /></label>}
          {err && <div role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{err}</div>}
          {msg && <div role="status" className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-800">{msg}</div>}
          <button disabled={busy} className="btn-primary w-full disabled:opacity-60">{busy ? "Please wait…" : mode === "signup" ? "Get started" : mode === "signin" ? "Sign in" : mode === "forgot" ? "Send reset link" : "Update password"}</button>
        </form>
        <div className="mt-6 space-y-2 text-center text-sm text-muted">
          {mode === "signin" && <><div><Link href="/forgot-password" className="text-brand">Forgot password?</Link></div><div>New here? <Link href="/signup" className="text-brand">Get started</Link></div></>}
          {mode === "signup" && <div>Already have an account? <Link href="/signin" className="text-brand">Sign in</Link></div>}
          {mode === "forgot" && <div><Link href="/signin" className="text-brand">Back to sign in</Link></div>}
        </div>
      </div>
    </main>
  );
}
