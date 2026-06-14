-- Compass DB schema (design-risk-checklist.md 第2部 §4)
-- 要配慮個人情報を扱う前提。RLS は 0002_rls.sql で付与する（このファイルは構造のみ）。

-- ===== enums =====
create type role          as enum ('user', 'staff', 'admin');
create type task_category as enum ('health', 'self_understanding', 'skill');
create type task_state    as enum ('todo', 'doing', 'done');
create type checkin_type  as enum ('arrival', 'departure');
create type consent_scope as enum ('collect', 'store', 'ai_use');

-- ===== profiles =====
-- auth_user_id は Supabase auth.users(id) を指す（1:1）。
create table profiles (
  id           uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique not null,
  role         role not null default 'user',
  display_name text not null,
  created_at   timestamptz not null default now()
);

-- ===== assignments（利用者 ⇔ 支援員 の多対多）=====
create table assignments (
  id       uuid primary key default gen_random_uuid(),
  user_id  uuid not null references profiles(id) on delete cascade,
  staff_id uuid not null references profiles(id) on delete cascade,
  active   boolean not null default true,
  unique (user_id, staff_id)
);
create index on assignments (user_id);
create index on assignments (staff_id);

-- ===== goals（就職目標。staff が作成）=====
create table goals (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references profiles(id) on delete cascade,
  title       text not null,
  description text,
  target_date date,
  created_by  uuid references profiles(id),
  status      text not null default 'active',
  created_at  timestamptz not null default now()
);
create index on goals (user_id);

-- ===== tasks（goal 配下のカテゴリ別タスク）=====
create table tasks (
  id          uuid primary key default gen_random_uuid(),
  goal_id     uuid not null references goals(id) on delete cascade,
  user_id     uuid not null references profiles(id) on delete cascade,
  category    task_category not null,
  title       text not null,
  description text,
  created_by  uuid references profiles(id),
  "order"     int not null default 0,
  created_at  timestamptz not null default now()
);
create index on tasks (goal_id);
create index on tasks (user_id);

-- ===== task_status（完了状況）=====
create table task_status (
  id         uuid primary key default gen_random_uuid(),
  task_id    uuid not null references tasks(id) on delete cascade,
  user_id    uuid not null references profiles(id) on delete cascade,
  state      task_state not null default 'todo',
  updated_at timestamptz not null default now(),
  unique (task_id)
);

-- ===== check_ins（出席/退所セルフチェック）=====
create table check_ins (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references profiles(id) on delete cascade,
  type              checkin_type not null,
  date              date not null,
  mood_score        int check (mood_score between 1 and 5),
  condition_note    text,
  shared_with_staff boolean not null default false,
  created_at        timestamptz not null default now()
);
create index on check_ins (user_id, date);

-- ===== departure_report（退所時報告）=====
create table departure_report (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null references profiles(id) on delete cascade,
  date               date not null,
  completed_task_ids uuid[] not null default '{}',
  reflection         text,
  shared_with_staff  boolean not null default false,
  created_at         timestamptz not null default now()
);
create index on departure_report (user_id, date);

-- ===== private_notes（本人専用・支援員/AIから不可視）=====
create table private_notes (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references profiles(id) on delete cascade,
  body       text not null,
  created_at timestamptz not null default now()
);
create index on private_notes (user_id);

-- ===== consents（収集/保管/AI利用を分離して記録）=====
create table consents (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references profiles(id) on delete cascade,
  scope      consent_scope not null,
  granted    boolean not null default false,
  version    text not null default 'v1',
  granted_at timestamptz not null default now(),
  unique (user_id, scope, version)
);

-- ===== ai_insights（観点提示の生成物。検証可能に残す）=====
create table ai_insights (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references profiles(id) on delete cascade,
  generated_for uuid references profiles(id),  -- staff_id
  summary       text not null,
  source_refs   jsonb not null default '[]',
  model         text not null,
  disclaimer    text not null,
  created_at    timestamptz not null default now()
);
create index on ai_insights (user_id);

-- ===== audit_log（誰が誰のデータを見たか）=====
create table audit_log (
  id       uuid primary key default gen_random_uuid(),
  actor_id uuid references profiles(id),
  action   text not null,
  target   text not null,
  at       timestamptz not null default now()
);
create index on audit_log (actor_id, at);
