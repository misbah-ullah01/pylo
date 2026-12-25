-- PyloPlay PRIMM Remap Migration:
-- 1. Support 3 roles ('student', 'parent', 'admin'), unique case-insensitive username, parent_id link, grades 4..8, placement_world
-- 2. Seed all 13 worlds and 66 lessons/exercises (content version v2.0.0)

-- Update profiles constraints & add columns
alter table public.profiles drop constraint if exists profiles_grade_check;
alter table public.profiles add constraint profiles_grade_check check (grade between 4 and 8);

alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('student', 'parent', 'admin'));

alter table public.profiles add column if not exists username text;
alter table public.profiles add column if not exists parent_id uuid references public.profiles(id) on delete set null;
alter table public.profiles add column if not exists placement_world smallint not null default 1 check (placement_world between 1 and 13);

-- Backfill username for any existing rows using email prefix + short id suffix
update public.profiles
set username = lower(regexp_replace(split_part(email, '@', 1), '[^a-zA-Z0-9_]', '', 'g')) || '_' || substr(id::text, 1, 4)
where username is null;

alter table public.profiles alter column username set not null;

-- Enforce globally unique case-insensitive usernames (no two usernames can ever overlap)
create unique index if not exists idx_profiles_username_lower on public.profiles (lower(username));
create index if not exists idx_profiles_parent_id on public.profiles (parent_id);

-- RLS: Parents can read their own associated children's profiles, progress, streaks, and attempts
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own_or_children"
  on public.profiles for select
  to authenticated
  using (id = (select auth.uid()) or parent_id = (select auth.uid()));

drop policy if exists "progress_select_own" on public.progress;
create policy "progress_select_own_or_children"
  on public.progress for select
  to authenticated
  using (
    user_id = (select auth.uid())
    or exists (
      select 1 from public.profiles p
      where p.id = progress.user_id and p.parent_id = (select auth.uid())
    )
  );

drop policy if exists "streaks_select_own" on public.streaks;
create policy "streaks_select_own_or_children"
  on public.streaks for select
  to authenticated
  using (
    user_id = (select auth.uid())
    or exists (
      select 1 from public.profiles p
      where p.id = streaks.user_id and p.parent_id = (select auth.uid())
    )
  );

drop policy if exists "attempts_select_own" on public.attempts;
create policy "attempts_select_own_or_children"
  on public.attempts for select
  to authenticated
  using (
    user_id = (select auth.uid())
    or exists (
      select 1 from public.profiles p
      where p.id = attempts.user_id and p.parent_id = (select auth.uid())
    )
  );

-- Seed content version v2.0.0 & all 13 worlds
insert into public.content_versions (version, changelog, checksum)
values ('v2.0.0', 'PyloPlay PRIMM Remap: 13 worlds, 66 lessons, guided vibe coding', 'pylo-primm-v2-0-0')
on conflict (version) do nothing;

insert into public.worlds (id, slug, title, theme, order_index, is_optional, published_version)
values
  ('w01', 'robot-village', 'Robot Village', 'Sequence, turning & debugging (Blocks)', 1, false, 'v2.0.0'),
  ('w02', 'loop-jungle', 'Loop Jungle', 'Patterns, Repeat blocks & loop structure (Blocks)', 2, false, 'v2.0.0'),
  ('w03', 'choice-castle', 'Choice Castle', 'True/false, if/else & simple variables (Blocks)', 3, false, 'v2.0.0'),
  ('w04', 'bridge-to-python', 'Bridge to Python', 'Blocks beside Python, print, quotes & errors', 4, false, 'v2.0.0'),
  ('w05', 'variable-valley', 'Variable Valley', 'Variables, numbers, text, input() & conversion', 5, false, 'v2.0.0'),
  ('w06', 'decision-desert', 'Decision Desert', 'if, elif, else, comparisons & and/or', 6, false, 'v2.0.0'),
  ('w07', 'loop-lagoon', 'Loop Lagoon', 'for, range, while, turtle & running totals', 7, false, 'v2.0.0'),
  ('w08', 'list-lake', 'List Lake', 'Lists, indexes & looping over collections', 8, false, 'v2.0.0'),
  ('w09', 'function-forge', 'Function Forge', 'Functions, parameters, return & decomposition', 9, false, 'v2.0.0'),
  ('w10', 'game-galaxy', 'Game Galaxy', 'Random numbers, game loops, planning & testing', 10, false, 'v2.0.0'),
  ('w11', 'ai-copilot-bay', 'AI Co-Pilot Bay', 'Specifying, prompting, reading, testing & fixing AI code', 11, false, 'v2.0.0'),
  ('w12', 'data-desert', 'Data Desert', 'Tables, averages, charts & misleading data', 12, false, 'v2.0.0'),
  ('w13', 'thinking-machines', 'Thinking Machines', 'Learning from examples, errors, fairness & privacy', 13, false, 'v2.0.0')
