import test from "node:test";
import assert from "node:assert/strict";
import {classifyDocument,documentTypes} from "../src/modules/documents/application/documentClassification.ts";
test("clasifica aprobaciones, cartas de endoso y desembolsos sin confundirlos",()=>{
 assert.equal(classifyDocument("CEOEndorsement ASL2.pdf"),documentTypes[1]);
 assert.equal(classifyDocument("Carta de Endoso del Punto Focal Operativo GEF.pdf"),documentTypes[6]);
 assert.equal(classifyDocument("Carta FMAM Primer desembolso Proy ASL2.pdf"),documentTypes[7]);
});
test("clasifica originales y anexos del expediente ASL2",()=>{
 const cases=[
  ["PRODOC ASL2 MINAM FAO firmado 03.08.2022.pdf",2],
  ["Apéndice-J_Plan de Pueblos Indigenas.docx",2],
  ["Annex A2 Budget ASL2 Peru 05.05.21_ESPAÑOL(1).xlsx",2],
  ["Cofinancingletter_MINAM 13Apr2021.pdf",4],
  ["CARTA DE COFINANCIAMIENTO IIAP Proy ASL2.pdf",4],
  ["2021027 AD CIP Minam - Profonanpe_GEF7.pdf",8],
  ["CONVENIO ESPECIFCO MINAM PROFONANPE PROY ASL2 FIRMADO.pdf",8],
  ["GCP-PER-052-GFF OPA firmado para ASL2.pdf",8],
  ["Excel ProjectImplementationReportPIR_GEFID102482026PIRFAOPeru.xlsx",21],
  ["c6acec45-ff90-e911-a833-000d3a375590_3rd PIR (2).pdf",21]
 ];for(const [name,index] of cases)assert.equal(classifyDocument(name),documentTypes[index],name);
});
