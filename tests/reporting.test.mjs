import test from "node:test";
import assert from "node:assert/strict";
import {buildReportRow,columns,exportCsv} from "../src/modules/reporting/model.ts";
import {defaultFinancialYears,appendQuarter} from "../src/modules/execution/application/financialExecution.ts";
const p={id:"10248",acronym:"ASL2",fund:"GEF",agency:"FAO",entity:"MINAM",start:"",finance:{totalProjectUSD:119418367,feeUSD:1211006},components:[{title:"Componente 1"}]};
test("29 campos únicos, sin cifras inventadas y cero explícito",()=>{
 assert.equal(columns.length,29);assert.equal(new Set(columns.map(c=>c.key)).size,29);
 const row=buildReportRow(p,undefined);
 assert.equal(row.values.shortName,"ASL2");assert.equal(row.values.projectBudget,119418367);
 for(const key of ["entityBudget","minamOnly","annualBudget","quarter1","quarter4","accumulated","annualPercent","accumulatedPercent","extension1"])assert.equal(row.values[key],null);
 assert.equal(buildReportRow(p,undefined,{entity_budget:0,minam_only:false}).values.entityBudget,0);
 assert.equal(buildReportRow(p,undefined,{entity_budget:0,minam_only:false}).values.minamOnly,"No");
});
test("cálculo anual y acumulado según denominadores aprobados; no duplicar el corte",()=>{
 let [y]=defaultFinancialYears(p);y.year=2024;y=appendQuarter(y);
 for(const r of y.rows){r.initialBudget=100;r.modifiedBudget=80;r.accumulated=60;r.quarters[1]={budget:40,executed:20};r.quarters[2]={budget:40,executed:30};}
 y.accumulatedThrough="2024-06-30";
 const row=buildReportRow(p,y);
 assert.equal(row.values.annualBudget,160);assert.equal(row.annualExecuted,100);assert.equal(row.values.annualPercent,62.5);
 assert.equal(row.values.accumulated,120);assert.equal(row.values.accumulatedPercent,120/119418367*100);
 assert.equal(row.accumulatedThrough,"2024-06-30");assert.equal(row.values.quarter3,null);
 y.rows[0].quarters[2].executed=null;
 assert.equal(buildReportRow(p,y).values.annualPercent,null);
});
test("CSV respeta columnas, escape y campos vacíos",()=>{
 const row=buildReportRow(p,undefined,{short_name:'=SUM(1;2)',source_2:'Fuente "A"'});
 const csv=exportCsv([row]);assert.equal(csv.split("\r\n").length,2);assert.ok(csv.includes("'=SUM(1;2)"));assert.ok(csv.includes('Fuente ""A""'));assert.ok(csv.includes('""'));
});
