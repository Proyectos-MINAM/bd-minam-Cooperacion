create or replace function minam_internal.sync_publication() returns trigger language plpgsql security definer set search_path='' as $$
declare snapshot jsonb;
begin
 if not NEW.published then delete from public.project_publications where project_id=NEW.id; return NEW; end if;
 select coalesce(jsonb_object_agg(key,value),'{}'::jsonb) into snapshot from jsonb_each(NEW.technical_data)
 where key in ('id','name','nameEn','acronym','year','type','status','start','end','approvalDate','fund','gefPhase','focal','treaty','objective','expectedOutcome','description','components','scope','region','province','district','country','participatingCountries','transboundaryRegion','coords','entity','agency','amount','amountUSD','finance','officialData','impact');
 snapshot := snapshot || jsonb_build_object('approved',true,'docs','[]'::jsonb,'governance',jsonb_build_object(
 'minamDirection',coalesce(NEW.technical_data#>>'{governance,minamDirection}','Pendiente'),
 'executingEntity',coalesce(NEW.technical_data#>>'{governance,executingEntity}','Pendiente'),
 'executionSupportEntity',coalesce(NEW.technical_data#>>'{governance,executionSupportEntity}','Pendiente'),
 'leadingEntity',NEW.technical_data#>>'{governance,leadingEntity}',
 'beneficiaryRep',NEW.technical_data#>>'{governance,beneficiaryRep}',
 'nationalDirector',jsonb_build_object('name','Pendiente','role','Pendiente','email','Pendiente'),
 'executingEntityContact',jsonb_build_object('name','Pendiente','contactPerson','Pendiente'),
 'implementingAgencyContact',jsonb_build_object('name',NEW.technical_data->>'agency','contactPerson','Pendiente','email','Pendiente','role','Pendiente'),
 'implementingAgencyContacts',coalesce((select jsonb_agg(jsonb_build_object('name',c->>'name') order by ord) from jsonb_array_elements(coalesce(NEW.technical_data#>'{governance,implementingAgencyContacts}','[]'::jsonb)) with ordinality as a(c,ord)),'[]'::jsonb),
 'projectTeam','[]'::jsonb));
 insert into public.project_publications(project_id,public_data) values(NEW.id,snapshot) on conflict(project_id) do update set public_data=excluded.public_data,published_at=now();
 return NEW;
end $$;
update public.projects set technical_data=technical_data where id='10248';
