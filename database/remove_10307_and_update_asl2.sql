-- Retirar proyecto 10307 y actualizar clasificación oficial de ASL2 (10248)
begin;

delete from public.project_publications where project_id = '10307';
delete from public.projects where id = '10307';

update public.projects
set technical_data = jsonb_set(
      jsonb_set(technical_data, '{type}', '"Programa de Impacto"'::jsonb, true),
      '{status}', '"Ejecución"'::jsonb, true
    )
where id = '10248';

commit;
