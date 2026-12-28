import test from "node:test";
import assert from "node:assert/strict";
import {defaultIndicatorExecution,addIndicatorYear,addIndicatorQuarter,indicatorAmount,indicatorPercent,orderedIndicators,validateIndicatorExecution} from "../src/modules/execution/application/indicatorExecution.ts";

test("ASL2: siete filas, metas de la captura, jerarquía sin períodos inventados",()=>{
 const m=defaultIndicatorExecution("10248");
 assert.deepEqual(m.years,[]);
 assert.deepEqual(orderedIndicators(m).map(r=>r.code),["1","3","4","6","11","11.1","11.2"]);
 assert.equal(indicatorAmount(m,m.rows[4]),11000);
 assert.deepEqual(defaultIndicatorExecution("otro"),{years:[],rows:[]});
 assert.equal(validateIndicatorExecution(m),null);
});
test("años y trimestres solo al agregar; acumulado no suma trimestres previos ni convierte vacío en cero",()=>{
 let m=addIndicatorYear(defaultIndicatorExecution("10248"),2023);
 m=addIndicatorQuarter(m,2023);m=addIndicatorYear(m,2024);
 const [h,w]=m.rows.slice(5);
 h.quantities["2023-T1"]=572;
 assert.equal(indicatorAmount(m,m.rows[4],"2023-T1"),null);
 w.quantities["2023-T1"]=528;
 assert.equal(indicatorPercent(m,m.rows[4],"2023-T1"),10);
 h.quantities["2023-T2"]=1000;w.quantities["2023-T2"]=1200;
 assert.equal(indicatorPercent(m,m.rows[4],"2023-T2"),20);
 assert.equal(indicatorAmount(m,m.rows[4],"2024-T1"),null);
 assert.equal(addIndicatorYear(m,2023),m);
 for(let i=0;i<5;i++)m=addIndicatorQuarter(m,2024);
 assert.deepEqual(m.years[1].quarters,[1,2,3,4]);
 assert.equal(validateIndicatorExecution(m),null);
 h.quantities["2023-T1"]=-1;assert.match(validateIndicatorExecution(m),/no negativos/);
});
