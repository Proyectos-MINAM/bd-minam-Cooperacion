import test from "node:test";
import assert from "node:assert/strict";
import {defaultFinancialYears,appendQuarter,nextFinancialYear,financialTotals,percentage,effectiveTotalBudget,annualExecuted,validateFinancialYears,sumAmounts,financialEvidenceKey,fourthQuarterRemaining} from "../src/modules/execution/application/financialExecution.ts";
const project={id:"10248",start:"2023-01-01",components:[{number:1,title:"Componente 1"},{number:2,title:"Componente 2"}]};
test("estructura inicial universal: un trimestre, componentes reales, PMC y datos vacíos",()=>{
 const [a]=defaultFinancialYears(project),[b]=defaultFinancialYears(project);
 assert.deepEqual(a.quarters,[1]);assert.equal(a.year,2023);
 assert.deepEqual(a.rows.map(r=>r.label),["Componente 1","Componente 2","PMC"]);
 assert.ok(a.rows.every(r=>r.accumulated===null&&r.quarters[1].executed===null));assert.equal(a.physical.planned,null);
 a.rows[0].quarters[1].budget=100;assert.equal(b.rows[0].quarters[1].budget,null);
 assert.equal(defaultFinancialYears({id:"new",components:[]})[0].year,null);
});
test("crecimiento correlativo compartido y nuevo año sin copiar cifras",()=>{
 let [y]=defaultFinancialYears(project);y.rows[0].quarters[1].executed=10;
 y=appendQuarter(y);assert.deepEqual(y.quarters,[1,2]);assert.equal(y.rows[0].quarters[1].executed,10);assert.equal(y.physical.quarters[2].planned,null);
 y=appendQuarter(appendQuarter(y));assert.deepEqual(y.quarters,[1,2,3,4]);assert.equal(appendQuarter(y),y);
 const next=nextFinancialYear([y]);assert.equal(next.year,2024);assert.deepEqual(next.quarters,[1]);assert.equal(next.rows[0].quarters[1].executed,null);assert.notEqual(next.id,y.id);
 assert.notEqual(financialEvidenceKey(y.id,"component-1","verification"),financialEvidenceKey(next.id,"component-1","verification"));
});
test("cálculos distinguen cero, faltantes, denominador cero y presupuesto modificado",()=>{
 let [y]=defaultFinancialYears(project);assert.equal(financialTotals(y).quarters[1].budget,null);assert.equal(sumAmounts([0,null]),null);
 for(const r of y.rows){r.initialBudget=100;r.quarters[1]={budget:50,executed:25};}
 y.rows[0].modifiedBudget=0;
 assert.equal(effectiveTotalBudget(y),200);assert.equal(financialTotals(y).quarters[1].executed,75);
 assert.equal(percentage(25,50),50);assert.equal(percentage(0,50),0);assert.equal(percentage(0,0),null);
 assert.equal(annualExecuted(y.rows[0],y.quarters),25);assert.equal(annualExecuted(appendQuarter(y).rows[0],[1,2]),null);
 const r=y.rows[1];r.quarters[2]={budget:10,executed:10};r.quarters[3]={budget:15,executed:15};assert.equal(fourthQuarterRemaining(r),50);
});
test("valida duplicados, períodos desordenados, negativos y metas no enteras",()=>{
 const [y]=defaultFinancialYears(project);assert.equal(validateFinancialYears([y]),null);
 assert.match(validateFinancialYears([y,{...y,id:"next"}]),/duplicado/);
 assert.match(validateFinancialYears([{...y,quarters:[1,3]}]),/correlativos/);
 y.rows[0].accumulated=-10;assert.match(validateFinancialYears([y]),/negativos/);
 y.rows[0].accumulated=0;y.physical.planned=1.5;assert.match(validateFinancialYears([y]),/enteros/);
 y.physical.planned=1;y.year=null;assert.match(validateFinancialYears([y]),/año/);
});
