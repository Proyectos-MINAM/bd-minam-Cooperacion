begin;
-- Pilot: one actual project, separate append-only history, not visible to level-two users.
create table public.procurement_versions (
  project_id text not null references public.projects(id) on delete restrict check(project_id='10248'),
  revision integer not null check(revision>0),
  section text not null check(section in ('identification','staff','goods','alerts','validation')),
  record jsonb not null check(jsonb_typeof(record)='object'),
  actor_id uuid not null default auth.uid() references auth.users(id),
  actor_name text not null check(length(trim(actor_name))>0),
  actor_position text not null check(length(trim(actor_position))>0),
  created_at timestamptz not null default now(),
  primary key(project_id,revision)
);
alter table public.procurement_versions enable row level security;
revoke all on public.procurement_versions from public,anon,authenticated;
grant select on public.procurement_versions to authenticated;
grant insert(project_id,revision,section,record,actor_name,actor_position) on public.procurement_versions to authenticated;
create policy procurement_admin_read on public.procurement_versions for select to authenticated
using (exists(select 1 from public.institutional_users u where u.user_id=(select auth.uid()) and u.active and u.role='admin'));
create policy procurement_admin_insert on public.procurement_versions for insert to authenticated
with check (actor_id=(select auth.uid()) and exists(select 1 from public.institutional_users u where u.user_id=(select auth.uid()) and u.active and u.role='admin'));
-- Ensure chronological contiguous revisions even with concurrent direct API writes.
create function minam_internal.procurement_next_revision() returns trigger language plpgsql security invoker set search_path='' as $$
begin
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('procurement:'||new.project_id));
  if new.revision <> coalesce((select max(v.revision) from public.procurement_versions v where v.project_id=new.project_id),0)+1 then
    raise exception 'La ficha cambió. Recargue antes de guardar.';
  end if;
  return new;
end $$;
revoke all on function minam_internal.procurement_next_revision() from public,anon,authenticated;
create trigger procurement_revision before insert on public.procurement_versions for each row execute function minam_internal.procurement_next_revision();
commit;
