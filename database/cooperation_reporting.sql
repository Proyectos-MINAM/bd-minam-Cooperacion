begin;
create table public.cooperation_reporting_access (
 user_id uuid primary key references public.institutional_users(user_id) on delete cascade
);
alter table public.cooperation_reporting_access enable row level security;
revoke all on public.cooperation_reporting_access from public,anon,authenticated;
grant select on public.cooperation_reporting_access to authenticated;
create policy reporting_access_self on public.cooperation_reporting_access for select to authenticated using(user_id=(select auth.uid()));
create table public.cooperation_reporting_details (
 project_id text primary key references public.projects(id) on delete restrict,
 details jsonb not null default '{}'::jsonb check(jsonb_typeof(details)='object'),
 revision bigint not null default 1 check(revision>0),
 updated_at timestamptz not null default now(),
 updated_by uuid not null default auth.uid() references auth.users(id)
);
alter table public.cooperation_reporting_details enable row level security;
revoke all on public.cooperation_reporting_details from public,anon,authenticated;
grant select on public.cooperation_reporting_details to authenticated;
grant insert(project_id,details) on public.cooperation_reporting_details to authenticated;
grant update(details) on public.cooperation_reporting_details to authenticated;
create policy reporting_details_read on public.cooperation_reporting_details for select to authenticated using (
 exists(select 1 from public.institutional_users u where u.user_id=(select auth.uid()) and u.active and (u.role='admin' or exists(select 1 from public.cooperation_reporting_access a where a.user_id=u.user_id)))
);
create policy reporting_details_insert on public.cooperation_reporting_details for insert to authenticated with check (
 updated_by=(select auth.uid()) and exists(select 1 from public.institutional_users u where u.user_id=(select auth.uid()) and u.active and (u.role='admin' or (u.role='editor' and exists(select 1 from public.cooperation_reporting_access a where a.user_id=u.user_id))))
);
create policy reporting_details_update on public.cooperation_reporting_details for update to authenticated using (
 exists(select 1 from public.institutional_users u where u.user_id=(select auth.uid()) and u.active and (u.role='admin' or (u.role='editor' and exists(select 1 from public.cooperation_reporting_access a where a.user_id=u.user_id))))
) with check (updated_by=(select auth.uid()) and exists(select 1 from public.institutional_users u where u.user_id=(select auth.uid()) and u.active and (u.role='admin' or (u.role='editor' and exists(select 1 from public.cooperation_reporting_access a where a.user_id=u.user_id)))));
create function minam_internal.reporting_details_revision() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 new.revision=old.revision+1;
 new.updated_at=pg_catalog.now();
 new.updated_by=auth.uid();
 return new;
end $$;
revoke all on function minam_internal.reporting_details_revision() from public,anon,authenticated;
create trigger reporting_details_revision before update on public.cooperation_reporting_details for each row execute function minam_internal.reporting_details_revision();
commit;
