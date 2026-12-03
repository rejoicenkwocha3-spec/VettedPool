export default async function Flash({ sp }: { sp: Promise<{ msg?: string; err?: string }> }) {
  const { msg, err } = await sp;
  return (<>{msg && <div role="status" className="mb-6 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800">{msg}</div>}
    {err && <div role="alert" className="mb-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{err}</div>}</>);
}
