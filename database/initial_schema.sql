begin;
create table public.institutional_users (
 user_id uuid primary key references auth.users(id) on delete cascade,
 role text not null check (role in ('reader','editor','admin')),
 active boolean not null default true,
 created_at timestamptz not null default now()
);
alter table public.institutional_users enable row level security;
revoke all on public.institutional_users from public,anon,authenticated;
grant select on public.institutional_users to authenticated;
create policy own_membership on public.institutional_users for select to authenticated using (user_id=(select auth.uid()));

create table public.projects (
 id text primary key check(length(trim(id))>0),
 name text not null check(length(trim(name))>0),
 acronym text not null default '',
 published boolean not null default false,
 technical_data jsonb not null check(jsonb_typeof(technical_data)='object' and technical_data->>'id'=id and technical_data->>'name'=name),
 revision bigint not null default 1 check(revision>0),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table public.project_publications (
 project_id text primary key references public.projects(id) on delete cascade,
 public_data jsonb not null check(jsonb_typeof(public_data)='object' and public_data->>'id'=project_id),
 published_at timestamptz not null default now()
);
create table public.execution_records (
 project_id text primary key references public.projects(id) on delete cascade,
 record jsonb not null check(jsonb_typeof(record)='object' and record->>'projectId'=project_id),
 revision bigint not null default 1 check(revision>0),
 updated_at timestamptz not null default now()
);
create table public.project_documents (
 id uuid primary key default gen_random_uuid(),
 project_id text not null references public.projects(id) on delete restrict,
 title text not null check(length(trim(title))>0),
 object_path text not null unique,
 section text,
 created_by uuid references auth.users(id),
 created_at timestamptz not null default now(),
 check(split_part(object_path,'/',1)=project_id)
);
create table public.change_audit (
 id bigint generated always as identity primary key,
 entity text not null,
 entity_id text not null,
 operation text not null check(operation in ('INSERT','UPDATE','DELETE')),
 actor_id uuid,
 changed_at timestamptz not null default now(),
 before_data jsonb,
 after_data jsonb
);
create schema if not exists minam_internal;
revoke all on schema minam_internal from public,anon,authenticated;
create function minam_internal.audit_change() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.change_audit(entity,entity_id,operation,actor_id,before_data,after_data)
 values(TG_TABLE_NAME,coalesce(to_jsonb(NEW)->>'id',to_jsonb(NEW)->>'project_id',to_jsonb(NEW)->>'user_id',to_jsonb(OLD)->>'id',to_jsonb(OLD)->>'project_id',to_jsonb(OLD)->>'user_id'),TG_OP,auth.uid(),case when TG_OP<>'INSERT' then to_jsonb(OLD) end,case when TG_OP<>'DELETE' then to_jsonb(NEW) end);
 if TG_OP='DELETE' then return OLD; end if; return NEW;
end $$;
revoke all on function minam_internal.audit_change() from public,anon,authenticated;
create function minam_internal.bump_revision() returns trigger language plpgsql set search_path='' as $$
begin NEW.revision=OLD.revision+1; NEW.updated_at=now(); return NEW; end $$;
revoke all on function minam_internal.bump_revision() from public,anon,authenticated;
create trigger projects_revision before update on public.projects for each row execute function minam_internal.bump_revision();
create trigger execution_revision before update on public.execution_records for each row execute function minam_internal.bump_revision();
create trigger projects_audit after insert or update or delete on public.projects for each row execute function minam_internal.audit_change();
create trigger project_publications_audit after insert or update or delete on public.project_publications for each row execute function minam_internal.audit_change();
create trigger execution_records_audit after insert or update or delete on public.execution_records for each row execute function minam_internal.audit_change();
create trigger project_documents_audit after insert or update or delete on public.project_documents for each row execute function minam_internal.audit_change();
create trigger institutional_users_audit after insert or update or delete on public.institutional_users for each row execute function minam_internal.audit_change();
alter table public.projects enable row level security; revoke all on public.projects from public,anon,authenticated;
alter table public.project_publications enable row level security; revoke all on public.project_publications from public,anon,authenticated;
alter table public.execution_records enable row level security; revoke all on public.execution_records from public,anon,authenticated;
alter table public.project_documents enable row level security; revoke all on public.project_documents from public,anon,authenticated;
alter table public.change_audit enable row level security; revoke all on public.change_audit from public,anon,authenticated;
grant select on public.projects,public.execution_records,public.project_documents,public.change_audit to authenticated;
grant select on public.project_publications to anon,authenticated;
grant insert on public.projects to authenticated;
grant update(name,acronym,technical_data) on public.projects to authenticated;
grant insert,update on public.execution_records to authenticated;
grant insert,update on public.project_documents to authenticated;
create policy institutional_read on public.projects for select to authenticated using (exists(select 1 from public.institutional_users u where u.user_id=(select auth.uid()) and u.active));
create policy institutional_read on public.execution_records for select to authenticated using (exists(select 1 from public.institutional_users u where u.user_id=(select auth.uid()) and u.active));
create policy institutional_read on public.project_documents for select to authenticated using (exists(select 1 from public.institutional_users u where u.user_id=(select auth.uid()) and u.active));
create policy institutional_read on public.change_audit for select to authenticated using (exists(select 1 from public.institutional_users u where u.user_id=(select auth.uid()) and u.active));
create policy editor_insert on public.projects for insert to authenticated with check (exists(select 1 from public.institutional_users u where u.user_id=(select auth.uid()) and u.active and u.role in ('editor','admin')) and not published); create policy editor_update on public.projects for update to authenticated using (exists(select 1 from public.institutional_users u where u.user_id=(select auth.uid()) and u.active and u.role in ('editor','admin'))) with check (exists(select 1 from public.institutional_users u where u.user_id=(select auth.uid()) and u.active and u.role in ('editor','admin')));
create policy editor_insert on public.execution_records for insert to authenticated with check (exists(select 1 from public.institutional_users u where u.user_id=(select auth.uid()) and u.active and u.role in ('editor','admin'))); create policy editor_update on public.execution_records for update to authenticated using (exists(select 1 from public.institutional_users u where u.user_id=(select auth.uid()) and u.active and u.role in ('editor','admin'))) with check (exists(select 1 from public.institutional_users u where u.user_id=(select auth.uid()) and u.active and u.role in ('editor','admin')));
create policy editor_insert on public.project_documents for insert to authenticated with check (exists(select 1 from public.institutional_users u where u.user_id=(select auth.uid()) and u.active and u.role in ('editor','admin'))); create policy editor_update on public.project_documents for update to authenticated using (exists(select 1 from public.institutional_users u where u.user_id=(select auth.uid()) and u.active and u.role in ('editor','admin'))) with check (exists(select 1 from public.institutional_users u where u.user_id=(select auth.uid()) and u.active and u.role in ('editor','admin')));
create policy public_snapshot_read on public.project_publications for select to anon,authenticated using (true);
insert into storage.buckets(id,name,public) values('minam-evidence','minam-evidence',false);
create policy institutional_evidence_read on storage.objects for select to authenticated using (bucket_id='minam-evidence' and exists(select 1 from public.institutional_users u where u.user_id=(select auth.uid()) and u.active));
create policy institutional_evidence_insert on storage.objects for insert to authenticated with check (bucket_id='minam-evidence' and exists(select 1 from public.institutional_users u where u.user_id=(select auth.uid()) and u.active and u.role in ('editor','admin')) and exists(select 1 from public.projects p where p.id=(storage.foldername(name))[1]));
commit;
