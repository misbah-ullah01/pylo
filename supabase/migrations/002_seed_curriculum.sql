-- Seed initial Pylo curriculum (Worlds 1, 2, 4 — 10 lessons) and content version v1.0.0
-- Keeps progress.exercise_id foreign keys valid for all interactive lessons.

insert into public.content_versions (version, changelog, checksum)
values ('v1.0.0', 'Initial Pylo curriculum: Worlds 1, 2, and 4 (10 interactive lessons)', 'pylo-curriculum-v1-0-0')
on conflict (version) do nothing;

insert into public.worlds (id, slug, title, theme, order_index, is_optional, published_version)
values
  ('w01', 'robot-village', 'Robot Village', 'Instructions, sequence & debugging (zero coding needed)', 1, false, 'v1.0.0'),
  ('w02', 'loop-jungle', 'Loop Jungle', 'Spotting patterns & repeating steps cleanly', 2, false, 'v1.0.0'),
  ('w04', 'bridge-to-python', 'Bridge to Python', 'Your very first Python lines: print(), quotes & fixing tiny bugs', 4, false, 'v1.0.0')
on conflict (id) do update set
  title = excluded.title,
  theme = excluded.theme,
  published_version = excluded.published_version;

insert into public.modules (id, world_id, title, order_index)
values
  ('w01-m01', 'w01', 'Sequence & Debugging', 1),
  ('w02-m01', 'w02', 'Patterns & Loops', 1),
  ('w04-m01', 'w04', 'First Python Programs', 1)
on conflict (id) do update set
  title = excluded.title;

insert into public.lessons (id, module_id, title, order_index, prerequisite_lesson_id, concepts)
values
  ('w01-l01', 'w01-m01', 'What Is a Program? (Step by Step)', 1, null, array['program', 'sequence']),
  ('w01-l02', 'w01-m01', 'Turning Corners Around the Well', 2, 'w01-l01', array['sequence', 'turns']),
  ('w01-l03', 'w01-m01', 'Fix the Mixed-Up Map (Debugging)', 3, 'w01-l02', array['debugging']),
  ('w01-boss', 'w01-m01', 'Boss: Guide Robo-Pip Home!', 4, 'w01-l03', array['sequence', 'turns', 'debugging']),
  ('w02-l01', 'w02-m01', 'Spot the Pattern! (Why Loops Rock)', 1, 'w01-boss', array['pattern', 'loop']),
  ('w02-l02', 'w02-m01', 'Draw a Square With 4 Repeats', 2, 'w02-l01', array['loop', 'turtle']),
  ('w02-boss', 'w02-m01', 'Boss: Draw a Star Garden!', 3, 'w02-l02', array['loop', 'turtle', 'geometry']),
  ('w04-l01', 'w04-m01', 'Your First Python Line: print()', 1, 'w02-boss', array['print', 'strings']),
  ('w04-l02', 'w04-m01', 'Strings, Quotes & Fixing Bugs', 2, 'w04-l01', array['strings', 'syntax', 'debugging']),
  ('w04-boss', 'w04-m01', 'Boss: Make an Eid Greeting Card!', 3, 'w04-l02', array['print', 'strings', 'multi-line'])
on conflict (id) do update set
  title = excluded.title,
  prerequisite_lesson_id = excluded.prerequisite_lesson_id,
  concepts = excluded.concepts;

-- One primary completion exercise per lesson using the lesson ID so progress.exercise_id maps 1:1
insert into public.exercises (id, lesson_id, kind, order_index, requires, concepts)
values
  ('w01-l01', 'w01-l01', 'interactive_lesson', 1, '{}', array['program', 'sequence']),
  ('w01-l02', 'w01-l02', 'interactive_lesson', 1, array['w01-l01'], array['sequence', 'turns']),
  ('w01-l03', 'w01-l03', 'interactive_lesson', 1, array['w01-l02'], array['debugging']),
  ('w01-boss', 'w01-boss', 'boss_project', 1, array['w01-l03'], array['sequence', 'turns', 'debugging']),
  ('w02-l01', 'w02-l01', 'interactive_lesson', 1, array['w01-boss'], array['pattern', 'loop']),
  ('w02-l02', 'w02-l02', 'interactive_lesson', 1, array['w02-l01'], array['loop', 'turtle']),
  ('w02-boss', 'w02-boss', 'boss_project', 1, array['w02-l02'], array['loop', 'turtle', 'geometry']),
  ('w04-l01', 'w04-l01', 'python_lesson', 1, array['w02-boss'], array['print', 'strings']),
  ('w04-l02', 'w04-l02', 'python_lesson', 1, array['w04-l01'], array['strings', 'syntax', 'debugging']),
  ('w04-boss', 'w04-boss', 'boss_project', 1, array['w04-l02'], array['print', 'strings', 'multi-line'])
on conflict (id) do update set
  kind = excluded.kind,
  requires = excluded.requires,
  concepts = excluded.concepts;
