-- ============================================================================
-- QA GOAL TRACKER — Supabase Schema
-- Run this in your Supabase SQL Editor (Dashboard > SQL Editor > New Query)
-- ============================================================================

-- 1. USERS (team members & leads)
create table if not exists users (
  id uuid default gen_random_uuid() primary key,
  email text unique not null,
  name text not null,
  role text not null default 'member' check (role in ('admin', 'member')),
  created_at timestamptz default now()
);

-- 2. PODS
create table if not exists pods (
  id uuid default gen_random_uuid() primary key,
  name text unique not null,
  created_at timestamptz default now()
);

-- 3. STATUSES
create table if not exists statuses (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  bg text not null default '#F3F4F6',
  fg text not null default '#374151',
  is_done boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz default now()
);

-- 4. SPRINTS
create table if not exists sprints (
  id uuid default gen_random_uuid() primary key,
  label text not null,
  start_date date not null,
  end_date date not null,
  active boolean not null default false,
  created_at timestamptz default now()
);

-- 5. TASKS
create table if not exists tasks (
  id uuid default gen_random_uuid() primary key,
  sprint_id uuid references sprints(id) on delete cascade not null,
  pod text not null,
  owners text[] not null default '{}',
  jira text[] not null default '{}',
  status_id uuid references statuses(id) on delete set null,
  priority text not null default 'medium' check (priority in ('critical','high','medium','low')),
  eta date,
  efforts text default '',
  developer text default '',
  clarity text not null default 'medium' check (clarity in ('low','medium','high')),
  remarks text default '',
  created_by text not null,
  updated_by text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 6. MERCHANTS (clients / projects)
create table if not exists merchants (
  id uuid default gen_random_uuid() primary key,
  name text unique not null,
  phase text not null default 'Development' check (phase in ('Discovery','Development','QA','UAT','Staging','Live','Maintenance')),
  created_at timestamptz default now()
);

-- 7. DSM ENTRIES (daily standup notes per merchant per date)
create table if not exists dsm_entries (
  id uuid default gen_random_uuid() primary key,
  merchant_id uuid references merchants(id) on delete cascade not null,
  entry_date date not null default current_date,
  notes text default '',
  created_by text not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(merchant_id, entry_date)
);

-- 8. TASK HISTORY (audit log of every field change)
create table if not exists task_history (
  id uuid default gen_random_uuid() primary key,
  task_id uuid references tasks(id) on delete cascade not null,
  changed_by text not null,
  field text not null,
  old_value text,
  new_value text,
  created_at timestamptz default now()
);

-- 9. NOTIFICATIONS (inbox messages for task assignments, DSM mentions, etc.)
create table if not exists notifications (
  id uuid default gen_random_uuid() primary key,
  user_email text not null,
  type text not null check (type in ('task_assigned', 'dsm_mention')),
  title text not null,
  message text default '',
  metadata jsonb default '{}',
  is_read boolean not null default false,
  created_by text not null,
  created_at timestamptz default now()
);

create index if not exists idx_notifications_user on notifications(user_email, is_read, created_at desc);

-- ============================================================================
-- ROW LEVEL SECURITY
-- ============================================================================

alter table users enable row level security;
alter table pods enable row level security;
alter table statuses enable row level security;
alter table sprints enable row level security;
alter table tasks enable row level security;

-- For now, allow full access via anon key (no Supabase Auth yet).
-- We secure at the app level; tighten RLS once auth is added.
create policy "anon_all_users"    on users    for all using (true) with check (true);
create policy "anon_all_pods"     on pods     for all using (true) with check (true);
create policy "anon_all_statuses" on statuses for all using (true) with check (true);
create policy "anon_all_sprints"  on sprints  for all using (true) with check (true);
create policy "anon_all_tasks"    on tasks    for all using (true) with check (true);

alter table merchants enable row level security;
create policy "anon_all_merchants" on merchants for all using (true) with check (true);

alter table dsm_entries enable row level security;
create policy "anon_all_dsm_entries" on dsm_entries for all using (true) with check (true);

alter table task_history enable row level security;
create policy "anon_all_task_history" on task_history for all using (true) with check (true);

alter table notifications enable row level security;
create policy "anon_all_notifications" on notifications for all using (true) with check (true);

-- ============================================================================
-- SEED DATA
-- ============================================================================

-- Users (leads)
insert into users (email, name, role) values
  ('priya.lead@company.com', 'Priya', 'admin'),
  ('naman.lead@company.com', 'Naman', 'admin');

-- Users (members)
insert into users (email, name, role) values
  ('shahik@company.com',  'Shahik',  'member'),
  ('umang@company.com',   'Umang',   'member'),
  ('ujjwal@company.com',  'Ujjwal',  'member'),
  ('bhumi@company.com',   'Bhumi',   'member'),
  ('vaibhav@company.com', 'Vaibhav', 'member'),
  ('nikhil@company.com',  'Nikhil',  'member');

-- Pods
insert into pods (name) values
  ('FE core & editor'),
  ('Merchant Onboarding'),
  ('BE - Core & editor'),
  ('App ecosystem'),
  ('Merchant Service');

-- Statuses (with sort order)
insert into statuses (name, bg, fg, is_done, sort_order) values
  ('Testing not started', '#FEF3C7', '#92400E', false, 1),
  ('In progress R1',      '#DBEAFE', '#1E40AF', false, 2),
  ('In progress R2',      '#EDE9FE', '#5B21B6', false, 3),
  ('QA Sign off',         '#F5D0FE', '#86198F', false, 4),
  ('Prod Sanity',         '#FED7AA', '#9A3412', false, 5),
  ('Live',                '#D1FAE5', '#065F46', true,  6);

-- Sprints
insert into sprints (label, start_date, end_date, active) values
  ('27 Apr – 1 May',  '2026-04-27', '2026-05-01', true),
  ('20 Apr – 26 Apr', '2026-04-20', '2026-04-26', false);

-- Tasks (we need the sprint & status IDs, so use subqueries)
insert into tasks (sprint_id, pod, owners, jira, status_id, priority, eta, efforts, developer, clarity, remarks, created_by, created_at, updated_at)
values
  (
    (select id from sprints where label = '27 Apr – 1 May'),
    'FE core & editor',
    array['shahik@company.com', 'umang@company.com'],
    array['NSJ-4521', 'NSJ-4530'],
    (select id from statuses where name = 'In progress R2'),
    'high',
    '2026-04-30',
    '3 SP',
    'Rahul',
    'high',
    'R1 done, R2 edge-case failures in dark mode toggle.',
    'priya.lead@company.com',
    now() - interval '3 days',
    now() - interval '8 hours'
  ),
  (
    (select id from sprints where label = '27 Apr – 1 May'),
    'Merchant Onboarding',
    array['ujjwal@company.com'],
    array['INFN-1120'],
    (select id from statuses where name = 'Testing not started'),
    'high',
    '2026-04-29',
    '5 SP',
    'Sneha',
    'medium',
    'Waiting on API contract v2 from BE team.',
    'priya.lead@company.com',
    now() - interval '2 days',
    now() - interval '2 days'
  ),
  (
    (select id from sprints where label = '27 Apr – 1 May'),
    'BE - Core & editor',
    array['bhumi@company.com', 'vaibhav@company.com'],
    array['NSJ-4488'],
    (select id from statuses where name = 'QA Sign off'),
    'medium',
    '2026-05-01',
    '2 SP',
    'Amit',
    'high',
    'All cases passed. Ready for sign-off.',
    'naman.lead@company.com',
    now() - interval '4 days',
    now() - interval '1 day'
  ),
  (
    (select id from sprints where label = '27 Apr – 1 May'),
    'App ecosystem',
    array['nikhil@company.com'],
    array['MOB-872', 'MOB-880'],
    (select id from statuses where name = 'In progress R1'),
    'high',
    '2026-04-30',
    '4 SP',
    'Kriti',
    'low',
    'Deep-link routing broken on Android 14. Investigating.',
    'naman.lead@company.com',
    now() - interval '1 day',
    now() - interval '3 hours'
  ),
  (
    (select id from sprints where label = '27 Apr – 1 May'),
    'Merchant Service',
    array['shahik@company.com'],
    array['INFN-1098'],
    (select id from statuses where name = 'Live'),
    'low',
    '2026-04-28',
    '1 SP',
    'Pooja',
    'high',
    'Deployed to prod. Sanity passed.',
    'priya.lead@company.com',
    now() - interval '5 days',
    now() - interval '12 hours'
  ),
  (
    (select id from sprints where label = '20 Apr – 26 Apr'),
    'FE core & editor',
    array['umang@company.com', 'ujjwal@company.com'],
    array['NSJ-4400'],
    (select id from statuses where name = 'Live'),
    'medium',
    '2026-04-25',
    '2 SP',
    'Rahul',
    'high',
    'Shipped in last sprint.',
    'priya.lead@company.com',
    now() - interval '10 days',
    now() - interval '5 days'
  );

-- Merchants (clients)
insert into merchants (name, phase) values
  ('Plixkids',    'Live'),
  ('Bblunt',      'QA'),
  ('Aqualogica',  'Development'),
  ('Wellversed',  'UAT'),
  ('Mom & Co',    'Staging'),
  ('Weryze',      'Development'),
  ('Elevate',     'Discovery'),
  ('Core Goals QA','QA');
