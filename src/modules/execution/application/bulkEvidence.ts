import type {ProjectExecutionRecord} from "../domain/ExecutionRecord";
import {evidenceKinds,governanceSessionKey,governanceDesignationKey} from "./governanceDocuments.ts";
import {pirDocumentKey} from "./executionDocumentKeys.ts";
import {trackingCatalog} from "./ogcaiSheet.ts";
import {financialEvidenceKey} from "./financialExecution.ts";
export type EvidenceSlot={key:string;label:string;hint:string;session?:string;kind?:string;occupied:boolean};
export const normalize=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\.(pdf|docx|xlsx|pptx)$/i,"").replace(/[^a-z0-9]+/g," ").trim();
export const evidenceStem=(s:string)=>normalize(s);
export function evidenceSlots(r:ProjectExecutionRecord):EvidenceSlot[]{
 const slots:EvidenceSlot[]=[];
 const add=(key:string,label:string,hint=label,session?:string,kind?:string)=>{
  if(!key||slots.some(x=>x.key===key))return;
  const idx=key.startsWith("II. Documentos base|")?Number(key.split("|")[1]):-1;
  slots.push({key,label,hint,session,kind,occupied:!!(r.documentAttachments?.[key]||r.documentLinks?.[key]||(idx>=0&&(r.baseDocuments[idx]?.attachment||r.baseDocuments[idx]?.documentUrl?.match(/^https?:/))))});
 };
 r.coreIndicators.forEach(i=>add("I. Indicadores|"+i.code+"|evidencia","Indicadores · "+i.componentOrIndicator));
 for(const k of ["directivo","tecnico","consultivo"] as const){
  const c=r.governance.committees?.[k];if(!c)continue;
  c.designationDocuments.forEach(d=>add(governanceDesignationKey(k,d.id),"Gobernanza · "+k+" · "+d.title,d.title));
  c.sessions.forEach(s=>evidenceKinds.forEach(e=>add(governanceSessionKey(k,s.id,e.key),"Gobernanza · "+k+" · "+s.name+" · "+s.date+" · "+e.label,s.name,s.date,e.key)));
 }
 r.baseDocuments.forEach((d,i)=>add("II. Documentos base|"+i,"Documentos base · "+d.document,d.document));
 r.planningInstruments.forEach((d,i)=>add("IV. Planificación|"+i,"Planificación · "+d.instrument,d.instrument));
 r.inceptionWorkshop.forEach((d,i)=>add(d.evidenceKey||"VIII. Taller de inicio|"+i,"Taller · "+d.aspect,d.aspect));
 trackingCatalog.forEach(d=>{if("key" in d)add(d.key,"Monitoreo · "+d.label,d.label);});
 r.monitoring.pir.pirDocuments.forEach(d=>add(pirDocumentKey(d.label),"Monitoreo · "+d.label,d.label));
 r.monitoring.quarterlyFinancial.forEach((d,i)=>{add("IX. Monitoreo|financiero|"+i,"Monitoreo · "+d.reportLabel,d.reportLabel);add("IX. Monitoreo|remision|"+i,"Monitoreo · Remisión · "+d.reportLabel);});
 r.monitoring.quarterlyPhysicalFinancial.forEach(d=>add(d.evidenceKey||"","Monitoreo · "+d.source+" · "+d.reportLabel));
 (r.monitoring.financialExecution||[]).forEach(y=>{
  y.rows.forEach(row=>{
   add(financialEvidenceKey(y.id,row.id,"verification"),"Ejecución financiera · "+(y.year??"Sin año")+" · "+row.label+" · Medio de verificación");
   add(financialEvidenceKey(y.id,row.id,"poa"),"Ejecución financiera · "+(y.year??"Sin año")+" · "+row.label+" · POA");
  });
  add("IX. Monitoreo|ejecucion-fisica|"+y.id,"Ejecución física · "+(y.year??"Sin año")+" · Medio de verificación");
 });
 r.closure.items.forEach((d,i)=>add(d.evidenceKey||"XIII. Cierre|"+i,"Cierre · "+d.aspect,d.aspect));
 add("XIV. Validación|firma-elaboracion","Validación · Firma de elaboración");
 add("XIV. Validación|firma-revision","Validación · Firma de revisión");
 return slots;
}
export function suggestSlot(name:string,slots:EvidenceSlot[]):string{
 const n=normalize(name);
 const kind=/\bacta\b/.test(n)?"acta":/\b(ppt|presentacion|materiales)\b/.test(n)?"materiales":/\bagenda\b/.test(n)?"agenda":/\bconvocatoria\b/.test(n)?"convocatoria":null;
 const roman=n.match(/\b(vi|iv|v|iii|ii|i)\s+sesion\b/)?.[1];
 const candidates=slots.filter(s=>{
  if(s.session&&kind===s.kind&&roman&&normalize(s.hint).startsWith(roman+" sesion")){
   if(/directiv/.test(n)&&!s.key.includes("|directivo|"))return false;
   return true;
  }
  return !s.session&&normalize(s.hint)===n;
 });
 if(candidates.length===1)return candidates[0].key;
 const aliases:Record<string,string>={"oficio 232 2023 grl ggr gram designacion loreto asl2":"oficio 232 2023 grl ggr gram designacion loreto asl2","designacion viceministro y dn a fao ago2026":"designacion minam ante fao carta d000054 2026 07 09 2026","designacion viceministro y dn ago 2026":"designacion minam ante programa regional asl carta d000094 2026 03 09 2026","designan repres midagri serfor ene 2025":"designacion representantes midagri serfor 03 01 2025","miembros del comite":"miembros del comite excel"};
 const exact=slots.filter(s=>!s.session&&normalize(s.hint)===aliases[n]);
 return exact.length===1?exact[0].key:"";
}
