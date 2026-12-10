begin;
alter table public.project_documents add column original_name text, add column mime_type text, add column size_bytes bigint check(size_bytes between 1 and 52428800), add column replaces_id uuid references public.project_documents(id) on delete restrict;
create unique index project_documents_single_successor on public.project_documents(replaces_id) where replaces_id is not null;
create index project_documents_project_idx on public.project_documents(project_id);
alter table public.project_documents alter column created_by set default auth.uid();
revoke update on public.project_documents from authenticated;
create function minam_internal.validate_document() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or NEW.created_by is distinct from auth.uid() then raise exception 'Invalid document author'; end if;
 if NEW.original_name is null or NEW.mime_type not in ('application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') or NEW.size_bytes is null then raise exception 'Invalid file metadata'; end if;
 if not exists (select 1 from storage.objects o where o.bucket_id='minam-evidence' and o.name=NEW.object_path and o.owner_id=auth.uid()::text) then raise exception 'File not found or not owned by uploader'; end if;
 if NEW.replaces_id is not null and not exists(select 1 from public.project_documents d where d.id=NEW.replaces_id and d.project_id=NEW.project_id and d.section is not distinct from NEW.section) then raise exception 'Invalid previous version'; end if;
 NEW.created_at=now();
 return NEW;
end $$;
revoke all on function minam_internal.validate_document() from public,anon,authenticated;
create trigger validate_document before insert on public.project_documents for each row execute function minam_internal.validate_document();
update storage.buckets set file_size_limit=52428800,allowed_mime_types=array['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'] where id='minam-evidence';
commit;
