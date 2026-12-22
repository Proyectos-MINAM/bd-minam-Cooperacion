import test from "node:test";
import assert from "node:assert/strict";
import {blankRecord, blankStage, staffStages, goodsStages, identityRows, scopeFields, sections, evidenceLinks} from "../src/modules/procurement/model.ts";
import {projectIdentification,identificationValue} from "../src/modules/procurement/projectIdentification.ts";

test("identificación usa datos reales de fichas previas sin duplicar ni inferir campos faltantes",()=>{
  const p={id:"10248",name:"ASL2",agency:"FAO / ONUDI / FIDA",entity:"MINAM",status:"Pendiente",region:"Loreto, Ucayali, Junín",scope:"Nacional",start:"",end:"",objective:"Objetivo",components:[{number:1,title:"Componente"}],governance:{minamDirection:"Pendiente",nationalDirector:{name:"DNP"},executionSupportEntity:"PROFONANPE",executingEntity:"MINAM",implementingAgencyContact:{contactPerson:"Contacto FAO"}},finance:{totalProjectUSD:119418367,donationUSD:13155659}};
  const data=projectIdentification(p,{actualExecutionStart:"2022-12-23",operationalCompletionPlanned:"2027-12-22",closurePlanned:"Pendiente"});
  assert.equal(data["Nombre del proyecto"],"ASL2");
  assert.equal(data["Fecha de inicio de ejecución"],"2022-12-23");
  assert.equal(data["Fecha prevista de finalización operativa"],"2027-12-22");
  assert.equal(data["Fecha prevista de cierre formal"],"");
  assert.equal(data["Punto Focal Operativo GEF"],"");
  assert.equal(data["Unidad Orgánica Encargada (UOE)"],"");
  assert.equal(data["Estado general del proyecto"],"");
  assert.equal(data["Presupuesto total / aporte GEF"],"Presupuesto total: US$ 119,418,367\nAporte GEF: US$ 13,155,659");
  assert.equal(data["Objetivos específicos / componentes"],"1. Componente");
  assert.equal(identificationValue("Nombre del proyecto",{},data),"ASL2");
  assert.equal(identificationValue("Nombre del proyecto",{"Nombre del proyecto":"Anterior"},data),"Anterior");
  assert.equal(identificationValue("Nombre del proyecto",{},data,true),"");
});

test("ficha de contrataciones conserva la estructura oficial y no introduce datos de prueba",()=>{
  const record=blankRecord();
  assert.equal(identityRows.flat().length,12);
  assert.equal(scopeFields.length,6);
  assert.equal(staffStages.length,13);
  assert.equal(goodsStages.length,14);
  assert.equal(Object.keys(sections).length,5);
  assert.equal(record.staff[0].name,"");
  assert.deepEqual(record.staff[0].stages,{});
  assert.deepEqual(record.goods[0].stages,{});
  assert.deepEqual(record.identification,{});
  assert.deepEqual(record.validation,{});
  assert.equal(record.alerts.length,3);
  assert.deepEqual(blankStage(),{status:"",date:"",evidence:"",notes:""});
  assert.ok(staffStages[0].inputs.some(i=>i.includes("Validación del Punto Focal")));
  assert.ok(!goodsStages[0].inputs.some(i=>i.includes("Validación del Punto Focal")));
  assert.match(goodsStages.at(-1).title,/Calificación/);
});
test("registros iniciales independientes y enlaces no ejecutables",()=>{
  const a=blankRecord(), b=blankRecord();
  a.staff[0].stages[0]=blankStage();a.alerts[0].description="QA";
  assert.deepEqual(b.staff[0].stages,{});
  assert.equal(b.alerts[0].description,"");
  assert.deepEqual(evidenceLinks("https://example.org/a\n javascript:alert(1)\nhttp://example.org/b"),["https://example.org/a","http://example.org/b"]);
});
