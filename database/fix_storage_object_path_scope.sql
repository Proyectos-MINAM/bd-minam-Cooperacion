alter policy institutional_evidence_insert on storage.objects with check (
 bucket_id='minam-evidence'
 and exists(select 1 from public.institutional_users u where u.user_id=(select auth.uid()) and u.active and u.role in ('editor','admin'))
 and exists(select 1 from public.projects p where p.id=(storage.foldername(storage.objects.name))[1])
);
