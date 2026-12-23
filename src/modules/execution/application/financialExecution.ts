import type { Project } from "../../projects/domain/Project";

export type Quarter = 1|2|3|4;
export type Amount = number|null;
export interface FinancialQuarter {budget:Amount;executed:Amount}
export interface FinancialRow {
 id:string; label:string; accumulated:Amount; initialBudget:Amount; modifiedBudget:Amount;
 quarters:Partial<Record<Quarter,FinancialQuarter>>; comments:string; verification:string; poa:string;
}
export interface FinancialYear {
 id:string; year:number|null; accumulatedThrough:string; quarters:Quarter[];
 rows:FinancialRow[]; notes:string; physical?:PhysicalYear;
 preparedBy?:string; preparedDate?:string;
 originalPlan?:{quarters:Partial<Record<Quarter,Amount>>;source:string};
 revisedPlan?:{quarters:Partial<Record<Quarter,Amount>>;source:string};
}
export interface PhysicalQuarter {planned:Amount;executed:Amount;achievements:{id:string;description:string;indicator:string}[]}
export interface PhysicalYear {planned:Amount;reprogrammed:Amount;reprogrammedThrough:string;verification:string;quarters:Partial<Record<Quarter,PhysicalQuarter>>}
export const emptyPhysicalQuarter=():PhysicalQuarter=>({planned:null,executed:null,achievements:[]});
export const emptyPhysical=(quarters:Quarter[]):PhysicalYear=>({planned:null,reprogrammed:null,reprogrammedThrough:"",verification:"",quarters:Object.fromEntries(quarters.map(q=>[q,emptyPhysicalQuarter()]))});
export const quarterLabels=["","1ER TRIMESTRE","2DO TRIMESTRE","3ER TRIMESTRE","4TO TRIMESTRE"];
export const quarterMonths=["","Ene–mar","Abr–jun","Jul–set","Oct–dic"];
export const emptyQuarter=():FinancialQuarter=>({budget:null,executed:null});
export function emptyFinancialRow(id:string,label:string,quarters:Quarter[]=[1]):FinancialRow{
 return {id,label,accumulated:null,initialBudget:null,modifiedBudget:null,quarters:Object.fromEntries(quarters.map(q=>[q,emptyQuarter()])),comments:"",verification:"",poa:""};
}
export function defaultFinancialYears(project:Project):FinancialYear[]{
 const start=Number((project.start||"").match(/^\d{4}/)?.[0]);
 const year=Number.isInteger(start)&&start>=1900&&start<=2200?start:null;
 const rows=(project.components||[]).map((c,i)=>emptyFinancialRow("component-"+(i+1),c.title));
 return [{id:"initial",year,accumulatedThrough:"",quarters:[1],rows:[...rows,emptyFinancialRow("pmc","PMC")],notes:"",physical:emptyPhysical([1])}];
}
export function nextFinancialYear(years:FinancialYear[]):FinancialYear{
 const latest=years.at(-1), year=latest?.year;
 return {id:crypto.randomUUID(),year:year&&year<2200?year+1:null,accumulatedThrough:"",quarters:[1],
 rows:(latest?.rows||[]).map(r=>emptyFinancialRow(r.id,r.label)),notes:"",physical:emptyPhysical([1])};
}
export function appendQuarter(year:FinancialYear):FinancialYear{
 if(year.quarters.length>=4)return year;
 const q=(year.quarters.length+1) as Quarter;
 const physical=year.physical??emptyPhysical(year.quarters);
 return {...year,quarters:[...year.quarters,q],rows:year.rows.map(r=>({...r,quarters:{...r.quarters,[q]:emptyQuarter()}})),physical:{...physical,quarters:{...physical.quarters,[q]:emptyPhysicalQuarter()}}};
}
// No missing input is silently treated as zero; sums only when every expected input is recorded.
export function sumAmounts(values:Amount[]):Amount{
 return values.length&&values.every(v=>typeof v==="number"&&Number.isFinite(v))?Math.round(values.reduce<number>((a,v)=>a+(v??0),0)*100)/100:null;
}
export function percentage(executed:Amount,budget:Amount):Amount{
 return executed===null||budget===null||budget===0?null:executed/budget*100;
}
export const annualExecuted=(r:FinancialRow,quarters:Quarter[])=>sumAmounts(quarters.map(q=>r.quarters[q]?.executed??null));
export const effectiveBudget=(r:FinancialRow)=>r.modifiedBudget??r.initialBudget;
// The supplied workbook calculates Q4 budget from the annual budget minus Q1–Q3 execution.
// Offer it as an explicit fill, never overwrite recorded Q4 values.
export function fourthQuarterRemaining(r:FinancialRow):Amount{
 const budget=effectiveBudget(r), prior=sumAmounts(([1,2,3] as Quarter[]).map(q=>r.quarters[q]?.executed??null));
 if(budget===null||prior===null||budget<prior)return null;
 return Math.round((budget-prior)*100)/100;
}
export function financialTotals(year:FinancialYear):FinancialRow{
 const rows=year.rows;
 const total=emptyFinancialRow("total","TOTAL",year.quarters);
 total.accumulated=sumAmounts(rows.map(r=>r.accumulated)); total.initialBudget=sumAmounts(rows.map(r=>r.initialBudget));
 total.modifiedBudget=sumAmounts(rows.map(r=>r.modifiedBudget));
 for(const q of year.quarters)total.quarters[q]={budget:sumAmounts(rows.map(r=>r.quarters[q]?.budget??null)),executed:sumAmounts(rows.map(r=>r.quarters[q]?.executed??null))};
 return total;
}
export const effectiveTotalBudget=(year:FinancialYear)=>sumAmounts(year.rows.map(effectiveBudget));
export const money=(v:Amount)=>v===null?"":v.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
export const percent=(v:Amount)=>v===null?"":v.toLocaleString("en-US",{maximumFractionDigits:2})+" %";
export function financialEvidenceKey(yearId:string,rowId:string,kind:"verification"|"poa"){return "IX. Monitoreo|ejecucion-financiera|"+yearId+"|"+rowId+"|"+kind;}
export function validateFinancialYears(years:FinancialYear[]):string|null{
 const ids=new Set<string>(),dates=new Set<number>();
 if(!years.length)return "Registre al menos un ejercicio financiero.";
 for(const y of years){
  if(ids.has(y.id))return "Ejercicio duplicado.";ids.add(y.id);
  if(y.year!==null){if(!Number.isInteger(y.year)||y.year<1900||y.year>2200||dates.has(y.year))return "Año de ejercicio inválido o duplicado.";dates.add(y.year);}
  else if(years.length>1||y.rows.some(r=>r.accumulated!==null||r.initialBudget!==null||r.modifiedBudget!==null||y.quarters.some(q=>r.quarters[q]?.budget!=null||r.quarters[q]?.executed!=null))||y.physical?.planned!=null||y.physical?.reprogrammed!=null||y.quarters.some(q=>y.physical?.quarters[q]?.planned!=null||y.physical?.quarters[q]?.executed!=null))return "Indique el año de ejercicio antes de registrar cifras.";
  if(y.quarters.length<1||y.quarters.length>4||y.quarters.some((q,i)=>q!==i+1))return "Los trimestres deben ser correlativos.";
  for(const plan of [y.originalPlan,y.revisedPlan])if(plan&&Object.values(plan.quarters).some(v=>v!==null&&(!Number.isFinite(v)||v<0)))return "La programación trimestral debe contener importes no negativos.";
  const rowIds=new Set<string>();
  for(const r of y.rows){
   if(!r.label.trim()||rowIds.has(r.id))return "Componente sin nombre o duplicado.";
   rowIds.add(r.id);
   const amounts=[r.accumulated,r.initialBudget,r.modifiedBudget,...y.quarters.flatMap(q=>[r.quarters[q]?.budget??null,r.quarters[q]?.executed??null])];
   if(amounts.some(v=>v!==null&&(!Number.isFinite(v)||v<0)))return "Los importes deben ser números no negativos.";
  }
  if(y.physical){
   const p=y.physical;
   const counts=[p.planned,p.reprogrammed,...y.quarters.flatMap(q=>[p.quarters[q]?.planned??null,p.quarters[q]?.executed??null])];
   if(counts.some(v=>v!==null&&(!Number.isSafeInteger(v)||v<0)))return "Las metas físicas deben ser números enteros no negativos.";
  }
 }
 return null;
}
