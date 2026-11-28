insert into public.team_members (name, email) values
  ('Aarav Mehta',  'aarav@example.com'),
  ('Diya Kapoor',  'diya@example.com'),
  ('Rohan Iyer',   'rohan@example.com'),
  ('Sana Sheikh',  'sana@example.com')
on conflict (email) do nothing;

insert into public.tasks (title, description, status, priority, due_date, assignee_id)
select t.title, t.description, t.status, t.priority, t.due_date, m.id
from (values
  ('Design onboarding flow',  'Wireframes for the first-run experience', 'in_progress', 'high',   current_date + 3,  'aarav@example.com'),
  ('Fix invoice rounding bug','Totals are off by one paisa in some cases','todo',        'high',   current_date - 2,  'diya@example.com'),
  ('Write API docs',          'Document all REST endpoints',             'todo',        'medium', current_date + 7,  'rohan@example.com'),
  ('Set up CI pipeline',      'Lint, test and deploy on merge',          'completed',   'medium', current_date - 5,  'sana@example.com'),
  ('Customer interview notes','Summarise last week''s interviews',       'todo',        'low',    current_date - 1,  null),
  ('Upgrade dependencies',    'Bump minor versions and run regression',  'in_progress', 'low',    current_date + 10, 'diya@example.com')
) as t(title, description, status, priority, due_date, email)
left join public.team_members m on m.email = t.email
where not exists (select 1 from public.tasks);
