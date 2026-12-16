import test from "node:test";
import assert from "node:assert/strict";
import {formattedLines} from "../src/modules/execution/application/formattedText.ts";
test("preserves numbered agreements, lettered conclusions and source order",()=>{
 assert.deepEqual(formattedLines("1. Aprobar el POA 2023.\n2. Iniciar planificación.\r\n3. Realizar eventos."),[{marker:"1.",text:"Aprobar el POA 2023."},{marker:"2.",text:"Iniciar planificación."},{marker:"3.",text:"Realizar eventos."}]);
 assert.deepEqual(formattedLines("a) Validación.\nb) Articulación."),[{marker:"a)",text:"Validación."},{marker:"b)",text:"Articulación."}]);
});
test("does not split decimal numbers, dates, results or ordinary paragraphs",()=>{
 const input="Resultado 2.1 Gestión integrada.\n\nMonto 3,614,625.71. Fecha 22.12.2025.";
 assert.deepEqual(formattedLines(input).map(x=>x.marker),["","",""]);
 assert.equal(formattedLines(input).map(x=>x.text).join("\n"),input);
});
