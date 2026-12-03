-- Optional relational schema (run in Supabase SQL editor). The app works without it
-- (profile + applications are stored in auth user_metadata); this is the upgrade path.
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text, account_type text check (account_type in ('expert','company')),
  headline text, skills text[], hourly_rate int, plan text default 'free',
  created_at timestamptz default now()
);
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  role_slug text not null, created_at timestamptz default now(),
  unique (user_id, role_slug)
);
alter table public.profiles enable row level security;
alter table public.applications enable row level security;
create policy "own profile" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "own applications" on public.applications for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create or replace function public.handle_new_user() returns trigger language plpgsql security definer as $$
begin insert into public.profiles (id, full_name) values (new.id, new.raw_user_meta_data->>'full_name'); return new; end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