on conflict (id) do update set
  slug = excluded.slug,
  title = excluded.title,
  theme = excluded.theme,
  order_index = excluded.order_index,
  published_version = excluded.published_version;

insert into public.modules (id, world_id, title, order_index)
values
  ('w01-m01', 'w01', 'Sequence & Debugging', 1),
  ('w02-m01', 'w02', 'Patterns & Repeat Loops', 1),
  ('w03-m01', 'w03', 'Decisions & State', 1),
  ('w04-m01', 'w04', 'Crossing Into Python', 1),
  ('w05-m01', 'w05', 'Variables & Input', 1),
  ('w06-m01', 'w06', 'Branching Logic', 1),
  ('w07-m01', 'w07', 'Python Loops & Totals', 1),
  ('w08-m01', 'w08', 'Lists & Collections', 1),
  ('w09-m01', 'w09', 'Functions & Decomposition', 1),
  ('w10-m01', 'w10', 'Building Games', 1),
  ('w11-m01', 'w11', 'Guided Vibe Coding', 1),
  ('w12-m01', 'w12', 'Data Literacy', 1),
  ('w13-m01', 'w13', 'Machine Learning & Ethics', 1)
on conflict (id) do update set title = excluded.title;

-- Temporarily shift existing order_index to avoid unique (module_id, order_index) collisions when inserting new lessons into w02/w04
update public.lessons set order_index = order_index + 100;

