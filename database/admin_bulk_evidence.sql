begin;
-- Reserved bulk namespace: ordinary individual uploads keep existing permissions.
create policy admin_bulk_storage_insert on storage.objects as restrictive for insert to authenticated
with check (bucket_id <> 'minam-evidence' or split_part(name,'/',2) <> 'bulk' or exists (
 select 1 from public.institutional_users u where u.user_id=(select auth.uid()) and u.active and u.role='admin'
));
create policy admin_bulk_document_insert on public.project_documents as restrictive for insert to authenticated
with check (split_part(object_path,'/',2) <> 'bulk' or exists (
 select 1 from public.institutional_users u where u.user_id=(select auth.uid()) and u.active and u.role='admin'
));
create function public.admin_link_bulk_evidence(p_project_id text,p_expected_revision bigint,p_key text,p_document_id uuid,p_initial_record jsonb default null)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare
 r jsonb;
 v bigint;
 d public.project_documents%rowtype;
 a jsonb;
 idx integer;
 old jsonb;
begin
 if not exists(select 1 from public.institutional_users u where u.user_id=(select auth.uid()) and u.active and u.role='admin') then
   raise exception 'Carga masiva reservada a administradores' using errcode='42501';
 end if;
 if p_key is null or length(p_key)=0 or length(p_key)>1000 then raise exception 'Destino inválido'; end if;
 select * into d from public.project_documents where id=p_document_id and project_id=p_project_id and section='Nivel 2 | '||p_key;
 if not found or d.object_path is null or not exists(select 1 from storage.objects o where o.bucket_id='minam-evidence' and o.name=d.object_path) then
   raise exception 'Evidencia no registrada en el destino privado';
 end if;
 if exists(select 1 from public.project_documents n where n.replaces_id=d.id) then raise exception 'La evidencia tiene una versión posterior'; end if;
 select record,revision into r,v from public.execution_records where project_id=p_project_id for update;
 if not found then
  if p_expected_revision is not null or p_initial_record is null or p_initial_record->>'projectId' is distinct from p_project_id then raise exception 'Recargue la ficha'; end if;
  insert into public.execution_records(project_id,record) values(p_project_id,p_initial_record) returning record,revision into r,v;
 elsif v is distinct from p_expected_revision then raise exception 'La ficha cambió. Cierre y vuelva a abrir para reintentar'; end if;
 a=jsonb_build_object('name',coalesce(d.original_name,d.title),'data','storage:'||d.object_path);
 if p_key like 'II. Documentos base|%' then
   if split_part(p_key,'|',2) !~ '^[0-9]+$' then raise exception 'Destino inválido'; end if;
   idx=split_part(p_key,'|',2)::integer;
   if r->'baseDocuments'->idx is null then raise exception 'Destino inexistente'; end if;
   old=coalesce(r#>array['baseDocuments',idx::text,'attachment'],r#>array['documentAttachments',p_key]);
   if old is not null and old<>a then raise exception 'El destino ya tiene evidencia'; end if;
   if coalesce(r#>>array['baseDocuments',idx::text,'documentUrl'],'') ~* '^https?://' then raise exception 'El destino ya tiene un enlace'; end if;
   r=jsonb_set(r,array['baseDocuments',idx::text,'attachment'],a,true);
 else
   old=r#>array['documentAttachments',p_key];
   if old is not null and old<>a then raise exception 'El destino ya tiene evidencia'; end if;
   r=jsonb_set(r,'{documentAttachments}',coalesce(r->'documentAttachments','{}'::jsonb)||jsonb_build_object(p_key,a),true);
 end if;
 if coalesce(r#>>array['documentLinks',p_key],'')<>'' then raise exception 'El destino ya tiene un enlace'; end if;
 update public.execution_records set record=r where project_id=p_project_id returning record,revision into r,v;
 return jsonb_build_object('record',r,'revision',v);
end;
$$;
revoke all on function public.admin_link_bulk_evidence(text,bigint,text,uuid,jsonb) from public,anon,authenticated;
grant execute on function public.admin_link_bulk_evidence(text,bigint,text,uuid,jsonb) to authenticated;
commit;
