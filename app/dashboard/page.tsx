import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import DashboardClient from "./DashboardClient";
export const dynamic = "force-dynamic";
export default async function Dashboard() {
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/signin");
  return <DashboardClient email={user.email!} meta={user.user_metadata || {}} />;
}
