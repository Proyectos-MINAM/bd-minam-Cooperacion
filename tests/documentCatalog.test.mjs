import { test } from "node:test";
import assert from "node:assert/strict";
import { migrateDocumentCatalog, baseDocumentCatalog, planningDocumentCatalog, countWords } from "../src/modules/execution/application/documentCatalog.ts";

const fixture = id => ({
  projectId:id,
  baseDocuments:[
    {document:"Documento de Proyecto (PRODOC) y anexos",date:"2024-04-01",comments:"Original"},
    {document:"Documento sin equivalencia",date:"2024-04-02",comments:"Histórico"}
  ],
  planningInstruments:[
    {instrument:"Plan multianual",approvalDate:"2024-05-01",comments:"Antiguo"},
    {instrument:"Plan de gestión de riesgos",approvalDate:"2024-06-01",comments:Array(21).fill("palabra").join(" ")},
    {instrument:"Matriz de resultados",approvalDate:"2024-06-05",comments:"No eliminar"}
  ],
  documentLinks:{"II. Documentos base|0":"https://example.com/prodoc","II. Documentos base|1":"https://example.com/history","IV. Planificación|0":"https://example.com/plan","II. Documentos base|99":"https://example.com/orphan"},
  documentAttachments:{"IV. Planificación|1":{name:"riesgos.pdf",data:"data:application/pdf;base64,TEST"}}
});

test("todos los proyectos reciben el catálogo fijo y ordenado sin compartir datos",()=>{
  const a=migrateDocumentCatalog(fixture("a"));
  const b=migrateDocumentCatalog(fixture("b"));
  assert.deepEqual(a.baseDocuments.map(x=>x.document),baseDocumentCatalog);
  assert.deepEqual(a.planningInstruments.map(x=>x.instrument),planningDocumentCatalog);
  assert.equal(a.baseDocuments.length,10);
  assert.equal(a.planningInstruments.length,14);
  assert.equal(new Set(a.planningInstruments.map(x=>x.catalogId)).size,14);
  a.baseDocuments[0].date="2025-01-01";
  assert.equal(b.baseDocuments[0].date,"Pendiente");
});
test("la migración conserva referencias, fechas antiguas, sumillas extensas y documentos sin equivalencia",()=>{
  const r=migrateDocumentCatalog(fixture("a"));
  assert.equal(r.baseDocuments[4].date,"2024-04-01");
  assert.equal(r.documentLinks["II. Documentos base|4"],"https://example.com/prodoc");
  assert.equal(r.documentLinks[r.historicalBaseDocuments[0].evidenceKey],"https://example.com/history");
  assert.equal(r.documentLinks["II. Documentos base|historico-sin-registro|99"],"https://example.com/orphan");
  assert.equal(r.planningInstruments[1].approvalDate,"2024-05-01");
  assert.equal(r.planningInstruments[1].directorApprovalDate,"Pendiente");
  assert.equal(r.planningInstruments[1].committeeApprovalDate,"Pendiente");
  assert.equal(r.documentLinks["IV. Planificación|1"],"https://example.com/plan");
  assert.equal(r.documentAttachments["IV. Planificación|8"].name,"riesgos.pdf");
  assert.equal(r.planningInstruments[8].comments,"");
  assert.equal(countWords(r.planningInstruments[8].legacyComments),21);
  assert.equal(r.historicalPlanningInstruments[0].instrument,"Matriz de resultados");
  assert.equal(r.planningInstruments[11].approvalDate,"Pendiente");
  const snapshot=structuredClone(r);
  assert.deepEqual(migrateDocumentCatalog(r),snapshot);
});
test("contador de sumilla ignora espacios y saltos de línea",()=>{
  assert.equal(countWords("  una\n  segunda\t tercera  "),3);
  assert.equal(countWords(""),0);
});
