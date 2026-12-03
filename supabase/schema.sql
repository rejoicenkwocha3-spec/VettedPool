-- VettedPool full schema (all objects prefixed vp_ so it never touches other apps' tables in a shared project). Run ONCE in Supabase Dashboard > SQL Editor > New query > Run.
-- Safe to re-run (idempotent).

create extension if not exists pgcrypto;

-- ───────── Tables ─────────
create table if not exists public.vp_profiles (
  id uuid primary key references auth.users on delete cascade,
  email text, full_name text,
  account_type text not null default 'expert' check (account_type in ('expert','company')),
  headline text, bio text, skills text, hourly_rate int,
  plan text not null default 'free' check (plan in ('free','starter','growth','pro')),
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.vp_roles (
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  title text not null, description text, category text,
  rate_min int, rate_max int, location text default 'Remote',
  status text not null default 'open' check (status in ('open','closed')),
  posted_by uuid references auth.users on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.vp_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.vp_profiles on delete cascade,
  role_id uuid not null references public.vp_roles on delete cascade,
  note text,
  status text not null default 'submitted' check (status in ('submitted','reviewing','shortlisted','hired','declined')),
  created_at timestamptz not null default now(),
  unique (user_id, role_id)
);

create table if not exists public.vp_notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  title text not null, body text, read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.vp_payment_claims (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.vp_profiles on delete cascade,
  plan text not null check (plan in ('starter','growth','pro')),
  reference text not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  decided_at timestamptz
);

create table if not exists public.vp_ai_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.vp_ai_matches (
  id uuid primary key default gen_random_uuid(),
  run_id uuid references public.vp_ai_runs on delete cascade,
  user_id uuid not null references public.vp_profiles on delete cascade,
  role_id uuid not null references public.vp_roles on delete cascade,
  score int not null check (score between 0 and 100), reason text,
  created_at timestamptz not null default now()
);

create table if not exists public.vp_contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null, email text not null, topic text, message text not null,
  created_at timestamptz not null default now()
);

-- ───────── Helper functions ─────────
create or replace function public.vp_is_admin() returns boolean
language sql stable security definer set search_path = public as
$$ select coalesce((select is_admin from public.vp_profiles where id = auth.uid()), false) $$;

create or replace function public.vp_plan_limit(p text) returns int
language sql immutable as
$$ select case p when 'free' then 2 when 'starter' then 5 when 'growth' then 20 else 1000000 end $$;

-- ───────── Triggers ─────────
create or replace function public.vp_handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.vp_profiles (id, email, full_name, account_type)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name',
          case when new.raw_user_meta_data->>'account_type' = 'company' then 'company' else 'expert' end)
  on conflict (id) do nothing;
  insert into public.vp_notifications (user_id, title, body)
  values (new.id, 'Welcome to VettedPool', 'Complete your profile to get matched with roles.');
  return new;
end $$;
drop trigger if exists vp_on_auth_user_created on auth.users;
create trigger vp_on_auth_user_created after insert on auth.users for each row execute function public.vp_handle_new_user();

-- Users can never change their own plan or admin flag.
create or replace function public.vp_protect_profile() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not public.vp_is_admin() and auth.uid() is not null and (new.plan <> old.plan or new.is_admin <> old.is_admin) then
    raise exception 'Not allowed to change plan or admin status';
  end if;
  if new.plan <> old.plan then
    insert into public.vp_notifications (user_id, title, body) values (new.id, 'Plan updated', 'Your plan is now ' || new.plan || '.');
  end if;
  return new;
end $$;
drop trigger if exists vp_protect_profile_trg on public.vp_profiles;
create trigger vp_protect_profile_trg before update on public.vp_profiles for each row execute function public.vp_protect_profile();

-- Enforce monthly application limit by plan (server-side, cannot be bypassed).
create or replace function public.vp_check_application_limit() returns trigger
language plpgsql security definer set search_path = public as $$
declare lim int; used int;
begin
  select public.vp_plan_limit(plan) into lim from public.vp_profiles where id = new.user_id;
  select count(*) into used from public.vp_applications
    where user_id = new.user_id and created_at >= date_trunc('month', now());
  if used >= coalesce(lim, 2) then
    raise exception 'Monthly application limit reached (% on your plan). Upgrade to apply to more roles.', lim;
  end if;
  return new;
end $$;
drop trigger if exists vp_app_limit_trg on public.vp_applications;
create trigger vp_app_limit_trg before insert on public.vp_applications for each row execute function public.vp_check_application_limit();

create or replace function public.vp_notify_application() returns trigger
language plpgsql security definer set search_path = public as $$
declare owner uuid; t text;
begin
  if tg_op = 'INSERT' then
    select posted_by, title into owner, t from public.vp_roles where id = new.role_id;
    if owner is not null then
      insert into public.vp_notifications (user_id, title, body) values (owner, 'New applicant', 'Someone applied to "' || t || '".');
    end if;
  elsif tg_op = 'UPDATE' and new.status <> old.status then
    select title into t from public.vp_roles where id = new.role_id;
    insert into public.vp_notifications (user_id, title, body) values (new.user_id, 'Application ' || new.status, 'Your application for "' || t || '" is now ' || new.status || '.');
  end if;
  return new;
