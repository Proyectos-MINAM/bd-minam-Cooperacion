begin;
-- Reject arbitrary object paths and inconsistent file metadata for future uploads.
-- Existing records and original objects are not rewritten.
create or replace function minam_internal.validate_document() returns trigger language plpgsql security definer set search_path='' as $$
declare object_metadata jsonb; ext text;
begin
 if auth.uid() is null or NEW.created_by is distinct from auth.uid() then raise exception 'Autor de documento inválido'; end if;
 if NEW.original_name is null or length(trim(NEW.original_name))=0 or NEW.mime_type not in ('application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') or NEW.size_bytes is null or NEW.size_bytes not between 1 and 52428800 then raise exception 'Metadatos de archivo inválidos'; end if;
 if NEW.section is null or length(trim(NEW.section))=0 or length(NEW.section)>1000 then raise exception 'Destino de documento inválido'; end if;
 if NEW.section like 'Nivel 3 |%' then raise exception 'Utilice el registro privado de contrataciones'; end if;
 ext=case NEW.mime_type when 'application/pdf' then 'pdf' when 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' then 'docx' else 'xlsx' end;
 if lower(right(NEW.original_name,length(ext)+1))<>'.'||ext or split_part(NEW.object_path,'/',1)<>NEW.project_id or substring(NEW.object_path from length(NEW.project_id)+2) !~ ('^(bulk/)?[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.'||ext||'$') then raise exception 'Ruta o extensión inválida'; end if;
 select o.metadata into object_metadata from storage.objects o where o.bucket_id='minam-evidence' and o.name=NEW.object_path and o.owner_id=auth.uid()::text for key share;
 if not found then raise exception 'Archivo inexistente o no pertenece al usuario'; end if;
 if object_metadata->>'size' is not null and (object_metadata->>'size')::bigint<>NEW.size_bytes then raise exception 'Tamaño inconsistente'; end if;
 if object_metadata->>'mimetype' is not null and object_metadata->>'mimetype'<>NEW.mime_type then raise exception 'Tipo MIME inconsistente'; end if;
 if NEW.replaces_id is not null and not exists(select 1 from public.project_documents d where d.id=NEW.replaces_id and d.project_id=NEW.project_id and d.section is not distinct from NEW.section) then raise exception 'Versión anterior inválida'; end if;
 NEW.created_at=now();return NEW;
end $$;
revoke all on function minam_internal.validate_document() from public,anon,authenticated;
-- Both restricted levels must stay out of the public catalogue, including future types.
create or replace function minam_internal.sync_document_catalog() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if NEW.section is null or NEW.section like 'Nivel 2 |%' or NEW.section like 'Nivel 3 |%' then
  delete from public.document_publications where id=NEW.id; return NEW;
 end if;
 insert into public.document_publications(id,project_id,title,original_name,section,size_bytes,mime_type,created_at,replaces_id,is_current,object_path)
 values(NEW.id,NEW.project_id,NEW.title,NEW.original_name,NEW.section,NEW.size_bytes,NEW.mime_type,NEW.created_at,NEW.replaces_id,true,NEW.object_path)
 on conflict(id) do update set title=excluded.title,original_name=excluded.original_name,section=excluded.section,size_bytes=excluded.size_bytes,mime_type=excluded.mime_type,object_path=excluded.object_path;
 if NEW.replaces_id is not null then update public.document_publications set is_current=false where id=NEW.replaces_id; end if;
 return NEW;
end $$;
revoke all on function minam_internal.sync_document_catalog() from public,anon,authenticated;
delete from public.document_publications where section like 'Nivel 3 |%';
-- Do not grant DELETE to the client: a concurrent registration could race with
-- a Storage API deletion. An administrator reconciles unregistered uploads.
create function minam_internal.validate_execution_document_scope() returns trigger language plpgsql security invoker set search_path='' as $$
declare previous jsonb:='{}'::jsonb; reference text;
begin
 if auth.uid() is null then return new; end if;
 if tg_op='UPDATE' then previous=old.record; end if;
 for reference in select x#>>'{}' from jsonb_path_query(new.record,'$.**.data ? (@.type() == "string")') x
  except select x#>>'{}' from jsonb_path_query(previous,'$.**.data ? (@.type() == "string")') x
 loop
  if reference like 'storage:%' and not exists(select 1 from public.project_documents d where d.project_id=new.project_id and d.object_path=substring(reference from 9) and d.section not like 'Nivel 3 |%') then raise exception 'La evidencia no pertenece al expediente'; end if;
  if reference like 'storage3:%' or reference like 'pending:%' then raise exception 'La evidencia no corresponde al nivel de seguimiento'; end if;
 end loop;
 return new;
end $$;
revoke all on function minam_internal.validate_execution_document_scope() from public,anon,authenticated;
create trigger validate_execution_document_scope before insert or update on public.execution_records for each row execute function minam_internal.validate_execution_document_scope();
commit;