-- Seed all 66 lessons (1:1 exercise IDs so progress.exercise_id works for every lesson)
insert into public.lessons (id, module_id, title, order_index, prerequisite_lesson_id, concepts)
values
  ('w01-l01', 'w01-m01', 'What Is a Program?', 1, null, array['sequence']),
  ('w01-l02', 'w01-m01', 'Turning Corners', 2, 'w01-l01', array['turns','sequence']),
  ('w01-l03', 'w01-m01', 'Spot the Rock (Debugging)', 3, 'w01-l02', array['debugging']),
  ('w01-boss', 'w01-m01', 'Boss: Guide Robo-Pip Home', 4, 'w01-l03', array['sequence','debugging']),

  ('w02-l01', 'w02-m01', 'Spot the Pattern', 1, 'w01-boss', array['pattern']),
  ('w02-l02', 'w02-m01', 'The Repeat Block', 2, 'w02-l01', array['repeat','loop']),
  ('w02-l03', 'w02-m01', 'Inside or Outside the Loop?', 3, 'w02-l02', array['loop-scope']),
  ('w02-l04', 'w02-m01', 'Fix the Broken Loop', 4, 'w02-l03', array['loop-debug']),
  ('w02-boss', 'w02-m01', 'Boss: Garden Path in Fewest Blocks', 5, 'w02-l04', array['loop','optimization']),

  ('w03-l01', 'w03-m01', 'True or False? Checking Ahead', 1, 'w02-boss', array['boolean']),
  ('w03-l02', 'w03-m01', 'If and Else Paths', 2, 'w03-l01', array['if-else']),
  ('w03-l03', 'w03-m01', 'Counting With a Score Box', 3, 'w03-l02', array['variable']),
  ('w03-boss', 'w03-m01', 'Boss: The Castle Guard', 4, 'w03-l03', array['if-else','boolean']),

  ('w04-l01', 'w04-m01', 'Same Program, Two Languages', 1, 'w03-boss', array['bridge','print']),
  ('w04-l02', 'w04-m01', 'Your First Python: print()', 2, 'w04-l01', array['print','strings']),
  ('w04-l03', 'w04-m01', 'Quotes, Lines & Tiny Bugs', 3, 'w04-l02', array['syntax','debugging']),
  ('w04-boss', 'w04-m01', 'Boss: Eid Greeting Card', 4, 'w04-l03', array['print','strings']),

  ('w05-l01', 'w05-m01', 'Labelled Boxes (Variables)', 1, 'w04-boss', array['variables']),
  ('w05-l02', 'w05-m01', 'Numbers vs. Text', 2, 'w05-l01', array['types','math']),
  ('w05-l03', 'w05-m01', 'Asking the User with input()', 3, 'w05-l02', array['input']),
  ('w05-l04', 'w05-m01', 'Turning Text Into Numbers', 4, 'w05-l03', array['int','conversion']),
  ('w05-boss', 'w05-m01', 'Boss: Mango Shop Bill Calculator', 5, 'w05-l04', array['variables','input','math']),

  ('w06-l01', 'w06-m01', 'Comparing Values', 1, 'w05-boss', array['comparisons']),
  ('w06-l02', 'w06-m01', 'Python if and else', 2, 'w06-l01', array['if-else']),
  ('w06-l03', 'w06-m01', 'Many Choices with elif', 3, 'w06-l02', array['elif']),
  ('w06-l04', 'w06-m01', 'Combining Rules: and / or', 4, 'w06-l03', array['boolean-logic']),
  ('w06-boss', 'w06-m01', 'Boss: Quiz Game With a Score', 5, 'w06-l04', array['if-elif-else','score']),

  ('w07-l01', 'w07-m01', 'Counting with for and range()', 1, 'w06-boss', array['for','range']),
  ('w07-l02', 'w07-m01', 'Drawing Shapes with Turtle Loops', 2, 'w07-l01', array['for','turtle']),
  ('w07-l03', 'w07-m01', 'Running Totals Inside a Loop', 3, 'w07-l02', array['accumulator']),
  ('w07-l04', 'w07-m01', 'Repeating Until Done: while', 4, 'w07-l03', array['while']),
  ('w07-l05', 'w07-m01', 'Stopping Off-by-One Bugs', 5, 'w07-l04', array['loop-debug']),
  ('w07-boss', 'w07-m01', 'Boss: Cricket Over Scorer', 6, 'w07-l05', array['for','accumulator']),

  ('w08-l01', 'w08-m01', 'Making a List', 1, 'w07-boss', array['lists']),
  ('w08-l02', 'w08-m01', 'Finding Items by Index', 2, 'w08-l01', array['indexing']),
  ('w08-l03', 'w08-m01', 'Adding and Removing Items', 3, 'w08-l02', array['append','remove']),
  ('w08-l04', 'w08-m01', 'Looping Over Every Item', 4, 'w08-l03', array['list-loop']),
  ('w08-boss', 'w08-m01', 'Boss: Class Library Manager', 5, 'w08-l04', array['lists','loops']),

  ('w09-l01', 'w09-m01', 'Why Functions Save Time', 1, 'w08-boss', array['def']),
  ('w09-l02', 'w09-m01', 'Passing Inputs (Parameters)', 2, 'w09-l01', array['parameters']),
  ('w09-l03', 'w09-m01', 'Sending Answers Back (return)', 3, 'w09-l02', array['return']),
  ('w09-l04', 'w09-m01', 'Local vs. Outside Variables', 4, 'w09-l03', array['scope']),
  ('w09-l05', 'w09-m01', 'Breaking a Big Problem Down', 5, 'w09-l04', array['decomposition']),
  ('w09-boss', 'w09-m01', 'Boss: Multan Tile Pattern Designer', 6, 'w09-l05', array['functions','turtle']),

  ('w10-l01', 'w10-m01', 'Surprises with random', 1, 'w09-boss', array['random']),
  ('w10-l02', 'w10-m01', 'Planning a Game in 5 Steps', 2, 'w10-l01', array['planning']),
  ('w10-l03', 'w10-m01', 'The Game Loop & Lives', 3, 'w10-l02', array['game-loop']),
  ('w10-l04', 'w10-m01', 'Testing Edge Cases', 4, 'w10-l03', array['testing']),
  ('w10-boss', 'w10-m01', 'Boss: Secret Number Adventure', 5, 'w10-l04', array['random','while','functions']),

  ('w11-l01', 'w11-m01', 'What Is an AI Helper?', 1, 'w10-boss', array['ai-basics']),
  ('w11-l02', 'w11-m01', 'The Recipe for a Good Request', 2, 'w11-l01', array['prompting']),
  ('w11-l03', 'w11-m01', 'Read Before You Run', 3, 'w11-l02', array['code-reading']),
  ('w11-l04', 'w11-m01', 'Catch the Mistake (Edge Cases)', 4, 'w11-l03', array['testing','ai-debug']),
  ('w11-l05', 'w11-m01', 'Small Steps Beat Big Prompts', 5, 'w11-l04', array['decomposition','prompting']),
  ('w11-l06', 'w11-m01', 'Fix Yourself or Ask Again?', 6, 'w11-l05', array['debugging','ai-judgment']),
  ('w11-boss', 'w11-m01', 'Boss: Build & Explain an AI-Assisted App', 7, 'w11-l06', array['vibe-coding','testing']),

  ('w12-l01', 'w12-m01', 'Reading Data Tables', 1, 'w11-boss', array['tables','data']),
  ('w12-l02', 'w12-m01', 'Finding the Average & Max', 2, 'w12-l01', array['mean','max']),
  ('w12-l03', 'w12-m01', 'Drawing Simple Bar Charts', 3, 'w12-l02', array['charts']),
  ('w12-l04', 'w12-m01', 'Spotting Misleading Data', 4, 'w12-l03', array['data-critique']),
  ('w12-boss', 'w12-m01', 'Boss: Class Survey Investigator', 5, 'w12-l04', array['data','lists','functions']),

  ('w13-l01', 'w13-m01', 'How Machines Learn From Examples', 1, 'w12-boss', array['ml-examples']),
  ('w13-l02', 'w13-m01', 'When Training Data Is Unfair', 2, 'w13-l01', array['bias','fairness']),
  ('w13-l03', 'w13-m01', 'Measuring Mistakes & Accuracy', 3, 'w13-l02', array['accuracy']),
  ('w13-l04', 'w13-m01', 'Privacy & Safe AI Habits', 4, 'w13-l03', array['privacy','safety']),
  ('w13-boss', 'w13-m01', 'Boss: Final Capstone & Family Demo', 5, 'w13-l04', array['capstone','ethics'])
on conflict (id) do update set
  module_id = excluded.module_id,
  title = excluded.title,
  order_index = excluded.order_index,
  prerequisite_lesson_id = excluded.prerequisite_lesson_id,
  concepts = excluded.concepts;

-- Seed 1:1 exercises for all 66 lessons
insert into public.exercises (id, lesson_id, kind, order_index, requires, concepts)
select
  l.id,
  l.id,
  case when l.id like '%-boss' then 'boss_project' else 'primm_lesson' end,
  1,
  case when l.prerequisite_lesson_id is not null then array[l.prerequisite_lesson_id] else '{}'::text[] end,
  l.concepts
from public.lessons l
on conflict (id) do update set
  kind = excluded.kind,
  requires = excluded.requires,
  concepts = excluded.concepts;
