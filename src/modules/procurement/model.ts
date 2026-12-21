export type Stage = { title: string; inputs: string[] };
export type ProcurementAttachment = {name:string;path:string};
export type StageValue = { status: string; date: string; evidence: string; notes: string; attachments?:ProcurementAttachment[];details?:Record<string,string>[] };
export type Process = { id: string; name: string; stages: Record<string, StageValue> };
export type Alert = { description: string; responsible: string; status: string };
export type ProcurementRecord = {
  identification: Record<string, string>;
  staff: Process[];
  goods: Process[];
  alerts: Alert[];
  validation: Record<string, string>;
};
export const identityRows = [
  ["Nombre del proyecto", "Código GEF / ID del proyecto"],
  ["Agencia implementadora GEF", "Entidad ejecutora"],
  ["Entidad de apoyo a MINAM (de corresponder)", "Unidad Orgánica Encargada (UOE)"],
  ["Director Nacional del Proyecto (DNP)", "Punto Focal Operativo GEF"],
  ["Fecha de inicio de ejecución", "Fecha prevista de finalización operativa"],
  ["Fecha prevista de cierre formal", "Presupuesto total / aporte GEF"],
];
export const scopeFields = ["Sector / dirección responsable", "Objetivo general", "Objetivos específicos / componentes", "Ubicación / ámbito geográfico", "Estado general del proyecto", "Fecha de actualización de la ficha"];
export const validationRows = [["Elaborado por / cargo", "Fecha de elaboración"], ["Revisado por / cargo", "Fecha de revisión"], ["Firma / visto bueno"]];
const tdrInputs = (staff: boolean) => [
  "Documento del proyecto aprobado por el Director Ejecutivo FMAM",
  "Documento de proyecto y anexos (PRODOC) entre MINAM (Entidad Nacional Ejecutora) y la Agencia implementadora FMAM",
  "Convenio entre MINAM y Agencia implementadora FMAM",
  "Convenio entre MINAM y Entidad de apoyo a la ejecución",
  "Convenio entre MINAM y Entidad ejecutora",
  "Carta FMAM Primer desembolso",
  "POA aprobado por Comité Directivo",
  "Plan de Adquisiciones y Contrataciones aprobado por Comité Directivo",
  "Documento que sustenta aprobaciones o validaciones de los TDR:",
  "Aprobación del Director Nacional del Proyecto (DNP)",
  ...(staff ? ["Validación del Punto Focal Operativo (PFO) FMAM"] : []),
  "Derivación del Viceministerio correspondiente",
  "Derivación de Secretaría General",
  "Registro de los TDR por OGCAI",
];
const common: Stage[] = [
  {title:"Elaboración y aprobación de bases",inputs:["Documento de aprobación de las bases por el DNP"]},
  {title:"Publicación de la Convocatoria",inputs:["Enlace de la convocatoria publicada"]},
  {title:"Invitación a presentación de propuestas",inputs:["Documentación de la invitación"]},
  {title:"Propuestas",inputs:["Cartas de presentación y documentos de las propuestas"]},
  {title:"Evaluación",inputs:["Documentación de la evaluación de propuestas"]},
  {title:"Resultado final y publicación de resultados",inputs:["Documentación de la adjudicación y enlace de la publicación de resultados"]},
  {title:"Contratación",inputs:["Documentación de la contratación","Contrato suscrito y anexos"]},
  {title:"Adendas",inputs:["Documentación de la adenda","Documentos de sustento","Adenda suscrita y anexos"]},
  {title:"Comunicación del contrato suscrito",inputs:["Documentos de comunicación a la UOE, DNP, OGCAI, PFO GEF"]},
];
export const staffStages: Stage[] = [
  {title:"TDR del equipo clave validados y aprobados",inputs:tdrInputs(true)},
  {title:"Designación del Comité evaluador",inputs:["Documento de designación del DNP","Como parte del Comité evaluador estarán el PFO FMAM y el DNP (o la persona que el DNP designe)"]},
  ...common,
  {title:"Ficha individual del contratado",inputs:["Ficha del contratado (fecha de vigencia del contrato, fecha de inicio del servicio, informes)","Adjuntar documentación de sustento"]},
  {title:"Registro de servicio culminado",inputs:["Registro y comunicación de servicio culminado y calificación del servicio brindado: culminado a satisfacción, regular, malo"]},
];
export const goodsStages: Stage[] = [
  {title:"Términos de referencia (TDR) o especificaciones técnicas del servicio o bien",inputs:tdrInputs(false)},
  {title:"Comité evaluador",inputs:["Documento de designación del Comité evaluador por DNP","Documento de designación del Comité permanente"]},
  ...common,
  {title:"Ficha individual del contratado",inputs:["Ficha del contratado (fecha de vigencia del contrato, fecha de inicio del servicio, cronograma de entregables, plazos de observaciones, plazos de levantamiento de observaciones, documentos de aprobación de entregables por Especialista y DNP, documento de conformidad de pago, revisión previa, penalidades, devengado, pago, custodia de los entregables — acervo documentario)","Adjuntar documentación de sustento"]},
  {title:"Registro de servicio culminado",inputs:["Registro y comunicación de servicio culminado"]},
  {title:"Calificación de la calidad del servicio brindado",inputs:["Documento de calificación de la calidad del servicio brindado por el contratado o proveedor (satisfactorio, regular, insatisfactorio)"]},
];
export const blankStage = (): StageValue => ({status:"",date:"",evidence:"",notes:""});
export const structuredStageFields=(title:string):string[]=>{
  if(title==="Contratación")return ["Número de contrato","Contratado / proveedor","Fecha de suscripción","Monto","Fecha de inicio","Fecha de fin"];
  if(title==="Adendas")return ["Número de adenda","Fecha de suscripción","Motivo","Monto adicional","Nueva fecha de fin"];
  if(title==="Ficha individual del contratado")return ["Entregable / informe","Fecha prevista","Fecha de entrega","Fecha de observaciones","Fecha de subsanación","Fecha de aprobación","Conformidad de pago","Penalidades","Devengado / pago","Custodia documental"];
  if(title==="Registro de servicio culminado")return ["Fecha de culminación","Comunicación de cierre","Calificación"];
  if(title==="Calificación de la calidad del servicio brindado")return ["Calificación","Fecha de calificación","Responsable"];
  return [];
};
export const blankProcess = (id: string): Process => ({id,name:"",stages:{}});
export const blankAlert = (): Alert => ({description:"",responsible:"",status:""});
export const blankRecord = (): ProcurementRecord => ({
  identification:{}, staff:[blankProcess("staff-1")], goods:[blankProcess("goods-1")],
  alerts:[blankAlert(),blankAlert(),blankAlert()], validation:{},
});
export const sections = {
  identification:"I. Identificación general del proyecto",
  staff:"II. Contratación del personal de la Unidad de Gestión del Proyecto (UGP)",
  goods:"III. Otras contrataciones de bienes y servicios del Proyecto",
  alerts:"IV. Alertas, decisiones y acciones de seguimiento",
  validation:"XIII. Registro y validación de la ficha",
} as const;
export type Section = keyof typeof sections;
export function evidenceLinks(value: string) {
  return value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean).map(s=> {
    try { const url=new URL(s); return url.protocol==="https:"||url.protocol==="http:" ? url.href : null; }
    catch { return null; }
  }).filter((s):s is string=>s!==null);
}
