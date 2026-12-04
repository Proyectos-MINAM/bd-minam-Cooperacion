import type { ProjectExecutionRecord, ExecutionInceptionWorkshopRow, ExecutionClosureItem, ExecutionQuarterlyPhysicalFinancial, ExecutionPirSummary } from "../domain/ExecutionRecord";

export const workshopCatalog = ["Fecha(s) de realización","Agenda","Documento Informe del Taller","Registro fotográfico y/o audiovisual"] as const;
export const closureCatalog = [
  ["1","Acta del Comité Directivo que aprueba el inicio del proceso de cierre administrativo y financiero"],
  ["2","Fecha de inicio del proceso de cierre"],["3","Fecha de finalización del proceso de cierre"],
  ["4.a","Acervo documentario — Administrativo"],["4.b","Acervo documentario — Técnico"],["4.c","Acervo documentario — Financiero"],
  ["5","Inventario de bienes adquiridos con recursos FMAM"],["6.1","Transferencia de bienes — Acta"],["6.2","Transferencia de bienes — Convenio"],
  ["7","Informe final de cierre"],["8","Aprobación de la Agencia implementadora FMAM"],["9","Aprobación FMAM del cierre"]
] as const;
export const trackingCatalog = [
  {id:"1",label:"Período del PIR año 1 (AAAA)",field:"pirPeriod"},
  {id:"2",label:"Primer desembolso: fecha y evidencia",field:"firstDisbursement",key:"IX. Monitoreo|primer-desembolso"},
  {id:"3",label:"Fecha real de inicio de ejecución",field:"actualExecutionStart"},
  {id:"4.a",label:"MTR — Fecha prevista",field:"mtrPlannedDate"},
  {id:"4.b",label:"MTR — Fecha real de realización",field:"mtrActualDate"},
  {id:"4.c",label:"MTR — Informe final",field:"mtrFinalReport",key:"IX. Monitoreo|mtr-informe"},
  {id:"5.a",label:"Finalización operativa — Fecha prevista",field:"operationalCompletionPlanned"},
  {id:"5.b",label:"Finalización operativa — Fecha real",field:"operationalCompletionActual"},
  {id:"5.c",label:"Finalización operativa — Informe final",field:"operationalFinalReport",key:"IX. Monitoreo|fin-operativo"},
  {id:"6.a",label:"Evaluación final — Fecha prevista",field:"terminalPlannedDate"},
  {id:"6.b",label:"Evaluación final — Fecha real de finalización",field:"terminalActualDate"},
  {id:"6.c",label:"Evaluación final — Informe final",field:"terminalFinalReport",key:"IX. Monitoreo|evaluacion-final"},
] as const;
export const trackingValue=(pir:ExecutionPirSummary,field:keyof ExecutionPirSummary)=>String(pir[field]||"Pendiente");
const iso=(s?:string)=>s?.match(/\b\d{4}-\d{2}-\d{2}\b/)?.[0]||"Pendiente";
const reportRef=(s?:string)=>s?.replace(/\b\d{4}-\d{2}-\d{2}\b/,"").replace(/^\s*\(|\)\s*$/g,"").trim()||"Pendiente";
const blank="Pendiente";

/** Keep original arrays/evidence in explicit historical storage; canonical entries use stable keys. */
export function migrateOgcaiSheet(r:ProjectExecutionRecord):ProjectExecutionRecord {
  if(r.ogcaiSheetVersion===1)return r;
  const workshop=r.inceptionWorkshop.map((row,i)=>({...row,evidenceKey:row.evidenceKey||"VIII. Taller de inicio|"+i}));
  r.historicalWorkshop=workshop;
  const findWorkshop=(pattern:RegExp)=>workshop.find(x=>pattern.test(x.aspect));
  const combined=findWorkshop(/^Programación del taller/i);
  const agenda=findWorkshop(/^Agenda$/i);
  const report=findWorkshop(/^(Documento Informe del Taller|Informe del taller de inicio)$/i);
  const media=findWorkshop(/^Registro fotográfico/i);
  const date=findWorkshop(/^Fecha\(s\) de realización$/i);
  r.inceptionWorkshop=workshopCatalog.map((aspect,i):ExecutionInceptionWorkshopRow=>{
    const source=[date,agenda,report,media][i];
    // A scheduled date is not proof that an event occurred; preserve the combined row historically.
    return {aspect,date:source?.date||blank,comment:source?.comment||(i===1&&combined?"Consultar programación histórica del taller.":""),evidenceKey:source?.evidenceKey||"VIII. Taller de inicio|catalogo|"+(i+1)};
  });
  const physical=r.monitoring.quarterlyPhysicalFinancial.map((row,i)=>({...row,evidenceKey:row.evidenceKey||"IX. Monitoreo|fisico|"+i}));
  r.historicalPhysicalReports=physical;
  r.monitoring.quarterlyPhysicalFinancial=(["UO","OGCAI"] as const).flatMap(source=>Array.from({length:5},(_,i):ExecutionQuarterlyPhysicalFinancial=>{
    const reportLabel=i===4?"Informe de ejecución anual":(source==="UO"?"Reporte":"Informe")+" de ejecución trimestral "+(i+1);
    const existing=physical.find(x=>x.source===source&&(x.reportLabel.toLowerCase()===reportLabel.toLowerCase()||x.reportLabel.toLowerCase()===reportLabel.toLowerCase()+" - uo"));
    return {...(existing||{periodReported:"",issuesAndActions:"",alertsRequiringAttention:""}),source,reportLabel,evidenceKey:existing?.evidenceKey||"IX. Monitoreo|fisico|catalogo|"+source+"|"+(i+1)};
  }));
  const pir=r.monitoring.pir;
  pir.mtrActualDate=iso(pir.mtrActualDateAndReport);
  pir.mtrFinalReport=reportRef(pir.mtrActualDateAndReport);
  pir.terminalActualDate=blank;
  pir.terminalPlannedDate=blank;
  pir.operationalFinalReport=r.closure.operationalCompletionReport||blank;
  pir.terminalFinalReport=reportRef(pir.terminalEvaluation);
  pir.trackingComments={};
  const closing=r.closure.items.map((row,i)=>({...row,evidenceKey:row.evidenceKey||"XIII. Cierre|"+i}));
  r.historicalClosure=closing;
  r.closure.items=closureCatalog.map(([number,aspect]):ExecutionClosureItem=>{
    const existing=closing.find(x=>x.aspect===aspect)||(number==="5"?closing.find(x=>/^Inventario detallado de bienes/i.test(x.aspect)):undefined);
    return {aspect,comments:existing?.comments||"",date:existing?.date||blank,evidenceKey:existing?.evidenceKey||"XIII. Cierre|catalogo|"+number};
  });
  r.validation.preparedComments||="";
  r.validation.reviewedComments||="";
  r.ogcaiSheetVersion=1;
  return r;
}
