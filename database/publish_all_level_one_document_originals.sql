begin;
create or replace function minam_internal.sync_document_catalog() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if NEW.section is null or NEW.section like 'Nivel 2 |%' then
  delete from public.document_publications where id=NEW.id;
  return NEW;
 end if;
 insert into public.document_publications(id,project_id,title,original_name,section,size_bytes,mime_type,created_at,replaces_id,is_current,object_path)
 values(NEW.id,NEW.project_id,NEW.title,NEW.original_name,NEW.section,NEW.size_bytes,NEW.mime_type,NEW.created_at,NEW.replaces_id,true,NEW.object_path)
 on conflict(id) do update set title=excluded.title,original_name=excluded.original_name,section=excluded.section,size_bytes=excluded.size_bytes,mime_type=excluded.mime_type,object_path=excluded.object_path;
 if NEW.replaces_id is not null then update public.document_publications set is_current=false where id=NEW.replaces_id; end if;
 return NEW;
end $$;
revoke all on function minam_internal.sync_document_catalog() from public,anon,authenticated;
update public.document_publications p set object_path=d.object_path from public.project_documents d where p.id=d.id and p.is_current and d.section is not null and d.section not like 'Nivel 2 |%';
commit;
