-- Pylo Initial Schema & Row Level Security (RLS)
-- Aligns with PLAN.md §4 and Owner Decisions (ADR-004: no child source code stored on server).

create extension if not exists pgcrypto;

-- 1. Parents (1-to-1 with auth.users)
create table if not exists public.parents (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'parent' check (role in ('parent', 'admin')),
  parent_pin_hash text,
  parent_pin_failed_attempts smallint not null default 0 check (parent_pin_failed_attempts >= 0),
  parent_pin_locked_until timestamptz,
  created_at timestamptz not null default now()
);

-- 2. Child profiles (only nickname, preset avatar, grade 4..7, hashed 4-digit PIN, timezone)
create table if not exists public.child_profiles (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.parents(id) on delete cascade,
  nickname text not null check (char_length(trim(nickname)) between 1 and 24),
  avatar text not null,
  grade smallint not null check (grade between 4 and 7),
  pin_hash text not null,
  pin_failed_attempts smallint not null default 0 check (pin_failed_attempts >= 0),
  pin_locked_until timestamptz,
  timezone text not null default 'Asia/Karachi',
  created_at timestamptz not null default now()
);

-- 3. Verifiable parental consents
create table if not exists public.consents (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.parents(id) on delete cascade,
  child_id uuid references public.child_profiles(id) on delete cascade,
  notice_version text not null,
  method text not null,
  given_at timestamptz not null default now(),
  withdrawn_at timestamptz
);

-- 4. Curriculum metadata & immutable versions (synced from repo)
create table if not exists public.worlds (
  id text primary key,
  slug text unique not null,
  title text not null,
  theme text not null,
  order_index smallint unique not null,
  is_optional boolean not null default false,
  published_version text
);

create table if not exists public.modules (
  id text primary key,
  world_id text not null references public.worlds(id) on delete cascade,
  title text not null,
  order_index smallint not null,
  unique (world_id, order_index)
);

create table if not exists public.lessons (
  id text primary key,
  module_id text not null references public.modules(id) on delete cascade,
  title text not null,
  order_index smallint not null,
  prerequisite_lesson_id text references public.lessons(id),
  concepts text[] not null default '{}',
  unique (module_id, order_index)
);

create table if not exists public.exercises (
  id text primary key,
  lesson_id text not null references public.lessons(id) on delete cascade,
  kind text not null,
  order_index smallint not null,
  requires text[] not null default '{}',
  concepts text[] not null default '{}',
  unique (lesson_id, order_index)
);

create table if not exists public.content_versions (
  version text primary key,
  published_by uuid references public.parents(id),
  changelog text,
  checksum text not null,
  published_at timestamptz not null default now()
);

