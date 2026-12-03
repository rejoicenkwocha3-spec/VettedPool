import Link from "next/link";
export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="VettedPool home">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo.png" alt="" className={`h-8 w-auto ${light ? "brightness-0 invert" : ""}`} />
      <span className={`text-[19px] font-semibold tracking-tight ${light ? "text-white" : "text-ink"}`}>VettedPool</span>
    </Link>
  );
}
