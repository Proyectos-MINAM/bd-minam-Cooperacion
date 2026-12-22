begin;
-- Read audit metadata, never raw snapshots through the browser API.
alter table public.change_audit add column if not exists actor_account text;
revoke select on public.change_audit from authenticated;
grant select(id,entity,entity_id,operation,actor_id,changed_at,actor_account) on public.change_audit to authenticated;
drop policy if exists institutional_read on public.change_audit;
create policy institutional_audit_scoped on public.change_audit for select to authenticated using (
 exists(select 1 from public.institutional_users u where u.user_id=(select auth.uid()) and u.active and (
  u.role='admin' or entity in ('projects','project_publications','execution_records','project_documents')
  or (entity='cooperation_reporting_details' and exists(select 1 from public.cooperation_reporting_access a where a.user_id=u.user_id))
 ))
);
create index if not exists change_audit_entity_id_idx on public.change_audit(entity_id,id desc);
create or replace function minam_internal.audit_change() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.change_audit(entity,entity_id,operation,actor_id,actor_account,before_data,after_data)
 values(TG_TABLE_NAME,coalesce(to_jsonb(NEW)->>'id',to_jsonb(NEW)->>'project_id',to_jsonb(NEW)->>'user_id',to_jsonb(OLD)->>'id',to_jsonb(OLD)->>'project_id',to_jsonb(OLD)->>'user_id'),TG_OP,auth.uid(),case when auth.uid() is not null then nullif(auth.jwt()->>'email','') end,case when TG_OP<>'INSERT' then to_jsonb(OLD) end,case when TG_OP<>'DELETE' then to_jsonb(NEW) end);
 if TG_OP='DELETE' then return OLD; end if; return NEW;
end $$;
revoke all on function minam_internal.audit_change() from public,anon,authenticated;
create trigger reporting_details_audit after insert or update or delete on public.cooperation_reporting_details for each row execute function minam_internal.audit_change();
create trigger reporting_access_audit after insert or update or delete on public.cooperation_reporting_access for each row execute function minam_internal.audit_change();
-- Revision, creation and update times are database-owned. Do not permit API clients to reset them.
revoke insert,update on public.execution_records from authenticated;
grant insert(project_id,record),update(record) on public.execution_records to authenticated;
revoke insert on public.projects from authenticated;
grant insert(id,name,acronym,technical_data,published) on public.projects to authenticated;
revoke insert on public.project_documents from authenticated;
grant insert(id,project_id,title,section,object_path,original_name,mime_type,size_bytes,replaces_id) on public.project_documents to authenticated;
-- Existing audit entries are preserved verbatim; verify identities on new entries.
create function minam_internal.protect_execution_history() returns trigger language plpgsql security invoker set search_path='' as $$
declare prior jsonb:='[]'::jsonb; proposed jsonb; item jsonb; result jsonb; n int; role_name text;
begin
 if auth.uid() is null then return new; end if;
 if tg_op='UPDATE' then prior=coalesce(old.record#>'{validation,auditTrail}','[]'::jsonb); end if;
 proposed=coalesce(new.record#>'{validation,auditTrail}','[]'::jsonb);
 if jsonb_typeof(prior)<>'array' or jsonb_typeof(proposed)<>'array' then raise exception 'Bitácora inválida'; end if;
 if jsonb_array_length(proposed)<jsonb_array_length(prior) then raise exception 'No se puede eliminar la bitácora histórica'; end if;
 result=prior;
 select role into role_name from public.institutional_users where user_id=auth.uid() and active;
 for n in 0..jsonb_array_length(proposed)-1 loop
  item=proposed->n;
  if n<jsonb_array_length(prior) then
   if item is distinct from prior->n then raise exception 'No se puede modificar la bitácora histórica'; end if;
  else
   if jsonb_typeof(item)<>'object' or jsonb_typeof(item->'section') is distinct from 'string' or jsonb_typeof(item->'action') is distinct from 'string' then raise exception 'Entrada de bitácora inválida'; end if;
   result=result||jsonb_build_array(jsonb_build_object('timestamp',to_char(clock_timestamp() at time zone 'America/Lima','YYYY-MM-DD HH24:MI:SS'),'user',coalesce(nullif(auth.jwt()->>'email',''),auth.uid()::text),'role',role_name,'section',item->>'section','action',item->>'action'));
  end if;
 end loop;
 if jsonb_typeof(new.record->'validation') is distinct from 'object' then raise exception 'Falta sección de validación'; end if;
 new.record=jsonb_set(new.record,'{validation,auditTrail}',result,true);
 return new;
end $$;
revoke all on function minam_internal.protect_execution_history() from public,anon,authenticated;
create trigger protect_execution_history before insert or update on public.execution_records for each row execute function minam_internal.protect_execution_history();
commit;
