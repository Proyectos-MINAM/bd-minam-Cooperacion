import type {Project} from "../projects/domain/Project";
import {effectiveTotalBudget,financialTotals,annualExecuted,percentage,type FinancialYear,type Amount} from "../execution/application/financialExecution.ts";

export interface ReportingDetails {
  short_name?:string; minam_only?:boolean|null; source_1?:string; source_2?:string; source_3?:string;
  field_executor?:string; entity_budget?:number|null; operation_end?:string;
  extension_1?:string; extension_2?:string; extension_3?:string; extension_4?:string;
}
export type ReportValue=string|number|null;
export type ReportColumn={key:string;label:string;kind:"text"|"money"|"percent"|"date"};
export const columns:ReportColumn[]=[
  {key:"code",label:"Código del proyecto",kind:"text"},
  {key:"shortName",label:"Nombre corto del proyecto",kind:"text"},
  {key:"minamOnly",label:"¿Cuenta con ppto. asignado solo al MINAM?",kind:"text"},
  {key:"entity",label:"Entidad líder",kind:"text"},
  {key:"direction",label:"Dirección General a cargo",kind:"text"},
  ...[1,2,3].map(n=>({key:"agency"+n,label:"Agencia implementadora "+n,kind:"text" as const})),
  ...[1,2,3].map(n=>({key:"source"+n,label:"Fuente cooperante "+n,kind:"text" as const})),
  {key:"executor",label:"Ejecutor en campo",kind:"text"},
  {key:"projectBudget",label:"Presupuesto total para el proyecto",kind:"money"},
  {key:"fee",label:"Fee para la agencia implementadora",kind:"money"},
  {key:"entityBudget",label:"Presupuesto total para la entidad",kind:"money"},
  {key:"annualBudget",label:"Presupuesto anual",kind:"money"},
  ...[1,2,3,4].map(n=>({key:"quarter"+n,label:"Ejecución "+["","1er","2do","3er","4to"][n]+" trim.",kind:"money" as const})),
  {key:"accumulated",label:"Ejecución acumulada",kind:"money"},
  {key:"start",label:"Fecha de inicio",kind:"date"},
  {key:"end",label:"Fecha final de operación",kind:"date"},
  ...[1,2,3,4].map(n=>({key:"extension"+n,label:"Fecha de extensión "+n,kind:"date" as const})),
  {key:"accumulatedPercent",label:"% de ejecución acumulada",kind:"percent"},
  {key:"annualPercent",label:"% de ejecución anual",kind:"percent"}
];
export const clean=(v:unknown):string|null=>typeof v==="string"&&v.trim()&&!/^(pendiente|n\/a|por confirmar|—)$/i.test(v.trim())?v.trim():null;
const amount=(v:unknown):Amount=>typeof v==="number"&&Number.isFinite(v)&&v>=0?v:null;
export type ReportRow={id:string;values:Record<string,ReportValue>;year:number|null;accumulatedThrough:string;annualExecuted:Amount};
export function buildReportRow(p:Project,year:FinancialYear|undefined,d:ReportingDetails={},accumulatedBasis:"entity"|"project"|"none"="project"):ReportRow{
  const f=p.finance,g=p.governance;
  const total=year?financialTotals(year):null;
  const annualBudget=year?effectiveTotalBudget(year):null;
  const executed=year&&total?annualExecuted(total,year.quarters):null;
  const accumulated=total?.accumulated??null;
  const fee=amount(f?.feeUSD)??(f?.feeBreakdownUSD?.length&&f.feeBreakdownUSD.every(v=>amount(v)!==null)?f.feeBreakdownUSD.reduce((a,b)=>a+b,0):null);
  const agencies=(g?.implementingAgencyContacts||[]).map(a=>clean(a.name)).filter(Boolean);
  const entityBudget=amount(d.entity_budget),projectBudget=amount(f?.totalProjectUSD);
  const values:Record<string,ReportValue>={
    code:p.id,shortName:clean(d.short_name)??clean(p.acronym),minamOnly:d.minam_only===true?"Sí":d.minam_only===false?"No":null,
    entity:clean(g?.leadingEntity)??clean(p.entity),direction:clean(g?.minamDirection),
    agency1:agencies[0]??clean(g?.implementingAgencyContact?.name)??clean(p.agency),agency2:agencies[1]??null,agency3:agencies[2]??null,
    source1:clean(d.source_1)??(p.fund==="GEF"?"Fondo para el Medio Ambiente Mundial (GEF)":null),source2:clean(d.source_2),source3:clean(d.source_3),
    executor:clean(d.field_executor),projectBudget,fee,entityBudget,annualBudget,accumulated,start:clean(p.start),end:clean(d.operation_end),
    extension1:clean(d.extension_1),extension2:clean(d.extension_2),extension3:clean(d.extension_3),extension4:clean(d.extension_4),
    accumulatedPercent:percentage(accumulated,accumulatedBasis==="entity"?entityBudget:accumulatedBasis==="project"?projectBudget:null),
    annualPercent:percentage(executed,annualBudget),
  };
  for(const q of [1,2,3,4] as const)values["quarter"+q]=total?.quarters[q]?.executed??null;
  return {id:p.id,values,year:year?.year??null,accumulatedThrough:year?.accumulatedThrough??"",annualExecuted:executed};
}
export function reportValue(value:ReportValue|undefined,kind:ReportColumn["kind"]):string{
  if(value===null||value===undefined)return "";
  if(typeof value==="number")return kind==="money"?value.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2}):kind==="percent"?value.toLocaleString("es-PE",{maximumFractionDigits:2})+" %":String(value);
  return value;
}
export function exportCsv(rows:ReportRow[]):string{
  const quote=(v:ReportValue|undefined)=>{let s=v==null?"":String(v);if(typeof v==="string"&&/^[\s]*[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};
  return "\uFEFF"+[columns.map(c=>quote(c.label)).join(";"),...rows.map(r=>columns.map(c=>quote(c.kind==="percent"&&typeof r.values[c.key]==="number"?Math.round(Number(r.values[c.key])*100)/100:r.values[c.key])).join(";"))].join("\r\n");
}
