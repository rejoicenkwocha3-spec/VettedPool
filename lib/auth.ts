import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
export const PLAN_LIMIT: Record<string, number> = { free: 2, starter: 5, growth: 20, pro: Infinity };
export async function requireUser() {
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/signin");
  const { data: profile, error } = await sb.from("vp_profiles").select("*").eq("id", user.id).maybeSingle();
  return { sb, user, profile, setupError: error?.message || (!profile ? "Profile row missing" : "") };
}
export const monthStart = () => { const d = new Date(); return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1)).toISOString(); };
