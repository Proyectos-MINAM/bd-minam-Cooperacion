begin;
create table public.document_publications (
 id uuid primary key references public.project_documents(id) on delete cascade,
 project_id text not null references public.projects(id) on delete restrict,
 title text not null,
 original_name text,
 section text not null,
 size_bytes bigint,
 mime_type text,
 created_at timestamptz not null,
 replaces_id uuid references public.project_documents(id) on delete restrict,
 object_path text,
 is_current boolean not null default true,
 check(section not like 'Nivel 2 |%'),
 check(object_path is null or split_part(object_path,'/',1)=project_id)
);
alter table public.document_publications enable row level security;
revoke all on public.document_publications from public,anon,authenticated;
grant select on public.document_publications to anon,authenticated;
create policy read_published_document_catalog on public.document_publications for select to anon,authenticated using (is_current and exists(select 1 from public.project_publications p where p.project_id=document_publications.project_id));
create function minam_internal.sync_document_catalog() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if NEW.section is null or NEW.section like 'Nivel 2 |%' then
  delete from public.document_publications where id=NEW.id;
  return NEW;
 end if;
 insert into public.document_publications(id,project_id,title,original_name,section,size_bytes,mime_type,created_at,replaces_id,is_current)
 values(NEW.id,NEW.project_id,NEW.title,NEW.original_name,NEW.section,NEW.size_bytes,NEW.mime_type,NEW.created_at,NEW.replaces_id,true)
 on conflict(id) do update set title=excluded.title,original_name=excluded.original_name,section=excluded.section,size_bytes=excluded.size_bytes,mime_type=excluded.mime_type;
 if NEW.replaces_id is not null then update public.document_publications set is_current=false where id=NEW.replaces_id; end if;
 return NEW;
end $$;
revoke all on function minam_internal.sync_document_catalog() from public,anon,authenticated;
create trigger sync_document_catalog after insert or update on public.project_documents for each row execute function minam_internal.sync_document_catalog();
insert into public.document_publications(id,project_id,title,original_name,section,size_bytes,mime_type,created_at,replaces_id,is_current)
select d.id,d.project_id,d.title,d.original_name,d.section,d.size_bytes,d.mime_type,d.created_at,d.replaces_id,not exists(select 1 from public.project_documents n where n.replaces_id=d.id) from public.project_documents d where d.section is not null and d.section not like 'Nivel 2 |%';
update public.document_publications p set object_path=d.object_path from public.project_documents d where p.id=d.id and d.project_id='10248' and d.id in ('1bec5353-a188-4c44-afa5-5eb1dffe7f8e','e441ea76-fd6c-49ed-92c1-206fcb08b24d','58a29583-6ab8-4fab-9be4-7a5cce9994f2');
create policy read_published_document_objects on storage.objects for select to anon,authenticated using(bucket_id='minam-evidence' and exists(select 1 from public.document_publications d where d.object_path=storage.objects.name and d.is_current));
commit;
