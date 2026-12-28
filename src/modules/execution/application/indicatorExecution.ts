import type {Amount, Quarter} from "./financialExecution";

export interface IndicatorYear {year:number; quarters:Quarter[]}
export interface IndicatorRow {
 id:string; code:string; label:string; target:Amount; parentId?:string;
 quantities:Record<string,Amount>;
}
export interface IndicatorExecution {years:IndicatorYear[]; rows:IndicatorRow[]}
export const periodKey=(year:number,q:Quarter)=>year+"-T"+q;
export const indicatorTitle="Ejecución acumulada respecto a indicadores FMAM y metas";
export function defaultIndicatorExecution(projectId:string):IndicatorExecution{
 const row=(code:string,label:string,target:number,parentId?:string):IndicatorRow=>({id:"fmam-"+code,code,label,target,quantities:{},...(parentId?{parentId}:{})});
 return {years:[],rows:projectId==="10248"?[
  row("1","Áreas terrestres protegidas creadas o bajo manejo mejorado para conservación y uso sustentable (hectáreas)",7909260),
  row("3","Área de tierra restaurada (hectáreas)",7900),
  row("4","Área de paisajes bajo prácticas mejoradas (excluidas áreas protegidas) (hectáreas)",15000),
  row("6","Emisiones de gases de efecto invernadero mitigadas (toneladas métricas de CO2e)",10.6),
  row("11","Número de beneficiarios directos desglosados por género como cobeneficio de la inversión del GEF",11000),
  row("11.1","Hombres",5720,"fmam-11"),
  row("11.2","Mujeres",5280,"fmam-11"),
 ]:[]};
}
export const childRows=(matrix:IndicatorExecution,row:IndicatorRow)=>matrix.rows.filter(r=>r.parentId===row.id);
export function orderedIndicators(matrix:IndicatorExecution){
 return matrix.rows.filter(r=>!r.parentId).flatMap(r=>[r,...childRows(matrix,r)]);
}
export function indicatorAmount(matrix:IndicatorExecution,row:IndicatorRow,key?:string):Amount{
 const children=childRows(matrix,row);
 const individual=(r:IndicatorRow)=>key===undefined?r.target:r.quantities[key]??null;
 if(!children.length)return individual(row);
 const values=children.map(individual);
 return values.every(v=>v!==null)?Number(values.reduce<number>((sum,v)=>sum+(v??0),0).toPrecision(15)):null;
}
export function indicatorPercent(matrix:IndicatorExecution,row:IndicatorRow,key:string):Amount{
 const quantity=indicatorAmount(matrix,row,key),target=indicatorAmount(matrix,row);
 return quantity===null||target===null||target===0?null:quantity/target*100;
}
export const indicatorNumber=(v:Amount)=>v===null?"":v.toLocaleString("en-US",{maximumFractionDigits:10});
export const indicatorPercentage=(v:Amount)=>v===null?"":v.toLocaleString("en-US",{maximumFractionDigits:2})+" %";
export function addIndicatorYear(matrix:IndicatorExecution,year:number):IndicatorExecution{
 if(!Number.isInteger(year)||year<1900||year>2200||matrix.years.some(y=>y.year===year))return matrix;
 return {...matrix,years:[...matrix.years,{year,quarters:[1] as Quarter[]}].sort((a,b)=>a.year-b.year)};
}
export function addIndicatorQuarter(matrix:IndicatorExecution,year:number):IndicatorExecution{
 return {...matrix,years:matrix.years.map(y=>y.year!==year||y.quarters.length>=4?y:{...y,quarters:[...y.quarters,(y.quarters.length+1) as Quarter]})};
}
export function validateIndicatorExecution(matrix:IndicatorExecution):string|null{
 const years=new Set<number>(),keys=new Set<string>();
 for(const y of matrix.years){
  if(!Number.isInteger(y.year)||y.year<1900||y.year>2200||years.has(y.year))return "Año de indicadores inválido o duplicado.";
  years.add(y.year);
  if(!y.quarters.length||y.quarters.length>4||y.quarters.some((q,i)=>q!==i+1))return "Los trimestres de indicadores deben ser correlativos.";
  y.quarters.forEach(q=>keys.add(periodKey(y.year,q)));
 }
 const ids=new Set<string>(),codes=new Set<string>();
 for(const r of matrix.rows){
  const code=r.code.trim();
  if(!code||!r.label.trim()||ids.has(r.id)||codes.has(code))return "Complete el código y nombre de cada indicador, sin duplicados.";
  ids.add(r.id);codes.add(code);
  if(r.parentId){const p=matrix.rows.find(x=>x.id===r.parentId);if(!p||p.parentId||p.id===r.id||!code.startsWith(p.code.trim()+"."))return "El código del subindicador debe comenzar con el código del indicador principal seguido de un punto.";}
  if([r.target,...Object.values(r.quantities)].some(v=>v!==null&&(!Number.isFinite(v)||v<0)))return "Las cantidades y metas de indicadores deben ser números no negativos.";
  if(Object.keys(r.quantities).some(k=>!keys.has(k)))return "Hay cantidades asociadas a períodos de indicadores inexistentes.";
 }
 return null;
}
