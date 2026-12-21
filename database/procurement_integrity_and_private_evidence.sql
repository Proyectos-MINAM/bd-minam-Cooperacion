begin;
alter table public.procurement_versions add column actor_account text;
-- Preserve previous versions without inventing identities. New versions receive verified JWT email or UID.
create function minam_internal.procurement_validate_record() returns trigger language plpgsql security invoker set search_path='' as $$
declare k text; p jsonb; s jsonb; a jsonb; entry record; previous jsonb;
begin
  new.actor_account=coalesce(nullif(auth.jwt()->>'email',''),auth.uid()::text);
  if new.actor_account is null then raise exception 'Identidad institucional requerida'; end if;
  if not (new.record ?& array['identification','staff','goods','alerts','validation']) or
    jsonb_typeof(new.record->'identification') is distinct from 'object' or
    jsonb_typeof(new.record->'validation') is distinct from 'object' or
    jsonb_typeof(new.record->'staff') is distinct from 'array' or
    jsonb_typeof(new.record->'goods') is distinct from 'array' or
    jsonb_typeof(new.record->'alerts') is distinct from 'array' then raise exception 'Estructura de ficha inválida'; end if;
  if exists(select 1 from jsonb_object_keys(new.record) x where x not in ('identification','staff','goods','alerts','validation')) then raise exception 'Sección desconocida'; end if;
  foreach k in array array['identification','validation'] loop
    if exists(select 1 from jsonb_each(new.record->k) e where jsonb_typeof(e.value)<>'string') then raise exception 'Campos generales inválidos'; end if;
  end loop;
  foreach k in array array['staff','goods'] loop
    if jsonb_array_length(new.record->k)<1 or jsonb_array_length(new.record->k)>500 then raise exception 'Cantidad de procesos inválida'; end if;
    if (select count(*) from jsonb_array_elements(new.record->k))<>(select count(distinct x->>'id') from jsonb_array_elements(new.record->k) x) then raise exception 'Identificador de proceso duplicado o ausente'; end if;
    for p in select value from jsonb_array_elements(new.record->k) loop
      if jsonb_typeof(p) is distinct from 'object' or jsonb_typeof(p->'id') is distinct from 'string' or trim(p->>'id')='' or jsonb_typeof(p->'name') is distinct from 'string' or jsonb_typeof(p->'stages') is distinct from 'object' then raise exception 'Proceso inválido'; end if;
      for entry in select * from jsonb_each(p->'stages') loop
        if entry.key !~ '^(0|[1-9][0-9]?)$' then raise exception 'Etapa inválida'; end if;
        if entry.key::int >= (case when k='staff' then 13 else 14 end) then raise exception 'Etapa fuera de catálogo'; end if;
        s=entry.value;
        if jsonb_typeof(s) is distinct from 'object' or not(s ?& array['status','date','evidence','notes']) or
          exists(select 1 from jsonb_each(s) e where e.key in ('status','date','evidence','notes') and jsonb_typeof(e.value)<>'string') or
          s->>'status' not in ('','Pendiente','En curso','Completado','N/A') or
          (s->>'date'<>'' and s->>'date' !~ '^\d{4}-\d{2}-\d{2}$') then raise exception 'Dato de etapa inválido'; end if;
        if s->>'date'<>'' then perform (s->>'date')::date; end if;
        if exists(select 1 from regexp_split_to_table(s->>'evidence',E'\\n') line where trim(line)<>'' and trim(line)!~* '^https?://[^[:space:]]+$') then raise exception 'Enlace de evidencia inválido'; end if;
        if s ? 'attachments' then
          if jsonb_typeof(s->'attachments') is distinct from 'array' then raise exception 'Adjuntos inválidos'; end if;
          for a in select value from jsonb_array_elements(s->'attachments') loop
            if jsonb_typeof(a->'name') is distinct from 'string' or jsonb_typeof(a->'path') is distinct from 'string' or
              a->>'path' !~ '^10248/[0-9a-f-]{36}\.(pdf|docx|xlsx)$' or
              not exists(select 1 from storage.objects o where o.bucket_id='minam-procurement-evidence' and o.name=a->>'path') then raise exception 'Adjunto inválido o inexistente'; end if;
          end loop;
        end if;
        if s ? 'details' then
          if jsonb_typeof(s->'details') is distinct from 'array' then raise exception 'Detalle inválido'; end if;
          for a in select value from jsonb_array_elements(s->'details') loop
            if jsonb_typeof(a) is distinct from 'object' or exists(select 1 from jsonb_each(a) e where jsonb_typeof(e.value)<>'string') then raise exception 'Detalle inválido'; end if;
          end loop;
        end if;
      end loop;
    end loop;
  end loop;
  for a in select value from jsonb_array_elements(new.record->'alerts') loop
    if jsonb_typeof(a) is distinct from 'object' or not(a ?& array['description','responsible','status']) or exists(select 1 from jsonb_each(a) e where jsonb_typeof(e.value)<>'string') or a->>'status' not in ('','Pendiente','Con conocimiento','En curso','Implementado') then raise exception 'Alerta inválida'; end if;
  end loop;
  select record into previous from public.procurement_versions where project_id=new.project_id order by revision desc limit 1;
  if previous is not null and (previous-new.section) is distinct from (new.record-new.section) then raise exception 'Solo se puede actualizar la sección indicada'; end if;
  return new;
end $$;
revoke all on function minam_internal.procurement_validate_record() from public,anon,authenticated;
create trigger procurement_validate before insert on public.procurement_versions for each row execute function minam_internal.procurement_validate_record();
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('minam-procurement-evidence','minam-procurement-evidence',false,52428800,array['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet']);
create policy procurement_objects_read on storage.objects for select to authenticated
using(bucket_id='minam-procurement-evidence' and (storage.foldername(name))[1]='10248' and exists(select 1 from public.institutional_users u where u.user_id=(select auth.uid()) and u.active and u.role='admin'));
create policy procurement_objects_insert on storage.objects for insert to authenticated
with check(bucket_id='minam-procurement-evidence' and name ~ '^10248/[0-9a-f-]{36}\.(pdf|docx|xlsx)$' and exists(select 1 from public.institutional_users u where u.user_id=(select auth.uid()) and u.active and u.role='admin'));
commit;
