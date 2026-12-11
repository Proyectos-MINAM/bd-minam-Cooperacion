export const documentTypes = [
 "Nota Conceptual / PIF",
 "Documento del proyecto aprobado por el Director Ejecutivo FMAM (CEO Endorsement)",
 "PRODOC y Anexos Oficiales",
 "Carta de Intención",
 "Carta de Cofinanciamiento País",
 "Carta de Desembolso PPG",
 "Carta de Endoso del Punto Focal Operativo GEF",
 "Carta de primer desembolso del proyecto",
 "Convenio Interinstitucional",
 "Plan Operativo (Multianual/Anual)",
 "Plan de Adquisición y Contrataciones (PAC)",
 "Manual Operativo del Proyecto (MOP)",
 "Plan de Género y Salvaguardas",
 "Acta de Comité Directivo",
 "Revisión Sustantiva",
 "Reporte Financiero Trimestral",
 "Reporte Combinado de Gastos (CDR)",
 "Contratación de Servicios",
 "Adquisición de Bienes",
 "Informe de Gestión",
 "Informe de Medio Término (MTR)",
 "Informe de Implementación (PIR)",
 "Auditoría Financiera",
 "Informe de Evaluación Final",
 "Taller de Inicio / Término",
 "Misión de Campo",
 "Documento de Cierre del Proyecto",
 "Otros documentos"
] as const;
export function classifyDocument(name:string):string {
 const t=name.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
 if(/ceo[ _-]*endorsement/.test(t))return documentTypes[1];
 if(/prodoc|apendice|annex[ _-]*a2|anexo[ _-]*a2/.test(t))return documentTypes[2];
 if(/cofinanc|cofinancing/.test(t))return documentTypes[4];
 if(/endoso/.test(t))return documentTypes[6];
 if(/primer[ _-]*desembolso/.test(t))return documentTypes[7];
 if(/convenio|adenda|\bad[ _-]*cip\b|\bopa\b|acuerdo/.test(t))return documentTypes[8];
 if(/projectimplementationreport|project implementation report|\bpir\b/.test(t))return documentTypes[21];
 return "Otros documentos";
}
