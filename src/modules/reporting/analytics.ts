import {percentage,type Amount} from '../execution/application/financialExecution.ts';
import type {ReportRow} from './model';

export function sumKnown(values:unknown[]){
 const known=values.filter((v):v is number=>typeof v==='number'&&Number.isFinite(v)&&v>=0);
 return {value:known.length?Math.round(known.reduce((a,b)=>a+b,0)*100)/100:null,count:known.length};
}
export function weightedExecution(rows:ReportRow[],kind:'annual'|'accumulated'){
 const pairs=rows.flatMap(r=>{
  const budget=r.values[kind==='annual'?'annualBudget':'projectBudget'];
  const executed=kind==='annual'?r.annualExecuted:r.values.accumulated;
  return typeof budget==='number'&&budget>0&&Number.isFinite(budget)&&typeof executed==='number'&&executed>=0&&Number.isFinite(executed)?[{budget,executed,cut:r.accumulatedThrough}]:[];
 });
 const budget=sumKnown(pairs.map(p=>p.budget)).value,executed=sumKnown(pairs.map(p=>p.executed)).value;
 const cuts=new Set(pairs.map(p=>p.cut));
 // Accumulated amounts at different or unknown cutoffs are not comparable.
 const comparable=kind==='annual'||(cuts.size===1&&!cuts.has(''));
 return {budget,executed,count:pairs.length,value:comparable?percentage(executed,budget):null,comparable,cut:kind==='accumulated'&&comparable?[...cuts][0]:undefined};
}
export function sortReportRows(rows:ReportRow[],key:string,direction:'asc'|'desc'){
 return [...rows].sort((a,b)=>{
  const x=a.values[key],y=b.values[key];
  if(x==null||y==null)return x==null&&y==null?0:x==null?1:-1;
  const delta=typeof x==='number'&&typeof y==='number'?x-y:String(x).localeCompare(String(y),'es',{numeric:true,sensitivity:'base'});
  return (direction==='asc'?delta:-delta)||a.id.localeCompare(b.id);
 });
}
export function normalizeSearch(v:unknown){return String(v??'').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLocaleLowerCase('es').trim();}
export function coverageLabel(value:Amount,count:number,total:number){return value===null?'Sin información':`${count} de ${total} proyectos`;}
