import type {ProjectDocument} from "../domain/Document";
// A reviewed catalog selection is authoritative; legacy names may be classified only without a known type.
const groupByType:Record<string,string>={
 "Nota Conceptual / PIF":"pif","Documento del proyecto aprobado por el Director Ejecutivo FMAM (CEO Endorsement)":"ceo-approval","PRODOC y Anexos Oficiales":"prodoc",
 "Carta de Intención":"carta-intencion","Carta de Cofinanciamiento País":"carta-cofin","Carta de Desembolso PPG":"carta-ppg","Carta de Endoso del Punto Focal Operativo GEF":"carta-endoso","Carta de primer desembolso del proyecto":"first-disbursement","Convenio Interinstitucional":"convenios",
 "Plan Operativo (Multianual/Anual)":"poa","Plan de Adquisición y Contrataciones (PAC)":"pac","Manual Operativo del Proyecto (MOP)":"instrumentos-operativos","Plan de Género y Salvaguardas":"instrumentos-operativos","Acta de Comité Directivo":"instrumentos-operativos","Revisión Sustantiva":"supervision",
 "Reporte Financiero Trimestral":"reporte-financiero","Reporte Combinado de Gastos (CDR)":"cdr","Contratación de Servicios":"servicios","Adquisición de Bienes":"bienes","Informe de Gestión":"supervision","Informe de Medio Término (MTR)":"supervision","Informe de Implementación (PIR)":"supervision","Auditoría Financiera":"supervision","Informe de Evaluación Final":"supervision","Taller de Inicio / Término":"evidencias","Misión de Campo":"evidencias","Documento de Cierre del Proyecto":"cierre","Otros documentos":"other"
};
export function reviewedGroup(type:string):string|undefined{return groupByType[type];}
export function levelOneDocuments(docs:ProjectDocument[],includeHistory:boolean,search:string){
 const replaced=new Set(docs.map(d=>d.replacesId).filter(Boolean));
 const visible=docs.filter(d=>!d.type.startsWith("Nivel 2 |")&&!d.type.startsWith("Nivel 3 |")&&(includeHistory||!replaced.has(d.id))&&(d.name+" "+d.type).toLocaleLowerCase("es").includes(search.toLocaleLowerCase("es").trim()));
 return {visible,replaced};
}
