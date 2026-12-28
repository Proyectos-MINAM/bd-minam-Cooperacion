import test from "node:test";
import assert from "node:assert/strict";
import { componentResultParts, technicalIndicators, technicalIndicatorNote, technicalFinanceNote, technicalList, technicalLocationRows, formatTreatyWithFullName, formatEntityAcronym, formatProjectStage, formatProjectType } from "../src/modules/projects/domain/technicalSheetFormatting.ts";

test("only result labels are emphasized, with original text and whitespace preserved", () => {
  const text = "Descripción general.\n  Resultado 1.1: Texto\nResultado2.3: Otra meta\nResultado 4: sin subnumeración";
  const parts = componentResultParts(text);
  assert.equal(parts.map(p => p.text).join(""), text);
  assert.deepEqual(parts.filter(p => p.emphasis).map(p => p.text), ["Resultado 1.1:", "Resultado2.3:"]);
});

test("old aggregate indicator is filtered without mutating other indicators", () => {
  const source = [{label:"1. Área de manejo",target:"7 ha"},{label:"Área total bajo manejo mejorado (Hectáreas)",target:"—"},{label:"6. Emisiones",target:"10.6"}];
  assert.deepEqual(technicalIndicators(source), [source[0],source[2]]);
  assert.equal(source.length, 3);
});

test("hide only the requested notes; preserve unrelated project notes", () => {
  assert.equal(technicalIndicatorNote("Nota del cuadro recibido: QA"), "");
  assert.equal(technicalFinanceNote("Total declarado: QA"), "");
  assert.equal(technicalIndicatorNote("Nota de verificación"), "Nota de verificación");
  assert.equal(technicalFinanceNote("Fuente: PRODOC"), "Fuente: PRODOC");
});

test("focal areas and treaties are listed in order, preserving punctuation inside parentheses", () => {
  assert.deepEqual(technicalList("Clima, Biodiversidad; Bosques (conservación, manejo)\nTierras"), ["Clima", "Biodiversidad", "Bosques (conservación, manejo)", "Tierras"]);
  assert.deepEqual(technicalList("CMNUCC; CBD; CNULD"), ["CMNUCC", "CBD", "CNULD"]);
  assert.deepEqual(technicalList(" ", ["Área original"]), ["Área original"]);
  assert.deepEqual(technicalList(undefined), []);
});

test("territorial rows preserve distinct provinces and deduplicate districts within each", () => {
  const locations = [{region:"A",province:"P",district:"D1"},{region:"B",province:"P",district:"D1"},{region:"A",province:"P",district:"D2"},{region:"A",province:"P",district:"D1"},{region:"A",province:"Q",district:"D3"}];
  assert.deepEqual(technicalLocationRows(locations), [
    {region:"A",province:"P",districts:["D1","D2"]},
    {region:"B",province:"P",districts:["D1"]},
    {region:"A",province:"Q",districts:["D3"]},
  ]);
  assert.equal(locations.length, 5);
  assert.deepEqual(technicalLocationRows([]), []);
});

test("treaty, entity acronym, project stage, and project type formatters follow institutional rules", () => {
  assert.equal(formatTreatyWithFullName("CMNUCC"), "CMNUCC - Convención Marco de las Naciones Unidas sobre el Cambio Climático");
  assert.equal(formatTreatyWithFullName("CBD"), "CBD - Convenio sobre la Diversidad Biológica");
  assert.equal(formatTreatyWithFullName("CMNUCC - Texto ya detallado"), "CMNUCC - Texto ya detallado");
  assert.equal(formatEntityAcronym("Ministerio del Ambiente (MINAM)"), "MINAM");
  assert.equal(formatEntityAcronym("Servicio Nacional de Áreas Naturales Protegidas por el Estado"), "SERNANP");
  assert.equal(formatEntityAcronym("Pendiente"), "");
  assert.equal(formatProjectStage("Pendiente"), "Ejecución");
  assert.equal(formatProjectStage("Diseño"), "Diseño");
  assert.equal(formatProjectType("Pendiente", "10248"), "Programa de Impacto");
  assert.equal(formatProjectType("proyecto individual"), "Proyecto Individual");
});
