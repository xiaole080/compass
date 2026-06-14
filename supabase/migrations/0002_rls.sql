-- Row Level Security（design-risk-checklist.md リスク#3 / §8）
-- 認可は「フロントの出し分け」ではなく DB レベルを正とする。
-- 原則: 利用者は自分の行のみ / 支援員は担当利用者の行のみ / 本人メモは支援員不可視。

-- ===== helper functions =====
create or replace function current_profile_id()
returns uuid language sql stable as $$
  select id from profiles where auth_user_id = auth.uid()
$$;

create or replace function current_role()
returns role language sql stable as $$
  select role from profiles where auth_user_id = auth.uid()
$$;

-- 呼び出し元(staff)が target_user の担当か（active な assignment があるか）
create or replace function is_staff_of(target_user uuid)
returns boolean language sql stable as $$
  select exists (
    select 1 from assignments a
    where a.staff_id = current_profile_id()
      and a.user_id  = target_user
      and a.active
  )
$$;

-- ===== enable RLS（全要配慮テーブル）=====
alter table profiles         enable row level security;
alter table assignments      enable row level security;
alter table goals            enable row level security;
alter table tasks            enable row level security;
alter table task_status      enable row level security;
alter table check_ins        enable row level security;
alter table departure_report enable row level security;
alter table private_notes    enable row level security;
alter table consents         enable row level security;
alter table ai_insights      enable row level security;
alter table audit_log        enable row level security;

-- ===== profiles =====
-- 自分の行は参照可。支援員は担当利用者のプロフィールも参照可。
create policy profiles_self_select on profiles for select
  using (auth_user_id = auth.uid() or is_staff_of(id));
create policy profiles_self_update on profiles for update
  using (auth_user_id = auth.uid());

-- ===== assignments =====
-- 当事者（利用者本人 or 担当支援員）のみ参照。作成・変更は admin/staff 運用（ここでは select のみ開放）。
create policy assignments_party_select on assignments for select
  using (user_id = current_profile_id() or staff_id = current_profile_id());

-- ===== goals / tasks / task_status（本人 or 担当支援員）=====
create policy goals_access on goals for select
  using (user_id = current_profile_id() or is_staff_of(user_id));
-- タスク設計は支援員が作成（§3）。本人は自分の goal にのみ、staff は担当にのみ。
create policy goals_staff_write on goals for all
  using (is_staff_of(user_id)) with check (is_staff_of(user_id));

create policy tasks_access on tasks for select
  using (user_id = current_profile_id() or is_staff_of(user_id));
create policy tasks_staff_write on tasks for all
  using (is_staff_of(user_id)) with check (is_staff_of(user_id));

-- 完了状況は本人が更新。支援員は参照のみ。
create policy task_status_select on task_status for select
  using (user_id = current_profile_id() or is_staff_of(user_id));
create policy task_status_user_write on task_status for all
  using (user_id = current_profile_id()) with check (user_id = current_profile_id());

-- ===== check_ins / departure_report =====
-- 本人は自分の全件。支援員は「共有された」行のみ（shared_with_staff = true）。
create policy check_ins_owner on check_ins for all
  using (user_id = current_profile_id()) with check (user_id = current_profile_id());
create policy check_ins_staff_shared on check_ins for select
  using (is_staff_of(user_id) and shared_with_staff);

create policy departure_owner on departure_report for all
  using (user_id = current_profile_id()) with check (user_id = current_profile_id());
create policy departure_staff_shared on departure_report for select
  using (is_staff_of(user_id) and shared_with_staff);

-- ===== private_notes（本人のみ。支援員・AI から一切不可視・リスク#5）=====
create policy private_notes_owner_only on private_notes for all
  using (user_id = current_profile_id()) with check (user_id = current_profile_id());

-- ===== consents（本人が記録・参照。支援員は参照のみ＝同意状況の確認）=====
create policy consents_owner on consents for all
  using (user_id = current_profile_id()) with check (user_id = current_profile_id());
create policy consents_staff_select on consents for select
  using (is_staff_of(user_id));

-- ===== ai_insights（本人 or 担当支援員が参照。書込はサーバ(service role)想定）=====
create policy ai_insights_access on ai_insights for select
  using (user_id = current_profile_id() or is_staff_of(user_id));

-- ===== audit_log（参照は admin のみ。書込はサーバ側）=====
create policy audit_admin_select on audit_log for select
  using (current_role() = 'admin');
