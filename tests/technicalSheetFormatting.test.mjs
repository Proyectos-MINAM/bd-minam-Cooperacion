import test from "node:test";
import assert from "node:assert/strict";
import { componentResultParts, technicalIndicators, technicalIndicatorNote, technicalFinanceNote } from "../src/modules/projects/domain/technicalSheetFormatting.ts";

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
