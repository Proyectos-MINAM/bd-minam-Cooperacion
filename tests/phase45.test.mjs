import assert from 'node:assert/strict';
import test from 'node:test';
import readXlsx from 'read-excel-file/node';
import {weightedExecution,sortReportRows,normalizeSearch,sumKnown} from '../src/modules/reporting/analytics.ts';
import {exportXlsx} from '../src/modules/reporting/exportXlsx.ts';
import {columns} from '../src/modules/reporting/model.ts';
const row=(id,budget,execution,cut='2024-12-31')=>({id,year:2024,annualExecuted:execution,accumulatedThrough:cut,values:{code:id,shortName:'=No es fórmula & <texto>',annualBudget:budget,projectBudget:budget,accumulated:execution,annualPercent:budget?execution/budget*100:null,quarter1:0}});
test('consolidado ponderado usa pares completos, no promedios de porcentajes ni faltantes como cero',()=>{
 const rows=[row('1',100,50),row('2',900,90),row('3',null,100),row('4',100,null),row('5',0,100)];
 const result=weightedExecution(rows,'annual');assert.equal(result.count,2);assert.ok(Math.abs(result.value-14)<1e-9);assert.equal(result.budget,1000);assert.equal(result.executed,140);
 assert.deepEqual(sumKnown([null,0,undefined]),{value:0,count:1});assert.equal(sumKnown([null]).value,null);
});
test('acumulado no mezcla fechas de corte ni inventa fecha',()=>{
 assert.ok(Math.abs(weightedExecution([row('1',100,50),row('2',900,90)],'accumulated').value-14)<1e-9);
 assert.equal(weightedExecution([row('1',100,50),row('2',900,90,'2023-12-31')],'accumulated').value,null);
 assert.equal(weightedExecution([row('1',100,50,'')],'accumulated').value,null);
});
test('orden numérico, nulos al final y búsqueda con tildes',()=>{
 const rows=[row('2',null,null),row('10',100,10),row('1',10,0)];
 assert.deepEqual(sortReportRows(rows,'annualBudget','desc').map(r=>r.id),['10','1','2']);assert.deepEqual(sortReportRows(rows,'annualBudget','asc').map(r=>r.id),['1','10','2']);assert.equal(normalizeSearch('  Ejecución  '),'ejecucion');
});
test('XLSX real se reabre con lector independiente y conserva tipos, 29 campos, ceros, notas y texto seguro',async()=>{
 const bytes=exportXlsx([row('001',100,55)],2024,'GEF');
 const sheets=await readXlsx(Buffer.from(bytes));
 assert.equal(sheets.length,2);assert.equal(sheets[0].sheet,'Cooperación');assert.equal(sheets[0].data[0].length,29);
 const data=sheets[0].data[1];assert.equal(data[0],'001');assert.equal(data[1],'=No es fórmula & <texto>');assert.equal(data[columns.findIndex(c=>c.key==='annualBudget')],100);assert.equal(data[columns.findIndex(c=>c.key==='quarter1')],0);assert.equal(data[columns.findIndex(c=>c.key==='annualPercent')],0.55);assert.equal(sheets[1].data.at(-1)[1],'2024-12-31');
});
