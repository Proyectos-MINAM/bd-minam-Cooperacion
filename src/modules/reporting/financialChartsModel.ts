import {financialTotals, effectiveTotalBudget, sumAmounts, type Amount, type FinancialYear} from "../execution/application/financialExecution.ts";

export const periods = [1,2,3,4] as const;
export type Period = {label:string; planned:Amount; actual:Amount; partial:boolean};
export function knownSum(values:Amount[]):Amount{
 const known=values.filter((v):v is number=>typeof v==="number"&&Number.isFinite(v)&&v>=0);
 return known.length?sumAmounts(known):null;
}
export function positiveShare(value:Amount,denominator:Amount):Amount{
 return value===null||denominator===null||denominator<=0?null:value/denominator*100;
}
export function financialSeries(y:FinancialYear){
 const totals=financialTotals(y);
 const initial=totals.initialBudget, modified=y.rows.some(r=>r.modifiedBudget!==null)?effectiveTotalBudget(y):null;
 // The original schedule is a dated source, not a live reallocation.
 // For a project with no reprogramming recorded, the quarterly schedule in the matrix can be used.
 const initialQuarters=periods.map(q=>y.originalPlan?.quarters[q]??(y.originalPlan?null:modified===null?totals.quarters[q]?.budget??null:null));
 const revisedQuarters=periods.map(q=>y.revisedPlan?.quarters[q]??null);
 const actualQuarters=periods.map(q=>totals.quarters[q]?.executed??null);
 return {initial,modified,initialQuarters,revisedQuarters,actualQuarters,actual:knownSum(actualQuarters)};
}
export function quarterlyPeriods(y:FinancialYear):Period[]{
 const f=financialSeries(y);
 return periods.map((q,i)=>({label:"T"+q,planned:f.initialQuarters[i],actual:f.actualQuarters[i],partial:f.actualQuarters[i]===null}));
}
export function annualPeriods(years:FinancialYear[]):Period[]{
 const dated=years.filter((y):y is FinancialYear & {year:number}=>y.year!==null&&Number.isInteger(y.year)).sort((a,b)=>a.year-b.year);
 if(!dated.length)return [];
 const lookup=new Map(dated.map(y=>[y.year,y]));
 return Array.from({length:dated[dated.length-1].year-dated[0].year+1},(_,i)=>{
  const year=dated[0].year+i,y=lookup.get(year);
  if(!y)return {label:String(year),planned:null,actual:null,partial:true};
  const f=financialSeries(y);
  return {label:String(year),planned:f.initial,actual:f.actual,partial:f.actualQuarters.some(v=>v===null)};
 });
}
export function cumulativePeriods(rows:Period[],key:"planned"|"actual",denominator:Amount){
 return rows.map((p,i)=>{
  const previous=rows.slice(0,i).map(r=>r[key]), current=p[key];
  const subtotal=knownSum([...previous,current]);
  return {label:p.label,previous:knownSum(previous),current,subtotal,percent:positiveShare(subtotal,denominator),
   incomplete:rows.slice(0,i+1).some(r=>r[key]===null||(key==="actual"&&r.partial))};
 });
}
