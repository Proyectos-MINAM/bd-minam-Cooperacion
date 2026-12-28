import test from "node:test";
import assert from "node:assert/strict";
import {ASL2} from "../src/modules/projects/infrastructure/asl2.ts";
import {officialForEdit,technicalSections,validateTechnicalSection} from "../src/modules/projects/domain/technicalEditing.ts";
test("edición técnica: cada bloque visible y la identificación tienen editor, sin cambiar registros al abrir",()=>{
 const p=structuredClone(ASL2),before=JSON.stringify(p);
 assert.equal(Object.keys(technicalSections).length,18);
 assert.equal(officialForEdit(p),p.officialData);
 assert.equal(JSON.stringify(p),before);
});
test("proyecto sin datos oficiales conserva metas, ubicación y listas sin inventar PMC",()=>{
 const p={...ASL2,officialData:undefined,impact:{targetHectares:"500 ha"},region:"Loreto",scope:"Nacional",province:"Maynas",district:"Iquitos"};
 const official=officialForEdit(p);
 assert.equal(official.indicators[0].target,"500 ha");
 assert.equal(official.locations[0].district,"Iquitos");
 assert.equal(official.pmcUSD,undefined);
 assert.deepEqual(official.locations[0].coords,p.coords);
});
test("impide filas duplicadas, nombres vacíos, montos negativos y fechas invertidas",()=>{
 const p=structuredClone(ASL2);
 p.components.push({...p.components[0]});
 assert.match(validateTechnicalSection(p,"components"),/duplicados/);
 p.finance.feeUSD=-1;
 assert.match(validateTechnicalSection(p,"finance"),/no negativos/);
 p.officialData.indicators.push({label:"",target:""});
 assert.match(validateTechnicalSection(p,"indicators"),/nombre/);
 p.start="2027-01-01";p.end="2026-01-01";
 assert.match(validateTechnicalSection(p,"identity"),/anterior/);
});
