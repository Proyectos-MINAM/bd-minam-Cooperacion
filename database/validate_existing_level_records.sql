begin;
create function minam_internal.validate_project_shape() returns trigger language plpgsql security invoker set search_path='' as $$
declare k text;
begin
  foreach k in array array['id','name','acronym','type','status','scope','region','country','entity','agency','amount','start','end','focal'] loop
    if jsonb_typeof(new.technical_data->k) is distinct from 'string' then raise exception 'Campo de ficha técnica inválido: %',k; end if;
  end loop;
  if jsonb_typeof(new.technical_data->'docs') is distinct from 'array' or jsonb_typeof(new.technical_data->'coords') is distinct from 'array' or jsonb_typeof(new.technical_data->'year') is distinct from 'number' or jsonb_typeof(new.technical_data->'approved') is distinct from 'boolean' then raise exception 'Estructura de ficha técnica inválida'; end if;
  if jsonb_array_length(new.technical_data->'coords')<>2 or exists(select 1 from jsonb_array_elements(new.technical_data->'coords') v where jsonb_typeof(v)<>'number') then raise exception 'Coordenadas inválidas'; end if;
  foreach k in array array['finance','governance','officialData','impact'] loop
    if new.technical_data ? k and jsonb_typeof(new.technical_data->k) is distinct from 'object' then raise exception 'Campo de ficha técnica inválido: %',k; end if;
  end loop;
  if new.technical_data ? 'components' and jsonb_typeof(new.technical_data->'components') is distinct from 'array' then raise exception 'Componentes inválidos'; end if;
  return new;
end $$;
revoke all on function minam_internal.validate_project_shape() from public,anon,authenticated;
create trigger validate_project_shape before insert or update of technical_data on public.projects for each row execute function minam_internal.validate_project_shape();

create function minam_internal.validate_execution_shape() returns trigger language plpgsql security invoker set search_path='' as $$
declare k text; old_audit jsonb; new_audit jsonb; i integer;
begin
  foreach k in array array['coreIndicators','baseDocuments','planningInstruments','changeControls','ugpStaff','goodsAndServices','inceptionWorkshop','communications','alerts'] loop
    if jsonb_typeof(new.record->k) is distinct from 'array' then raise exception 'Campo de seguimiento inválido: %',k; end if;
    if exists(select 1 from jsonb_array_elements(new.record->k) e where jsonb_typeof(e)<>'object') then raise exception 'Fila de seguimiento inválida: %',k; end if;
  end loop;
  foreach k in array array['governance','monitoring','riskManagement','knowledgeManagement','closure','validation'] loop
    if jsonb_typeof(new.record->k) is distinct from 'object' then raise exception 'Campo de seguimiento inválido: %',k; end if;
  end loop;
  new_audit=new.record#>'{validation,auditTrail}';
  if jsonb_typeof(new_audit) is distinct from 'array' then raise exception 'Historial de seguimiento inválido'; end if;
  if tg_op='UPDATE' then
    old_audit=old.record#>'{validation,auditTrail}';
    if jsonb_typeof(old_audit)='array' then
      if jsonb_array_length(new_audit)<jsonb_array_length(old_audit) then raise exception 'No se puede eliminar el historial de seguimiento'; end if;
      for i in 0..jsonb_array_length(old_audit)-1 loop
        if old_audit->i is distinct from new_audit->i then raise exception 'No se puede alterar el historial de seguimiento'; end if;
      end loop;
    end if;
  end if;
  return new;
end $$;
revoke all on function minam_internal.validate_execution_shape() from public,anon,authenticated;
create trigger validate_execution_shape before insert or update of record on public.execution_records for each row execute function minam_internal.validate_execution_shape();
commit;
