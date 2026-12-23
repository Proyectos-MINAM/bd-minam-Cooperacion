import test from "node:test";
import assert from "node:assert/strict";
import {annualPeriods,cumulativePeriods,quarterlyPeriods,financialSeries,positiveShare} from "../src/modules/reporting/financialChartsModel.ts";
const y=(year,budget,actual)=>({year,id:String(year),quarters:[1,2,3,4],rows:[{id:"1",label:"Componente",initialBudget:budget,modifiedBudget:null,accumulated:999,quarters:{1:{budget:budget,executed:actual},2:{budget:0,executed:0},3:{budget:0,executed:0},4:{budget:0,executed:0}}}],notes:""});
test("acumula cada año sobre el total fijo, no suma acumulados oficiales ni divide por el plan del periodo",()=>{
 const rows=annualPeriods([y(2024,15,5),y(2025,15,10)]);
 assert.deepEqual(cumulativePeriods(rows,"planned",100).map(r=>r.percent),[15,30]);
 assert.deepEqual(cumulativePeriods(rows,"actual",100).map(r=>r.percent),[5,15]);
});
test("trimestres futuros y años faltantes no se convierten a ceros",()=>{
 const first=y(2024,100,20);first.quarters=[1];first.rows[0].quarters={1:{budget:25,executed:20}};
 first.originalPlan={quarters:{1:25,2:25,3:25,4:25},source:"POA"};
 const rows=quarterlyPeriods(first);assert.deepEqual(rows.map(r=>r.actual),[20,null,null,null]);
 assert.deepEqual(rows.map(r=>r.planned),[25,25,25,25]);
 assert.equal(cumulativePeriods(rows,"actual",100)[3].percent,20);
 assert.equal(cumulativePeriods(rows,"actual",100)[3].incomplete,true);
 const years=annualPeriods([first,y(2026,50,10)]);assert.equal(years[1].actual,null);
 assert.equal(cumulativePeriods(years,"actual",500)[2].incomplete,true);
});
test("presupuesto modificado sin desglose no se distribuye ni sustituye el original",()=>{
 const first=y(2024,100,20);first.rows[0].modifiedBudget=75;
 const f=financialSeries(first);
 assert.equal(f.modified,75);assert.deepEqual(f.revisedQuarters,[null,null,null,null]);assert.deepEqual(f.initialQuarters,[null,null,null,null]);assert.equal(positiveShare(10,0),null);
});
