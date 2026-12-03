export const ROLES = [
  { slug: "general-surgeon", title: "General Surgeon", rate: "$200/hr", hired: 31 },
  { slug: "critical-care", title: "Critical Care Physician", rate: "$200/hr", hired: 28 },
  { slug: "insurance-survey", title: "Insurance Agency Software Survey Reviewer", rate: "$69–$118/hr", hired: 25 },
  { slug: "securities-lawyer", title: "Securities Attorney", rate: "$150/hr", hired: 19 },
  { slug: "staff-engineer", title: "Staff Software Engineer", rate: "$120/hr", hired: 42 },
  { slug: "cpa", title: "Certified Public Accountant", rate: "$95/hr", hired: 23 },
];
export type Board = { key: string; name: string; blurb: string; partner: string; title: string; desc: string; tabs: string[]; bg: string; accent: string; rows: [string, string, string, number, number][] };
// Illustrative sample figures for design purposes — replace with real eval results.
export const BOARDS: Board[] = [
  { key: "legal", name: "Legal", blurb: "Open benchmark that evaluates how agents support legal work.", partner: "Counsel Labs", title: "Counsel Bench", desc: "Attorney-built benchmark of 1,700+ real legal tasks across 24 practice areas, graded on finished work product like memos and redlines.", tabs: ["Leaderboard", "Code"], bg: "#3c3630", accent: "#5c534a", rows: [["Model A", "High", "27.4", 5.4, 27.4], ["Model B", "xHigh", "26.6", 5.2, 26.6], ["Model C", "High", "25.1", 5.0, 25.1]] },
  { key: "banking", name: "Banking", blurb: "Open fintech customer-support benchmark testing knowledge-intensive agents.", partner: "Ledger AI", title: "Banking-Support", desc: "Fintech benchmark testing whether agents can handle customer-support tasks over 700 interconnected policy documents, graded on real backend outcomes.", tabs: ["Leaderboard", "Paper", "Code"], bg: "#00693b", accent: "#3aa860", rows: [["Model A", "Max", "59.8", 8.1, 59.8], ["Model B", "High", "59.5", 9.1, 59.5], ["Model C", "High", "58.1", 8.9, 58.1]] },
  { key: "accounting", name: "Accounting", blurb: "Professional accounting tasks across software, spreadsheets and PDFs.", partner: "Tally Co", title: "Accounting-Pro", desc: "Measuring AI agents' ability to complete professional accounting tasks across tools like accounting software, spreadsheets, and PDFs.", tabs: ["Leaderboard", "Paper", "Blog"], bg: "#e6f53a", accent: "#c4d61a", rows: [["Model A", "High", "71.5", 4.8, 71.5], ["Model B", "High", "70.8", 5.0, 70.8], ["Model C", "Max", "70.4", 4.7, 70.4], ["Model D", "xHigh", "69.8", 4.6, 69.8]] },
  { key: "engineering", name: "Engineering", blurb: "Testing AI agents on real-world engineering work.", partner: "Forge", title: "Eng-Real", desc: "Agents resolve scoped tickets in production-grade repositories, graded by hidden test suites and reviewer rubrics.", tabs: ["Leaderboard", "Paper"], bg: "#4488ff", accent: "#bcd4ff", rows: [["Model A", "High", "48.2", 6.0, 48.2], ["Model B", "xHigh", "46.9", 6.2, 46.9], ["Model C", "Max", "45.3", 5.9, 45.3]] },
];
export const NEWS = [
  { date: "Nov 10, 2026", title: "Organizing human intelligence for the entire economy", tag: "Company", body: "VettedPool opens its expert network to every industry and expands evaluation and enterprise agent infrastructure." },
  { date: "Aug 8, 2026", title: "Part 3: When AI strengthens the investment thesis", tag: "Enterprise" },
  { date: "Sep 4, 2026", title: "Why AI agents get stuck in proof-of-concept", tag: "Enterprise" },
  { date: "Aug 27, 2026", title: "Your AI should earn underwriting authority the way a new underwriter does", tag: "Enterprise" },
];
export const PLANS = [
  { id: "starter", name: "Starter", price: 47, url: process.env.NEXT_PUBLIC_PLAN_47_URL!, blurb: "For individual experts getting vetted.", feats: ["Expert profile & vetting interview", "Apply to 5 roles / month", "Email support"] },
  { id: "growth", name: "Growth", price: 57, url: process.env.NEXT_PUBLIC_PLAN_57_URL!, blurb: "For active experts and small teams.", feats: ["Everything in Starter", "Apply to 20 roles / month", "Priority matching", "Profile analytics"], featured: true },
  { id: "pro", name: "Pro", price: 97, url: process.env.NEXT_PUBLIC_PLAN_97_URL!, blurb: "For companies hiring vetted experts.", feats: ["Everything in Growth", "Unlimited role applications / postings", "Dedicated success manager", "Custom evaluations"] },
];
