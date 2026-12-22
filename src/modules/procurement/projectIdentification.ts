import type {Project} from "../projects/domain/Project";

export type IdentificationDates = {actualExecutionStart?:string;operationalCompletionPlanned?:string;closurePlanned?:string};
const known=(s?:string|null)=>typeof s==="string"&&!/^(pendiente|—|-|sin información)$/i.test(s.trim())?s.trim():"";
const date=(s?:string)=>/^\d{4}-\d{2}-\d{2}$/.test(known(s))?known(s):"";
const usd=(n?:number)=>typeof n==="number"&&Number.isFinite(n)?"US$ "+n.toLocaleString("en-US",{maximumFractionDigits:2}):"";

// Identification is read from its authoritative sources, not duplicated in
// procurement versions. Unknown and procurement-specific fields stay editable.
export function projectIdentification(project:Project, dates?:IdentificationDates|null):Record<string,string>{
  const g=project.governance;
  const director=typeof g?.nationalDirector==="string"?known(g.nationalDirector):known(g?.nationalDirector?.name);
  const direction=known(g?.minamDirection);
  const sector=known(g?.leadingSector)||known(g?.leadingEntity)||known(project.entity);
  const total=usd(project.finance?.totalProjectUSD);
  const donation=usd(project.finance?.donationUSD??project.amountUSD);
  const budget=[total&&"Presupuesto total: "+total,donation&&"Aporte GEF: "+donation].filter(Boolean).join("\n");
  return {
    "Nombre del proyecto":known(project.name),
    "Código GEF / ID del proyecto":known(project.id),
    "Agencia implementadora GEF":known(project.agency),
    "Entidad ejecutora":known(g?.executingEntity)||known(g?.executingEntityContact?.name),
    "Entidad de apoyo a MINAM (de corresponder)":known(g?.executionSupportEntity),
    "Unidad Orgánica Encargada (UOE)":direction,
    "Director Nacional del Proyecto (DNP)":director,
    // An implementing-agency contact is not necessarily the national GEF PFO.
    "Punto Focal Operativo GEF":"",
    "Fecha de inicio de ejecución":date(dates?.actualExecutionStart)||date(project.start),
    "Fecha prevista de finalización operativa":date(dates?.operationalCompletionPlanned)||date(project.end),
    "Fecha prevista de cierre formal":date(dates?.closurePlanned),
    "Presupuesto total / aporte GEF":budget,
    "Sector / dirección responsable":[sector,direction].filter(Boolean).join(" / "),
    "Objetivo general":known(project.objective),
    "Objetivos específicos / componentes":(project.components||[]).filter(c=>known(c.title)).map(c=>c.number+". "+known(c.title)).join("\n"),
    "Ubicación / ámbito geográfico":[known(project.region),known(project.scope)].filter(Boolean).join(" — "),
    "Estado general del proyecto":project.status==="Diseño"?"Preparación":known(project.status),
    "Fecha de actualización de la ficha":"",
  };
}

// An existing manual value is retained; historical views never inherit today's
// project details. Empty placeholders are not treated as manual overrides.
export function identificationValue(key:string, stored:Record<string,string>, source:Record<string,string>, historical=false){
  return historical?(stored[key]||""):(known(stored[key])||source[key]||"");
}
