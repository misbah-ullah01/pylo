-- Pylo Direct User Accounts Schema (replaces parent/child model per Owner Decision)
-- Each user registers directly with Name, Email, and Password.
-- Admin (misbahu094@gmail.com) gets role = 'admin' and full user management via secure server APIs.

-- Drop old unused parent/child tables (0 rows) and recreate clean direct-user tables
drop policy if exists "audit_log_admin_read" on public.audit_log;
alter table public.content_versions drop constraint if exists content_versions_published_by_fkey;

drop table if exists public.rewards cascade;
drop table if exists public.streaks cascade;
drop table if exists public.progress cascade;
drop table if exists public.attempts cascade;
drop table if exists public.consents cascade;
drop table if exists public.child_profiles cascade;
drop table if exists public.parents cascade;

-- 1. User Profiles (1-to-1 with auth.users, cascades completely on user deletion)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 40),
  email text not null unique,
  avatar text not null default 'pip',
  grade smallint not null default 5 check (grade between 4 and 7),
  role text not null default 'student' check (role in ('student', 'admin')),
  timezone text not null default 'Asia/Karachi',
  created_at timestamptz not null default now()
);

alter table public.content_versions
  add constraint content_versions_published_by_fkey
  foreign key (published_by) references public.profiles(id) on delete set null;

-- 2. Learning outcomes (NO user source code stored on server per ADR-004)
create table public.attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  exercise_id text not null references public.exercises(id),
  content_version text not null references public.content_versions(version),
  passed boolean not null,
  hints_used smallint not null default 0 check (hints_used >= 0),
  created_at timestamptz not null default now()
);

create table public.progress (
  user_id uuid not null references public.profiles(id) on delete cascade,
  exercise_id text not null references public.exercises(id),
  stars smallint not null check (stars between 0 and 3),
  completed_at timestamptz not null default now(),
  primary key (user_id, exercise_id)
);

create table public.streaks (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  current int not null default 0 check (current >= 0),
  longest int not null default 0 check (longest >= 0),
  last_active_date date,
  freezes smallint not null default 0 check (freezes between 0 and 3)
);

create table public.rewards (
  user_id uuid not null references public.profiles(id) on delete cascade,
  reward_id text not null,
  earned_at timestamptz not null default now(),
  primary key (user_id, reward_id)
);

-- Indexes on foreign keys
create index if not exists idx_attempts_user_id on public.attempts (user_id);
create index if not exists idx_attempts_exercise_id on public.attempts (exercise_id);
create index if not exists idx_attempts_content_version on public.attempts (content_version);
create index if not exists idx_progress_exercise_id on public.progress (exercise_id);

-- Row Level Security (RLS) on every table
alter table public.profiles enable row level security;
alter table public.attempts enable row level security;
alter table public.progress enable row level security;
alter table public.streaks enable row level security;
alter table public.rewards enable row level security;

-- Users can only read their own profile and progress; all writes go through server API
create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using (id = (select auth.uid()));

create policy "attempts_select_own"
  on public.attempts for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy "progress_select_own"
  on public.progress for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy "streaks_select_own"
  on public.streaks for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy "rewards_select_own"
  on public.rewards for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy "audit_log_admin_read"
  on public.audit_log for select
  to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'admin'
    )
  );