-- 5. Child learning outcomes (NO child source code stored per ADR-004)
create table if not exists public.attempts (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.child_profiles(id) on delete cascade,
  exercise_id text not null references public.exercises(id),
  content_version text not null references public.content_versions(version),
  passed boolean not null,
  hints_used smallint not null default 0 check (hints_used >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.progress (
  child_id uuid not null references public.child_profiles(id) on delete cascade,
  exercise_id text not null references public.exercises(id),
  stars smallint not null check (stars between 0 and 3),
  completed_at timestamptz not null default now(),
  primary key (child_id, exercise_id)
);

create table if not exists public.streaks (
  child_id uuid primary key references public.child_profiles(id) on delete cascade,
  current int not null default 0 check (current >= 0),
  longest int not null default 0 check (longest >= 0),
  last_active_date date,
  freezes smallint not null default 0 check (freezes between 0 and 3)
);

create table if not exists public.rewards (
  child_id uuid not null references public.child_profiles(id) on delete cascade,
  reward_id text not null,
  earned_at timestamptz not null default now(),
  primary key (child_id, reward_id)
);

-- 6. Audit log (strictly no PII in metadata)
create table if not exists public.audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid,
  actor_role text not null,
  action text not null,
  target_type text not null,
  target_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- PERFORMANCE INDEXES ON FOREIGN KEYS
-- ============================================================================

create index if not exists idx_child_profiles_parent_id on public.child_profiles (parent_id);
create index if not exists idx_consents_parent_id on public.consents (parent_id);
create index if not exists idx_consents_child_id on public.consents (child_id);
create index if not exists idx_modules_world_id on public.modules (world_id);
create index if not exists idx_lessons_module_id on public.lessons (module_id);
create index if not exists idx_lessons_prerequisite_id on public.lessons (prerequisite_lesson_id);
create index if not exists idx_exercises_lesson_id on public.exercises (lesson_id);
create index if not exists idx_attempts_child_id on public.attempts (child_id);
create index if not exists idx_attempts_exercise_id on public.attempts (exercise_id);
create index if not exists idx_attempts_content_version on public.attempts (content_version);
create index if not exists idx_progress_exercise_id on public.progress (exercise_id);
create index if not exists idx_content_versions_published_by on public.content_versions (published_by);
create index if not exists idx_audit_log_created_at on public.audit_log (created_at desc);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) ON EVERY TABLE
-- ============================================================================

alter table public.parents enable row level security;
alter table public.child_profiles enable row level security;
alter table public.consents enable row level security;
alter table public.worlds enable row level security;
alter table public.modules enable row level security;
alter table public.lessons enable row level security;
alter table public.exercises enable row level security;
alter table public.content_versions enable row level security;
alter table public.attempts enable row level security;
alter table public.progress enable row level security;
alter table public.streaks enable row level security;
alter table public.rewards enable row level security;
alter table public.audit_log enable row level security;

-- Parents: can only read own row
create policy "parents_select_own"
  on public.parents for select
  to authenticated
  using (id = (select auth.uid()));

-- Child profiles: parent can only read their own children (mutations go through server API)
create policy "child_profiles_select_own"
  on public.child_profiles for select
  to authenticated
  using (parent_id = (select auth.uid()));

-- Consents: parent can only read own consent records
create policy "consents_select_own"
  on public.consents for select
  to authenticated
  using (parent_id = (select auth.uid()));

-- Attempts, progress, streaks, rewards: parent can only read rows for their own children
-- Browser CANNOT insert/update/delete stars, streaks, or rewards; server service role handles writes.
create policy "attempts_select_own_children"
  on public.attempts for select
  to authenticated
  using (
    exists (
      select 1 from public.child_profiles cp
      where cp.id = attempts.child_id and cp.parent_id = (select auth.uid())
    )
  );

create policy "progress_select_own_children"
  on public.progress for select
  to authenticated
  using (
    exists (
      select 1 from public.child_profiles cp
      where cp.id = progress.child_id and cp.parent_id = (select auth.uid())
    )
  );

create policy "streaks_select_own_children"
  on public.streaks for select
  to authenticated
  using (
    exists (
      select 1 from public.child_profiles cp
      where cp.id = streaks.child_id and cp.parent_id = (select auth.uid())
    )
  );

create policy "rewards_select_own_children"
  on public.rewards for select
  to authenticated
  using (
    exists (
      select 1 from public.child_profiles cp
      where cp.id = rewards.child_id and cp.parent_id = (select auth.uid())
    )
  );

-- Curriculum tables: public read-only; writes restricted to service role / admin pipeline
create policy "worlds_public_read" on public.worlds for select to anon, authenticated using (true);
create policy "modules_public_read" on public.modules for select to anon, authenticated using (true);
create policy "lessons_public_read" on public.lessons for select to anon, authenticated using (true);
create policy "exercises_public_read" on public.exercises for select to anon, authenticated using (true);
create policy "content_versions_public_read" on public.content_versions for select to anon, authenticated using (true);

-- Audit log: admin-only read; server-only insert
create policy "audit_log_admin_read"
  on public.audit_log for select
  to authenticated
  using (
    exists (
      select 1 from public.parents p
      where p.id = (select auth.uid()) and p.role = 'admin'
    )
  );