end $$;
drop trigger if exists vp_notify_app_trg on public.vp_applications;
create trigger vp_notify_app_trg after insert or update on public.vp_applications for each row execute function public.vp_notify_application();

-- ───────── Row Level Security ─────────
alter table public.vp_profiles enable row level security;
alter table public.vp_roles enable row level security;
alter table public.vp_applications enable row level security;
alter table public.vp_notifications enable row level security;
alter table public.vp_payment_claims enable row level security;
alter table public.vp_ai_runs enable row level security;
alter table public.vp_ai_matches enable row level security;
alter table public.vp_contact_messages enable row level security;

drop policy if exists p_select on public.vp_profiles;
create policy p_select on public.vp_profiles for select using (
  id = auth.uid() or public.vp_is_admin() or exists (
    select 1 from public.vp_applications a join public.vp_roles r on r.id = a.role_id
    where a.user_id = vp_profiles.id and r.posted_by = auth.uid()));
drop policy if exists p_insert on public.vp_profiles;
create policy p_insert on public.vp_profiles for insert with check (id = auth.uid());
drop policy if exists p_update on public.vp_profiles;
create policy p_update on public.vp_profiles for update using (id = auth.uid() or public.vp_is_admin()) with check (id = auth.uid() or public.vp_is_admin());

drop policy if exists r_select on public.vp_roles;
create policy r_select on public.vp_roles for select using (status = 'open' or posted_by = auth.uid() or public.vp_is_admin());
drop policy if exists r_insert on public.vp_roles;
create policy r_insert on public.vp_roles for insert with check (
  posted_by = auth.uid() and exists (select 1 from public.vp_profiles where id = auth.uid() and account_type = 'company'));
drop policy if exists r_update on public.vp_roles;
create policy r_update on public.vp_roles for update using (posted_by = auth.uid() or public.vp_is_admin());
drop policy if exists r_delete on public.vp_roles;
create policy r_delete on public.vp_roles for delete using (posted_by = auth.uid() or public.vp_is_admin());

drop policy if exists a_select on public.vp_applications;
create policy a_select on public.vp_applications for select using (
  user_id = auth.uid() or public.vp_is_admin() or exists (select 1 from public.vp_roles r where r.id = role_id and r.posted_by = auth.uid()));
drop policy if exists a_insert on public.vp_applications;
create policy a_insert on public.vp_applications for insert with check (user_id = auth.uid());
drop policy if exists a_update on public.vp_applications;
create policy a_update on public.vp_applications for update using (
  exists (select 1 from public.vp_roles r where r.id = role_id and r.posted_by = auth.uid()) or public.vp_is_admin());
drop policy if exists a_delete on public.vp_applications;
create policy a_delete on public.vp_applications for delete using (user_id = auth.uid());

drop policy if exists n_all on public.vp_notifications;
create policy n_all on public.vp_notifications for all using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists pc_select on public.vp_payment_claims;
create policy pc_select on public.vp_payment_claims for select using (user_id = auth.uid() or public.vp_is_admin());
drop policy if exists pc_insert on public.vp_payment_claims;
create policy pc_insert on public.vp_payment_claims for insert with check (user_id = auth.uid() and status = 'pending');
drop policy if exists pc_update on public.vp_payment_claims;
create policy pc_update on public.vp_payment_claims for update using (public.vp_is_admin());

drop policy if exists air_all on public.vp_ai_runs;
create policy air_all on public.vp_ai_runs for all using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists aim_all on public.vp_ai_matches;
create policy aim_all on public.vp_ai_matches for all using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists cm_insert on public.vp_contact_messages;
create policy cm_insert on public.vp_contact_messages for insert with check (true);
drop policy if exists cm_select on public.vp_contact_messages;
create policy cm_select on public.vp_contact_messages for select using (public.vp_is_admin());

-- ───────── Backfill existing users + seed platform roles ─────────
insert into public.vp_profiles (id, email, full_name, account_type)
select u.id, u.email, u.raw_user_meta_data->>'full_name',
       case when u.raw_user_meta_data->>'account_type' = 'company' then 'company' else 'expert' end
from auth.users u on conflict (id) do nothing;

insert into public.vp_roles (slug, title, description, category, rate_min, rate_max) values
 ('general-surgeon','General Surgeon','Review and write clinical reasoning tasks used to evaluate medical AI.','Medicine',200,200),
 ('critical-care','Critical Care Physician','Grade model answers on ICU case scenarios against clinical guidelines.','Medicine',200,200),
 ('insurance-survey','Insurance Agency Software Survey Reviewer','Review insurance agency software survey responses for accuracy.','Insurance',69,118),
 ('securities-lawyer','Securities Attorney','Draft and grade memos and redlines for legal-agent benchmarks.','Legal',150,150),
 ('staff-engineer','Staff Software Engineer','Write scoped repository tickets and review agent pull requests.','Engineering',120,120),
 ('cpa','Certified Public Accountant','Build and grade accounting workflows across spreadsheets and PDFs.','Accounting',95,95)
on conflict (slug) do nothing;

-- ───────── Make yourself admin (edit the email, then run this line) ─────────
-- update public.vp_profiles set is_admin = true where email = 'YOUR-LOGIN-EMAIL@example.com';
