import test from "node:test";
import assert from "node:assert/strict";
import {parseProjectCsv} from "../src/modules/projects/application/projectCsv.ts";
import {escapePrintData} from "../src/core/escapePrintData.ts";

const header="ID;Nombre;Acrónimo;Año;Tipo;Ámbito;Estado;Región;País;Presupuesto Texto;Entidad Líder;Agencia Cooperante;Reposición GEF;Área Focal;Tratado;Fecha Inicio;Fecha Fin;Donación USD;Cofinanciamiento USD;Objetivo";
const row=(id="QA",amount="",name='"Proyecto; ""real"""')=>[id,name,"","2026","","","","","","","","","","","","","",amount,"",'"Objetivo\nsegunda línea"'].join(";");
test("CSV conserva valores, comillas, saltos de línea y celdas faltantes",()=>{
 const [p]=parseProjectCsv(header+"\r\n"+row());
 assert.equal(p.name,'Proyecto; "real"');assert.equal(p.objective,"Objetivo\nsegunda línea");
 assert.equal(p.amountUSD,undefined);assert.equal(p.finance,undefined);assert.equal(p.agency,"");
 assert.equal(p.approved,false);assert.equal(p.gefPhase,"");
 const [zero]=parseProjectCsv(header+"\n"+row("QA","0"));
 assert.equal(zero.finance.donationUSD,0);
 const [decimal]=parseProjectCsv(header+"\n"+row("QA","1,234.56"));
 assert.equal(decimal.amountUSD,1234.56);
});
test("CSV rechaza lote completo ante duplicados, formato roto o monto inválido",()=>{
 assert.throws(()=>parseProjectCsv(header+"\n"+row()+"\n"+row()),/duplicado/);
 assert.throws(()=>parseProjectCsv(header+"\n"+row("QA","abc")),/Monto/);
 assert.throws(()=>parseProjectCsv("ID;Nombre\nQA;test"),/encabezados/);
 assert.throws(()=>parseProjectCsv(header+"\n"+row("QA","","\"sin cerrar")),/comillas/);
});
test("Impresión escapa HTML de valores anidados sin alterar importes ni datos de origen",()=>{
 const source={name:'<img src=x onerror="alert(1)">',components:[{title:"A & B",budgetUSD:0}],approved:false};
 const result=escapePrintData(source);
 assert.equal(result.name,"&lt;img src=x onerror=&quot;alert(1)&quot;&gt;");
 assert.equal(result.components[0].title,"A &amp; B");
 assert.equal(result.components[0].budgetUSD,0);
 assert.equal(result.approved,false);
 assert.equal(source.components[0].title,"A & B");
});
