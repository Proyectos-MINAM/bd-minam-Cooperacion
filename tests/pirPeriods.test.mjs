import assert from "node:assert/strict";
import { test } from "node:test";
import { createPirPeriods } from "../src/modules/execution/application/pirPeriods.ts";

test("cinco años generan cuatro PIR y un informe final", () => {
  const periods = createPirPeriods(2026, 5);
  assert.equal(periods.length, 5);
  assert.equal(periods.filter(p => p.label.startsWith("PIR ")).length, 4);
  assert.equal(periods[0].label, "PIR 1 · Julio 2025 – Junio 2026");
  assert.equal(periods[3].label, "PIR 4 · Julio 2028 – Junio 2029");
  assert.equal(periods[4].label, "Informe final (2030)");
});

test("duraciones distintas no generan PIR final duplicado", () => {
  for (const years of [1, 2, 3, 8, 20]) {
    const periods = createPirPeriods(2024, years);
    assert.equal(periods.length, years);
    assert.equal(periods.filter(p => p.label.startsWith("PIR ")).length, years - 1);
    assert.equal(periods.filter(p => p.label.startsWith("Informe final")).length, 1);
  }
});

test("se rechazan periodos fuera de contrato", () => {
  for (const years of [-1, 0, 31, 2.5, NaN]) assert.throws(() => createPirPeriods(2024, years), RangeError);
});
