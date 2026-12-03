"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const go = (path: string, key: "msg" | "err", text: string): never => redirect(`${path}?${key}=${encodeURIComponent(text)}`);
async function ctx() {
  const sb = await createClient(); const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/signin"); return { sb, user };
}
const s = (f: FormData, k: string) => String(f.get(k) || "").trim();

export async function saveProfile(f: FormData) {
  const { sb, user } = await ctx();
  const rate = parseInt(s(f, "hourly_rate"), 10);
  const { error } = await sb.from("vp_profiles").update({ full_name: s(f, "full_name"), headline: s(f, "headline"), bio: s(f, "bio"), skills: s(f, "skills"), hourly_rate: Number.isFinite(rate) ? rate : null }).eq("id", user.id);
  if (error) go("/dashboard/profile", "err", error.message);
  revalidatePath("/dashboard"); go("/dashboard/profile", "msg", "Profile saved.");
}
export async function applyToRole(f: FormData) {
  const { sb, user } = await ctx();
  const { error } = await sb.from("vp_applications").insert({ user_id: user.id, role_id: s(f, "role_id"), note: s(f, "note") || null });
  if (error) go("/dashboard/roles", "err", error.code === "23505" ? "You already applied to this role." : error.message);
  go("/dashboard/applications", "msg", "Application submitted.");
}
export async function withdraw(f: FormData) {
  const { sb } = await ctx();
  const { error } = await sb.from("vp_applications").delete().eq("id", s(f, "id"));
  if (error) go("/dashboard/applications", "err", error.message);
  go("/dashboard/applications", "msg", "Application withdrawn.");
}
export async function postRole(f: FormData) {
  const { sb, user } = await ctx();
  const min = parseInt(s(f, "rate_min"), 10), max = parseInt(s(f, "rate_max"), 10);
  const { error } = await sb.from("vp_roles").insert({ title: s(f, "title"), description: s(f, "description"), category: s(f, "category"), rate_min: Number.isFinite(min) ? min : null, rate_max: Number.isFinite(max) ? max : null, posted_by: user.id });
  if (error) go("/dashboard/company", "err", error.message);
  go("/dashboard/company", "msg", "Role posted.");
}
export async function setRoleStatus(f: FormData) {
  const { sb } = await ctx();
  const { error } = await sb.from("vp_roles").update({ status: s(f, "status") }).eq("id", s(f, "id"));
  if (error) go("/dashboard/company", "err", error.message);
  go("/dashboard/company", "msg", "Role updated.");
}
export async function setApplicationStatus(f: FormData) {
  const { sb } = await ctx();
  const { error } = await sb.from("vp_applications").update({ status: s(f, "status") }).eq("id", s(f, "id"));
  if (error) go("/dashboard/company", "err", error.message);
  go("/dashboard/company", "msg", "Applicant updated.");
}
export async function markAllRead() {
  const { sb, user } = await ctx();
  await sb.from("vp_notifications").update({ read: true }).eq("user_id", user.id).eq("read", false);
  go("/dashboard/notifications", "msg", "All caught up.");
}
export async function submitClaim(f: FormData) {
  const { sb, user } = await ctx();
  const ref = s(f, "reference"); if (ref.length < 4) go("/dashboard/billing", "err", "Enter the order reference from your Selar receipt.");
  const { error } = await sb.from("vp_payment_claims").insert({ user_id: user.id, plan: s(f, "plan"), reference: ref });
  if (error) go("/dashboard/billing", "err", error.message);
  go("/dashboard/billing", "msg", "Received. We'll verify your payment and activate your plan.");
}
export async function decideClaim(f: FormData) {
  const { sb } = await ctx(); const approve = s(f, "decision") === "approve";
  const { error } = await sb.from("vp_payment_claims").update({ status: approve ? "approved" : "rejected", decided_at: new Date().toISOString() }).eq("id", s(f, "id"));
  if (error) go("/dashboard/admin", "err", error.message);
  if (approve) { const { error: e2 } = await sb.from("vp_profiles").update({ plan: s(f, "plan") }).eq("id", s(f, "user_id")); if (e2) go("/dashboard/admin", "err", e2.message); }
  go("/dashboard/admin", "msg", approve ? "Approved and plan activated." : "Claim rejected.");
}
export async function setPlan(f: FormData) {
  const { sb } = await ctx();
  const { error } = await sb.from("vp_profiles").update({ plan: s(f, "plan") }).eq("id", s(f, "user_id"));
  if (error) go("/dashboard/admin", "err", error.message);
  go("/dashboard/admin", "msg", "Plan updated.");
}
