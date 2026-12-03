import Flash from "@/components/Flash";
import { requireUser } from "@/lib/auth";
import { saveProfile } from "../actions";
export default async function Profile({ searchParams }: { searchParams: Promise<any> }) {
  const { profile } = await requireUser();
  const F = ({ k, l, area }: { k: string; l: string; area?: boolean }) => (<label className="block"><span className="mb-1.5 block text-sm font-medium">{l}</span>
    {area ? <textarea name={k} defaultValue={profile[k] || ""} rows={4} className="input" /> : <input name={k} defaultValue={profile[k] ?? ""} className="input" />}</label>);
  return (<div className="max-w-2xl"><h1 className="mb-6 text-3xl font-medium">Profile</h1><Flash sp={searchParams} />
    <form action={saveProfile} className="space-y-4 rounded-2xl border border-line bg-white p-7">
      <F k="full_name" l="Full name" /><F k="headline" l="Headline (e.g. Cardiac surgeon, 12 yrs)" /><F k="bio" l="Bio" area /><F k="skills" l="Skills (comma separated)" /><F k="hourly_rate" l="Target hourly rate (USD)" />
      <button className="btn-primary">Save profile</button></form></div>);
}
