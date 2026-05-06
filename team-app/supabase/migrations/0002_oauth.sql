-- 인증 없이 생성된 row 정리
delete from tasks where created_by is null;

-- created_by NOT NULL 복원
alter table tasks alter column created_by set not null;

-- assignee_id FK: ON DELETE SET NULL (담당자 계정 삭제 시 미배정으로)
alter table tasks drop constraint tasks_assignee_id_fkey;
alter table tasks
  add constraint tasks_assignee_id_fkey
    foreign key (assignee_id) references auth.users on delete set null;

-- created_by FK: ON DELETE CASCADE (생성자 계정 삭제 시 해당 일감도 삭제)
alter table tasks drop constraint tasks_created_by_fkey;
alter table tasks
  add constraint tasks_created_by_fkey
    foreign key (created_by) references auth.users on delete cascade;

-- 임시 전체 허용 정책 제거
drop policy temp_all_access on tasks;

-- 정식 RLS 정책 4종
create policy tasks_select on tasks
  for select using (
    auth.uid() = created_by
    or auth.uid() = assignee_id
  );

create policy tasks_insert on tasks
  for insert with check (
    auth.uid() = created_by
  );

create policy tasks_update on tasks
  for update using (
    auth.uid() = created_by
    or auth.uid() = assignee_id
  );

create policy tasks_delete on tasks
  for delete using (
    auth.uid() = created_by
  );
