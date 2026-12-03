import "./globals.css";
import type { Metadata } from "next";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Cookie from "@/components/Cookie";
export const metadata: Metadata = {
  title: "VettedPool — Vetted experts for the AI economy",
  description: "VettedPool interviews and vets domain experts, then matches them with companies and AI labs that need real expertise.",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body><Nav />{children}<Footer /><Cookie /></body></html>);
}
