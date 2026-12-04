import { test } from "node:test";
import assert from "node:assert/strict";
import { migrateOgcaiSheet, workshopCatalog, closureCatalog, trackingCatalog } from "../src/modules/execution/application/ogcaiSheet.ts";
import { visibleSections } from "../src/modules/execution/application/visibleSections.ts";

const fixture=()=>({
  inceptionWorkshop:[
    {aspect:"Programación del taller (Agenda, Lugar, Fecha(s), Modalidad)",date:"2024-01-01",comment:"Programada"},
    {aspect:"Registro fotográfico y/o audiovisual",date:"2024-02-01",comment:"Multimedia"},
    {aspect:"Informe del taller de inicio",date:"2024-02-02",comment:"Informe"},
    {aspect:"TDR del consultor",date:"2024-01-01",comment:"Histórico"}
  ],
  monitoring:{
    pir:{mtrActualDateAndReport:"2024-03-01 (Informe MTR)",terminalEvaluation:"2025-01-01 (Informe TE)",closurePlanned:"2025-12-31"},
    quarterlyPhysicalFinancial:[
      {source:"UO",reportLabel:"Reporte de ejecución trimestral 1 - UO",periodReported:"Q1 2024",issuesAndActions:"Problema",alertsRequiringAttention:"Alerta"},
      {source:"OGCAI",reportLabel:"Informe consolidado OGCAI 1",periodReported:"Semestre II",issuesAndActions:"Histórico",alertsRequiringAttention:""}
    ]
  },
  closure:{operationalCompletionReport:"Informe operativo",items:[{aspect:closureCatalog[0][1],comments:"Acta original"},{aspect:"Documentación de transferencia de bienes (actas, acuerdos y entidad destinataria)",comments:"Histórico"}]},
  validation:{approvalSignature:"Visto bueno previo"},
  documentLinks:{"VIII. Taller de inicio|0":"https://example.com/programacion","IX. Monitoreo|fisico|1":"https://example.com/historico"},
  documentAttachments:{"VIII. Taller de inicio|2":{name:"informe.pdf",data:"pdf"},"XIII. Cierre|1":{name:"transferencia.pdf",data:"pdf"}}
});
test("estructura oficial: ocho secciones, cuatro puntos, diez reportes y nueve puntos de cierre desagregados",()=>{
  const r=migrateOgcaiSheet(fixture());
  assert.equal(visibleSections.length,8);
  assert.deepEqual(r.inceptionWorkshop.map(x=>x.aspect),workshopCatalog);
  assert.equal(r.monitoring.quarterlyPhysicalFinancial.filter(x=>x.source==="UO").length,5);
  assert.equal(r.monitoring.quarterlyPhysicalFinancial.filter(x=>x.source==="OGCAI").length,5);
  assert.deepEqual(r.closure.items.map(x=>x.aspect),closureCatalog.map(x=>x[1]));
  assert.equal(trackingCatalog.length,12);
});
test("migración conserva evidencias, separa informes y no presume fechas ni aprobaciones",()=>{
  const r=migrateOgcaiSheet(fixture());
  assert.equal(r.inceptionWorkshop[0].date,"Pendiente");
  assert.equal(r.inceptionWorkshop[2].evidenceKey,"VIII. Taller de inicio|2");
  assert.equal(r.documentAttachments[r.inceptionWorkshop[2].evidenceKey].name,"informe.pdf");
  assert.equal(r.historicalWorkshop.length,4);
  assert.equal(r.documentLinks[r.historicalWorkshop[0].evidenceKey],"https://example.com/programacion");
  assert.equal(r.monitoring.pir.mtrActualDate,"2024-03-01");
  assert.equal(r.monitoring.pir.mtrFinalReport,"Informe MTR");
  assert.equal(r.monitoring.pir.terminalActualDate,"Pendiente");
  assert.equal(r.monitoring.pir.terminalPlannedDate,"Pendiente");
  assert.equal(r.monitoring.pir.terminalFinalReport,"Informe TE");
  assert.equal(r.monitoring.quarterlyPhysicalFinancial[0].evidenceKey,"IX. Monitoreo|fisico|0");
  assert.equal(r.monitoring.quarterlyPhysicalFinancial[5].periodReported,"");
  assert.equal(r.historicalPhysicalReports[1].periodReported,"Semestre II");
  assert.equal(r.closure.items[7].comments,"");
  assert.equal(r.documentAttachments[r.historicalClosure[1].evidenceKey].name,"transferencia.pdf");
  assert.equal(r.validation.approvalSignature,"Visto bueno previo");
  assert.equal(r.documentAttachments["XIV. Validación|firma-elaboracion"],undefined);
  const previous=structuredClone(r);
  assert.deepEqual(migrateOgcaiSheet(r),previous);
});
