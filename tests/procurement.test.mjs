import test from "node:test";
import assert from "node:assert/strict";
import {blankRecord, blankStage, staffStages, goodsStages, identityRows, scopeFields, sections, evidenceLinks} from "../src/modules/procurement/model.ts";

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
