import test from "node:test";
import assert from "node:assert/strict";
import {evidenceSlots,suggestSlot,evidenceStem} from "../src/modules/execution/application/bulkEvidence.ts";
const dates=["2023-08-15","2023-12-20","2024-10-17","2024-12-10","2025-08-18","2025-12-22"];
const names=["Designación representantes MIDAGRI CDP","Carta Designación de Representantes FAO - Comité Directivo","Designación ARAU GOREU","OFICIO Nº3423-2023-GRU-GR-GGR-ARAU-UCAYALI","Oficio 232-2023-GRL-GGR-GRAM — Designación Loreto ASL2","Designan nuevos representantes GORE Loreto","Designación MINAM ante FAO — Carta D000054-2026, 07/09/2026","Designación MINAM ante Programa Regional ASL — Carta D000094-2026, 03/09/2026","Designación representantes MIDAGRI-SERFOR — 03/01/2025","Miembros del Comité (Excel)"];
const record={coreIndicators:[{code:"1",componentOrIndicator:"Indicadores básicos FMAM"}],governance:{committees:{directivo:{sessions:dates.map((date,i)=>({id:"cdp-"+date,date,name:["I","II","III","IV","V","VI"][i]+" Sesión del Comité Directivo"})),designationDocuments:names.map((title,i)=>({id:"cdp-designacion-"+(i+1),title}))}}},baseDocuments:[{document:"PRODOC"}],planningInstruments:[],inceptionWorkshop:[],monitoring:{pir:{pirDocuments:[]},quarterlyFinancial:[],quarterlyPhysicalFinancial:[]},closure:{items:[]},documentAttachments:{"I. Indicadores|1|evidencia":{name:"PRODOC.pdf",data:"storage:10248/prodoc.pdf"}}};
test("clasifica los 17 archivos del comité ASL2 sin repetir destinos",()=>{
 const names=["Designación representantes MIDAGRI CDP.pdf","Carta Designación de Representantes FAO - Comité Directivo.pdf","Designación ARAU GOREU.pdf","OFICIO Nº3423-2023-GRU-GR-GGR-ARAU-UCAYALI.pdf","Oficio 232-2023-GRL-GGR-GRAM_Designacion Loreto ASL2.pdf","Designan nuevos representantes GORE Loreto.pdf","Designación Viceministro y DN a FAO Ago2026.pdf","Designación Viceministro y DN Ago-2026.pdf","Designan repres MIDAGRI-SERFOR Ene 2025.pdf","Miembros del Comité.pdf","Acta de la I Sesión del Comité Directivo 150823docx.pdf","Acta de la II Sesión del Comité Directivo 201223.pdf","Acta de la III Sesión del Comité Directivo 171024.pdf","Acta de la IV Sesión del Comité Directivo 10.12.24.pdf","Acta de la V Sesión del Comité Directivo firmada.pdf","Acta de la VI Sesión Comité Directivo 22.12.25.pdf","PPT III Sesión Comité Directivo 17.10.2024.pdf"];
 const slots=evidenceSlots(record), keys=names.map(n=>suggestSlot(n,slots));
 for(let i=0;i<10;i++)assert.equal(keys[i],"III. Gobernanza|directivo|designacion|cdp-designacion-"+(i+1),names[i]);
 for(let i=0;i<6;i++)assert.equal(keys[10+i],"III. Gobernanza|directivo|sesion|cdp-"+dates[i]+"|acta",names[10+i]);
 assert.equal(keys[16],"III. Gobernanza|directivo|sesion|cdp-2024-10-17|materiales");
 assert.equal(new Set(keys).size,17);
});
test("no sugiere destinos ambiguos y distingue formatos de un mismo documento",()=>{
 const slots=evidenceSlots(record);
 assert.equal(suggestSlot("sin identificar.pdf",slots),"");
 assert.equal(evidenceStem("Apéndice F.pdf"),evidenceStem("Apéndice F.docx"));
 assert.equal(slots.find(s=>s.key==="I. Indicadores|1|evidencia").occupied,true);
});
