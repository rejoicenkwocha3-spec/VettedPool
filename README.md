# VettedPool
Next.js 15 + Tailwind + Supabase. See `.env.example` for env vars (copy to `.env.local`).
- `npm run dev` / `npm run build`
- Auth: Supabase email+password (signup, signin, signout, forgot/reset, protected `/dashboard`).
- Profile + role applications persist in auth `user_metadata`; `supabase/schema.sql` is the optional relational upgrade.
- Pricing buttons link to the Selar plan URLs. Payment is NOT verified automatically (no webhook yet).
- Benchmark numbers on the homepage are illustrative placeholders.
Deploy: import repo in Vercel and set the env vars from `.env.example`. In Supabase Auth settings add your site URL + `/auth/callback` to Redirect URLs.

## Database
Run `supabase/schema.sql` once in the Supabase SQL editor (tables are prefixed `vp_`, safe on a shared project). Then make yourself admin with the commented `update` at the bottom of the file.
Payments: users pay on Selar, submit the order reference in Billing; an admin approves it in Dashboard > Admin, which activates the plan.
AI matching needs `GEMINI_API_KEY` (server-side only).
