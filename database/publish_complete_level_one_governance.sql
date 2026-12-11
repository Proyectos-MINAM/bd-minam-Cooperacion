begin;
create or replace function minam_internal.sync_publication() returns trigger language plpgsql security definer set search_path='' as $$
declare snapshot jsonb;
begin
 if not NEW.published then delete from public.project_publications where project_id=NEW.id; return NEW; end if;
 select coalesce(jsonb_object_agg(key,value),'{}'::jsonb) into snapshot from jsonb_each(NEW.technical_data)
 where key in ('id','name','nameEn','acronym','year','type','status','start','end','approvalDate','fund','gefPhase','focal','treaty','objective','expectedOutcome','description','components','scope','region','province','district','country','participatingCountries','transboundaryRegion','coords','entity','agency','amount','amountUSD','finance','officialData','impact','governance');
 snapshot := snapshot || jsonb_build_object('approved',true,'docs','[]'::jsonb);
 insert into public.project_publications(project_id,public_data) values(NEW.id,snapshot) on conflict(project_id) do update set public_data=excluded.public_data,published_at=now();
 return NEW;
end $$;
revoke all on function minam_internal.sync_publication() from public,anon,authenticated;
update public.projects set technical_data=technical_data where published;
commit;
