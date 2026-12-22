-- Standalone disposable PostgreSQL test, never run against production.
create role anon;
create role authenticated;
create schema auth;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('email',current_setting('request.jwt.claim.email',true))$$;
grant usage on schema auth to anon,authenticated;
create schema storage;
create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
create table storage.objects(id uuid default gen_random_uuid(),bucket_id text,name text,owner_id text,metadata jsonb);
create function storage.foldername(text) returns text[] language sql as $$select string_to_array($1,'/')$$;
grant usage on schema storage to anon,authenticated;
grant select,insert on storage.objects to authenticated;
grant select on storage.objects to anon;
alter table storage.objects enable row level security;
\ir ../database/initial_schema.sql
\ir ../database/document_storage_versions.sql
\ir ../database/cooperation_reporting.sql
\ir ../database/public_document_catalog_scoped_downloads.sql
\ir ../database/publish_all_level_one_document_originals.sql
\ir ../database/admin_bulk_evidence.sql
\ir ../database/phase2_audit_and_permissions.sql
\ir ../database/phase3_document_integrity.sql
insert into auth.users values ('00000000-0000-0000-0000-000000000001'),('00000000-0000-0000-0000-000000000002');
insert into institutional_users(user_id,role) values ('00000000-0000-0000-0000-000000000001','editor'),('00000000-0000-0000-0000-000000000002','reader');
insert into cooperation_reporting_access values ('00000000-0000-0000-0000-000000000001');
insert into projects(id,name,technical_data) values ('test','Test','{"id":"test","name":"Test"}'),('other','Other','{"id":"other","name":"Other"}');
insert into project_publications(project_id,public_data) values ('test','{"id":"test"}');
insert into storage.objects(bucket_id,name,owner_id,metadata) values ('minam-evidence','test/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa.pdf','00000000-0000-0000-0000-000000000001','{"size":100,"mimetype":"application/pdf"}'),('minam-evidence','test/bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb.pdf','00000000-0000-0000-0000-000000000001','{"size":100,"mimetype":"application/pdf"}');
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false),set_config('request.jwt.claim.email','editor@example.test',false);
insert into execution_records(project_id,record) values ('test','{"projectId":"test","validation":{"auditTrail":[{"user":"forged","section":"II","action":"Guardar"}]}}');
insert into cooperation_reporting_details(project_id,details) values ('test','{}');
insert into project_documents(project_id,title,section,object_path,original_name,mime_type,size_bytes) values ('test','PDF','Nivel 2 | Evidencia','test/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa.pdf','a.pdf','application/pdf',100);
do $$begin
 if (select record#>>'{validation,auditTrail,0,user}' from execution_records where project_id='test')<>'editor@example.test' then raise exception 'identity not verified'; end if;
 if not exists(select id from change_audit where entity='cooperation_reporting_details') then raise exception 'report audit missing'; end if;
 begin perform before_data from change_audit; raise exception 'raw audit leaked'; exception when insufficient_privilege then null; end;
 begin update execution_records set record='{"projectId":"test","validation":{"auditTrail":[]}}' where project_id='test'; raise exception 'history accepted'; exception when raise_exception then if sqlerrm='history accepted' then raise; end if; end;
 begin update execution_records set revision=42 where project_id='test'; raise exception 'revision mutable'; exception when insufficient_privilege then null; end;
 begin update execution_records set record=jsonb_set(record,'{evidence}','{"data":"storage:other/file.pdf"}') where project_id='test'; raise exception 'cross project accepted'; exception when raise_exception then if sqlerrm='cross project accepted' then raise; end if; end;
 begin insert into project_documents(project_id,title,section,object_path,original_name,mime_type,size_bytes) values ('test','PDF','Test','test/bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb.pdf','a.pdf','application/pdf',101); raise exception 'wrong size accepted'; exception when raise_exception then if sqlerrm='wrong size accepted' then raise; end if; end;
end$$;
update execution_records set record=jsonb_set(record,'{evidence}','{"data":"storage:test/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa.pdf"}') where project_id='test';
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',false);
do $$begin
 if exists(select project_id from cooperation_reporting_details) or exists(select id from change_audit where entity='cooperation_reporting_details') then raise exception 'report permission leaked'; end if;
 update execution_records set record='{}' where project_id='test'; if found then raise exception 'reader can edit'; end if;
end$$;
reset role;
set role anon;
do $$begin
 if exists(select id from document_publications) then raise exception 'private evidence published'; end if;
 begin perform record from execution_records; raise exception 'private record leaked'; exception when insufficient_privilege then null; end;
end$$;
reset role;
select 'PHASE 2/3 SQL PASS' as result;
