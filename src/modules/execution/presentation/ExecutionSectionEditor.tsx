import {uploadDocument,listDocuments} from "../../documents/infrastructure/DocumentStorage";
import {validateEvidenceFile} from "../../documents/application/fileIntegrity";
import type {ProjectDocument} from "../../documents/domain/Document";
import {FilePreview} from "../../documents/presentation/FilePreview";
import {PrivatePdf} from "../../documents/presentation/PrivatePdf";
import { useEffect, useRef, useState } from "react";
import { FileText, Plus, X, Trash2 } from "lucide-react";
import type { ProjectExecutionRecord, ExecutionChangeControl } from "../domain/ExecutionRecord";
import { createPirPeriods } from "../application/pirPeriods";
import { pirDocumentKey, addendumDocumentKey } from "../application/executionDocumentKeys";
import { ExecutionDateField } from "./ExecutionDateField";
import { evidenceKinds, governanceSessionKey, governanceDesignationKey } from "../application/governanceDocuments";
import { visibleSectionLabel } from "../application/visibleSections";
import { countWords } from "../application/documentCatalog";
import { trackingCatalog, closureCatalog } from "../application/ogcaiSheet";
import {useUnsavedChanges} from "../../../core/unsavedChanges";
import {FinancialExecutionTables} from "./FinancialExecutionTables";
import {IndicatorExecutionTable} from "./IndicatorExecutionTable";
import {defaultIndicatorExecution,indicatorTitle,validateIndicatorExecution} from "../application/indicatorExecution";
import {validateFinancialYears} from "../application/financialExecution";
import type { GovernanceCommitteeKind } from "../domain/ExecutionRecord";
import {followupKind, type FollowupKind} from "../application/followupElements";

export const sectionTitles = {
  I:"Elementos para el seguimiento", II:"Documentos base", III:"Gobernanza y organización",
  IV:"Documentos de planificación y gestión", V:"Control integrado de cambios", VI:"Contratación del personal UGP",
  VII:"Contratación de bienes y servicios", VIII:"Taller de incepción", IX:"Monitoreo, reportes y evaluaciones",
  X:"Comunicaciones e identidad visual", XI:"Gestión de riesgos", XII:"Gestión del conocimiento",
  XIII:"Cierre administrativo y financiero", Alertas:"Alertas o asuntos pendientes", XIV:"Registro y validación de la ficha",
} as const;
export type SectionId = keyof typeof sectionTitles;
type Path = (string | number)[];
type Field = { key:string; label:string; kind?:"text"|"date"|"date-detail"|"multiline"|"select"; options?:string[]; required?:boolean; maxWords?:number };
type Doc = { key:string; label:string; url?:string; baseIndex?:number; legacyPath?:Path };
type Row = Record<string,unknown>;
type Attachment = {name:string;data:string};
type Props = { section:SectionId; focus?:string; focusLabel?:string; record:ProjectExecutionRecord; componentTitles?:readonly string[]; startYear:number; actor:string; today:string; onClose:()=>void; onSave:(record:ProjectExecutionRecord,actions:string[])=>Promise<boolean> };
const f=(key:string,label:string,kind:Field["kind"]="text",required=false):Field=>({key,label,kind,required});
const sel=(key:string,label:string,options:string[]):Field=>({key,label,kind:"select",options});
const t=(key:string,label:string)=>f(key,label,"multiline");
const d=(key:string,label:string)=>f(key,label,"date");
const statuses: Record<ExecutionChangeControl["currentStatus"],ExecutionChangeControl["currentStatus"][]> = {
  Solicitado:["En evaluación"],"En evaluación":["Aprobado","Rechazado"],Aprobado:["En implementación"],Rechazado:[],"En implementación":["Implementado"],Implementado:[],
};
const statusOptions=["Pendiente","En proceso","Atendido","N/A"];
const staffFields=[f("positionTitle","Cargo","text",true),f("contractedPerson","Persona contratada"),f("contractingEntity","Entidad contratante"),f("contractNumberAndDate","Número y fecha de contrato","date-detail"),d("contractStartDate","Inicio del contrato"),d("contractEndDate","Término del contrato"),
  d("tdrDnpDate","Fecha TDR DNP"),t("tdrDnpComments","Comentarios TDR DNP"),d("tdrPfoValidationDate","Fecha validación PFO"),t("tdrPfoComments","Comentarios PFO"),d("evalCommitteeDate","Fecha comité evaluador"),t("evalCommitteeComments","Comentarios comité"),d("basesApprovedDate","Fecha aprobación de bases"),t("basesApprovedComments","Comentarios bases"),d("callPublishedDate","Fecha convocatoria"),t("callPublishedComments","Comentarios convocatoria"),d("evalReportDate","Fecha informe de evaluación"),t("evalReportComments","Comentarios evaluación"),d("resultsPublishedDate","Fecha publicación de resultados"),t("resultsPublishedComments","Comentarios resultados"),t("comments","Comentarios del contrato")];
const goodsFields=[f("serviceName","Nombre de la contratación","text",true),sel("serviceType","Tipo",["Consultoría","Alimentación","Alojamiento","Pasajes, transporte","Producción de evento","Contratación de bienes","Equipos informáticos","Materiales comunicacionales (Merchandising)"]),f("contractingEntity","Entidad contratante"),f("contractDoc","Contrato / orden de servicio"),f("contractedSupplier","Proveedor"),d("contractStartDate","Inicio"),d("contractEndDate","Término"),f("serviceLocation","Lugar"),sel("modality","Modalidad",["Presencial","Virtual","Híbrido"]),d("tdrDnpDate","Fecha TDR DNP"),sel("tdrViceministry","Viceministerio",["VMDERN","VMGA","N/A"]),d("tdrViceministryDate","Fecha validación VM"),d("tdrOgcaiDate","Fecha registro OGCAI"),f("supervisionUnit","Unidad de supervisión"),f("supervisorName","Supervisor"),f("supervisorRole","Cargo del supervisor"),d("evalCommitteeDate","Fecha comité evaluador"),d("basesApprovedDate","Fecha aprobación bases"),d("callPublishedDate","Fecha convocatoria"),d("evalReportDate","Fecha informe"),d("resultsPublishedDate","Fecha resultados"),sel("receiptType","Comprobante",["Recibo por honorarios","Factura","N/A"]),f("sunatValidation","Validación SUNAT"),f("custodyUnit","Unidad de custodia"),t("comments","Comentarios")];
const addendumFields=[sel("type","Tipo",["Plazo","Monto","Obligaciones/Alcance","Mixta"]),d("approvalDate","Fecha de aprobación"),f("documentCode","Código de adenda","text",true),t("description","Descripción"),d("newEndDate","Nueva fecha de término"),f("additionalAmount","Monto adicional")];
const deliverableFields=[f("description","Entregable","text",true),d("deadline","Plazo"),f("approvedBy","Aprobado por"),d("approvalDate","Fecha de aprobación"),f("approvalDoc","Documento de aprobación"),f("digitalSignatureVerification","Verificación de firma"),f("paymentRequestedBy","Solicitante del pago"),d("paymentRequestDate","Fecha solicitud de pago"),f("paymentRequestDoc","Documento de pago"),f("amount","Monto"),f("paymentSignatureVerification","Verificación firma de pago"),sel("paymentStatus","Situación",["Pagado","Pendiente","N/A"])];
const indicatorFields=[f("componentOrIndicator","Indicador","multiline",true),t("targets","Indicadores y metas")];
const componentFields=[f("componentOrIndicator","Componente","multiline",true),t("results","Resultados")];
const baseFields=[f("document","Documento","text",true),d("date","Fecha"),t("comments","Comentarios")];
const milestoneFields=[f("milestone","Hito / actividad","text",true),d("dateOrStatus","Fecha"),t("comments","Comentarios")];
const get=(root:unknown,path:Path):unknown=>path.reduce<unknown>((obj,key)=>obj==null?undefined:(obj as Record<string|number,unknown>)[key],root);
const asRow=(root:unknown,path:Path)=>get(root,path) as Row|undefined;
const asRows=(root:unknown,path:Path)=>(get(root,path) as Row[]|undefined)||[];
const put=(root:unknown,path:Path,value:unknown)=>{const parent=get(root,path.slice(0,-1)) as Record<string|number,unknown>;parent[path[path.length-1]]=value;};
const txt=(v:unknown)=>String(v??"");
const blank=(fields:Field[],defaults:Row={}):Row=>({...Object.fromEntries(fields.map(x=>[x.key,x.options?.[0]??""])),...defaults});
const nextNumber=(rows:Row[],key="number")=>Math.max(0,...rows.map(row=>Number(row[key])||0))+1;
const uuid=()=>crypto.randomUUID();


export function ExecutionSectionEditor({section,focus,focusLabel,record,componentTitles=[],startYear,actor,today,onClose,onSave}:Props) {
  const [draft,setDraft]=useState(()=>structuredClone(record));
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const [pendingFiles,setPendingFiles]=useState<Record<string,File>>({});
  const [available,setAvailable]=useState<{key:string;docs:ProjectDocument[]}|null>(null);
  const [previewKey,setPreviewKey]=useState<string|null>(null);
  const [confirmClose,setConfirmClose]=useState(false);
  const [changes,setChanges]=useState<Record<string,{path?:Path;label:string}>>({});
  const dialog=useRef<HTMLDivElement>(null);
  const changed=JSON.stringify(draft)!==JSON.stringify(record);
  useUnsavedChanges(changed||busy);
  useEffect(()=>{const last=document.activeElement as HTMLElement|null;const previousOverflow=document.body.style.overflow;document.body.style.overflow="hidden";dialog.current?.focus();return()=>{document.body.style.overflow=previousOverflow;last?.focus();};},[]);
  const update=(path:Path,value:unknown,label?:string)=>{setDraft(prev=>{const next=structuredClone(prev);put(next,path,value);return next;});if(label)setChanges(prev=>({...prev,[JSON.stringify(path)]:{path,label}}));setError("");};
  const add=(path:Path,row:Row,label="Nuevo registro")=>update(path,[...asRows(draft,path),row],label);
  const close=()=>{if(busy)return;changed?setConfirmClose(true):onClose();};
  const fields=(path:Path,items:Field[],recordName:string=sectionTitles[section])=>{
    const row=asRow(draft,path)||{};
    return <div className="execution-section-fields">{items.filter(item=>!row.catalogId||!["document","instrument"].includes(item.key)).map(item=>{
      const value=txt(row[item.key]);
      const onChange=(value:string)=>{if(path[0]==="coreIndicators"&&!row.kind){const original=draft.coreIndicators[Number(path[1])];if(original)update([...path,"kind"],followupKind(original,componentTitles));}update([...path,item.key],value,recordName+" · "+item.label);};
      return <label key={item.key} className={item.kind==="multiline"?"execution-section-wide":""}><span>{item.label}{item.required?" *":""}</span>
        {item.kind==="date"||item.kind==="date-detail"?<ExecutionDateField value={value} onChange={onChange} label={item.label} required={item.required} combined={item.kind==="date-detail"}/>:item.kind==="select"?<select value={value} onChange={e=>onChange(e.target.value)} className="execution-field">{Array.from(new Set([value,...(item.options||[])])).map(v=><option key={v} value={v}>{v||"Seleccione"}</option>)}</select>:item.kind==="multiline"?<textarea className="execution-field" rows={3} value={value} required={item.required} onChange={e=>onChange(e.target.value)}/>:<input className="execution-field" value={value} required={item.required} type="text" onChange={e=>onChange(e.target.value)}/>}
        {item.maxWords!==undefined&&<small aria-live="polite" className={countWords(value)>item.maxWords?"execution-section-error":undefined}>{countWords(value)} / {item.maxWords} palabras</small>}
      </label>;
    })}</div>;
  };
  const doc=(item:Doc)=>{
    const base=item.baseIndex===undefined?undefined:draft.baseDocuments[item.baseIndex];
    const attachment=base?.attachment||draft.documentAttachments?.[item.key];
    const fallback=base?.documentUrl??item.url??"";
    const url=draft.documentLinks?.[item.key]??(/^https?:\/\//i.test(fallback)?fallback:"");
    const changeDoc=(next:{attachment?:Attachment|null;url?:string})=>{
      setDraft(prev=>{const copy=structuredClone(prev);if(next.attachment!==undefined){
        if(item.baseIndex!==undefined){
          if(next.attachment)copy.baseDocuments[item.baseIndex].attachment=next.attachment;
          else delete copy.baseDocuments[item.baseIndex].attachment;
          if(copy.documentAttachments)delete copy.documentAttachments[item.key];
        }else if(next.attachment)copy.documentAttachments={...copy.documentAttachments,[item.key]:next.attachment};
        else if(copy.documentAttachments)delete copy.documentAttachments[item.key];
      }
      if(next.url!==undefined){copy.documentLinks={...copy.documentLinks,[item.key]:next.url};
        if(item.baseIndex!==undefined)copy.baseDocuments[item.baseIndex].documentUrl=next.url;
        if(item.legacyPath)put(copy,item.legacyPath,next.url);
      }return copy;});
      setChanges(prev=>({...prev,["doc:"+item.key]:{label:(next.attachment===null?"Se quitó el archivo adjunto de: ":"Documento: ")+item.label}}));setError("");
    };
    return <div className="execution-section-document" key={item.key}>
      <div className="execution-section-document-title"><FileText size={16}/><strong>{item.label}</strong></div>
      {attachment?<><div className="execution-section-file-actions"><span>{attachment.name}</span><button type="button" className="execution-link-button" onClick={()=>setPreviewKey(previewKey===item.key?null:item.key)}>{previewKey===item.key?"Ocultar vista previa":"Ver archivo"}</button><button type="button" className="btn btn-secondary btn-sm execution-remove-attachment" disabled={busy} onClick={()=>{setPreviewKey(null);setPendingFiles(prev=>{const copy={...prev};delete copy[item.key];return copy;});changeDoc({attachment:null});}} aria-label={`Quitar archivo: ${item.label}`}><Trash2 size={14} aria-hidden="true"/> Quitar archivo</button></div>{attachment.data.startsWith("pending:")?<>{previewKey===item.key&&pendingFiles[item.key]&&<FilePreview blob={pendingFiles[item.key]} name={attachment.name}/>}<small>Archivo seleccionado; se registrará al guardar.</small></>:<PrivatePdf data={attachment.data} name={attachment.name} preview={previewKey===item.key}/> }</>:url&&/^https?:\/\//i.test(url)?<a href={url} target="_blank" rel="noopener noreferrer">Abrir documento vinculado</a>:<small>Sin archivo adjunto</small>}
      <div className="execution-section-file-actions"><button type="button" className="btn btn-secondary btn-sm" disabled={busy} onClick={async()=>{if(available?.key===item.key){setAvailable(null);return;}setBusy(true);try{const rows=await listDocuments(record.projectId);const replaced=new Set(rows.map(d=>d.replacesId));setAvailable({key:item.key,docs:rows.filter(d=>d.objectPath&&(d.type==="Nivel 2 | "+item.key||(!d.type.startsWith("Nivel 2 |")&&!d.type.startsWith("Nivel 3 |")&&!replaced.has(d.id))))});}catch(e){setError(e instanceof Error?e.message:"No se pudo consultar el expediente.");}finally{setBusy(false);}}}>{available?.key===item.key?"Cerrar archivos registrados":"Vincular archivo registrado"}</button></div>
      {available?.key===item.key&&<div className="execution-section-fields"><label><span>Seleccione evidencia existente del proyecto</span><select value="" disabled={busy} onChange={e=>{const row=available.docs.find(d=>d.id===e.target.value);if(row?.objectPath){changeDoc({attachment:{name:row.name,data:"storage:"+row.objectPath}});setAvailable(null);}}}><option value="">Seleccione un archivo</option>{available.docs.map(d=><option key={d.id} value={d.id}>{d.name} · {d.type.startsWith("Nivel 2 |")?"Seguimiento":"Documentos de respaldo"} · {new Date(d.uploadDate).toLocaleDateString("es-PE")}</option>)}</select></label>{!available.docs.length&&<small>Sin archivos disponibles para este destino.</small>}</div>}
      <div className="execution-section-fields"><label><span>{attachment?"Reemplazar archivo":"Adjuntar archivo"}</span><input className="execution-field" type="file" accept=".pdf,.docx,.xlsx" aria-label={`Adjuntar archivo: ${item.label}`} disabled={busy} onChange={async e=>{
        const file=e.target.files?.[0];e.target.value="";if(!file)return;
        if(!/\.(pdf|docx|xlsx)$/i.test(file.name)||file.size>50*1024*1024){setError("Seleccione un archivo PDF, DOCX o XLSX de hasta 50 MB.");return;}
        setBusy(true);try{await validateEvidenceFile(file,file.name);setPendingFiles(prev=>({...prev,[item.key]:file}));changeDoc({attachment:{name:file.name,data:"pending:"+item.key}});}catch(e){setError(e instanceof Error?e.message:"Archivo inválido.");}finally{setBusy(false);}
      }}/><small>Hasta 50 MB</small></label><label><span>Enlace al documento</span><input type="url" className="execution-field" value={url} placeholder="https://" onChange={e=>changeDoc({url:e.target.value})}/>{url&&<button type="button" className="execution-link-button" disabled={busy} onClick={()=>changeDoc({url:""})}>Quitar enlace</button>}</label></div>
    </div>;
  };
  const card=(title:string,body:React.ReactNode,key:string,compact=false)=><section className="execution-section-card" key={key}>{compact?<details className="execution-section-details"><summary>{title}</summary><div className="execution-section-details-body">{body}</div></details>:<><h4>{title}</h4>{body}</>}</section>;
  const list=(title:string,path:Path,items:Field[],name:(row:Row,index:number)=>string,documents?:(row:Row,index:number)=>Doc[],newRow?:(rows:Row[])=>Row,extra?:(row:Row,index:number)=>React.ReactNode,compact=false,filter?:(row:Row,index:number)=>boolean,addLabel?:string)=>{
    const rows=asRows(draft,path);
    const rowFocus=focus?.startsWith("row:")?Number(focus.slice(4)):undefined;
    const selected= rowFocus!==undefined && ["coreIndicators","baseDocuments","planningInstruments","inceptionWorkshop"].includes(String(path[0])) ? rowFocus:undefined;
    return <div className="execution-section-list"><h3>{title}</h3>{!rows.some((row,i)=>(selected===undefined||selected===i)&&(!filter||filter(row,i)))&&<p className="execution-section-empty">No hay registros.</p>}
      {rows.map((row,i)=>(selected!==undefined&&selected!==i)||(filter&&!filter(row,i))?null:card(name(row,i),<>{fields([...path,i],items,name(row,i))}{documents?.(row,i).map(doc)}{extra?.(row,i)}{i>=asRows(record,path).length&&i===rows.length-1&&<button type="button" disabled={busy} className="btn btn-secondary btn-sm execution-section-remove" onClick={()=>{
        const keys=new Set((documents?.(row,i)||[]).map(x=>x.key));
        const prefix=path[0]==="ugpStaff"&&path.length===1?"VI. Personal UGP|"+row.id+"|":path[0]==="goodsAndServices"&&path.length===1?"VII. Bienes y servicios|"+row.id+"|":null;
        setDraft(prev=>{const next=structuredClone(prev);put(next,path,rows.slice(0,-1));for(const key of Object.keys({...next.documentLinks,...next.documentAttachments})){if(!keys.has(key)&&!(prefix&&key.startsWith(prefix)))continue;if(next.documentLinks){if(record.documentLinks?.[key]!==undefined)next.documentLinks[key]=record.documentLinks[key];else delete next.documentLinks[key];}if(next.documentAttachments){if(record.documentAttachments?.[key])next.documentAttachments[key]=record.documentAttachments[key];else delete next.documentAttachments[key];}}return next;});
      }}>Quitar nuevo registro</button>}</>,path.join(".")+":"+i,compact&&i<asRows(record,path).length))}
      {newRow&&selected===undefined&&<button type="button" className="btn btn-secondary btn-sm execution-section-add" onClick={()=>add(path,newRow(rows),title)}><Plus size={14}/>{addLabel||(path.at(-1)==="inceptionWorkshop"?"Añadir hito":path.at(-1)==="coreIndicators"?"Añadir indicador":path.at(-1)==="sessions"?"Añadir sesión":path.at(-1)==="addendums"||path.at(-1)==="agreementAddendums"?"Añadir adenda":path.at(-1)==="deliverables"?"Añadir entregable":path.at(-1)==="baseDocuments"||path.at(-1)==="documents"?"Añadir documento":"Añadir registro")}</button>}
    </div>;
  };
  const docAt=(key:string,label:string):Doc=>({key,label});
  const addenda=(path:Path,prefix:string)=>list("Adendas contractuales",path,addendumFields,(r,i)=>`Adenda N.° ${r.number??i+1}`,(r,i)=>[{key:addendumDocumentKey(prefix,txt(r.id)),label:"Documento de adenda",url:txt(r.documentUrl),legacyPath:[...path,i,"documentUrl"]}],rows=>blank(addendumFields,{id:uuid(),number:nextNumber(rows),approvalDate:"Pendiente"}));
  const milestoneList=(title:string,path:Path,prefix:string)=>list(title,path,path.at(-1)==="terminalEvaluation"?[milestoneFields[0],sel("status","Estado",["Pendiente","En proceso","Completado","N/A"]),...milestoneFields.slice(1)]:milestoneFields,(r,i)=>txt(r.milestone)||`Hito ${i+1}`,(_,i)=>[docAt(prefix+"|"+i,"Documento de respaldo")],()=>blank(milestoneFields,path.at(-1)==="terminalEvaluation"?{status:"Pendiente"}:{}));
  const content=()=>{
    switch(section){
      case "I":return <>{(["indicator","component"] as FollowupKind[]).filter(kind=>!focus||focus===kind||(focus.startsWith("row:")&&!!draft.coreIndicators[Number(focus.slice(4))]&&followupKind(draft.coreIndicators[Number(focus.slice(4))],componentTitles)===kind)).map(kind=>{
        const indicator=kind==="indicator";
        const items=indicator?indicatorFields:componentFields;
        return <div key={kind}>{list(indicator?"A. Indicadores FMAM":"B. Componentes",["coreIndicators"],items,(r)=>txt(r.componentOrIndicator)||(indicator?"Nuevo indicador":"Nuevo componente"),r=>[docAt("I. Indicadores|"+r.code+"|evidencia",`Evidencia ${r.code}`)],rows=>blank(items,{code:String(nextNumber(rows,"code")),kind,targets:"",results:""}),undefined,false,(_,i)=>followupKind(draft.coreIndicators[i],componentTitles)===kind,indicator?"Añadir indicador":"Añadir componente")}</div>;
      })}</>;
      case "II":return <>{list("Documentos registrados",["baseDocuments"],baseFields,(r,i)=>`${i+1}. ${txt(r.document)||"Documento"}`,(r,i)=>[{key:`II. Documentos base|${i}`,label:"Archivo del documento",url:txt(r.documentUrl),baseIndex:i}],()=>blank(baseFields),r=>r.legacyTitle?<p><small>Nombre del registro anterior: {txt(r.legacyTitle)}</small></p>:null)}
        {!focus&&!!draft.historicalBaseDocuments?.length&&<details className="execution-section-card"><summary>Documentos históricos sin equivalencia confirmada</summary>{draft.historicalBaseDocuments.map(r=><div key={r.evidenceKey}><h4>{r.document}</h4><p>{r.date} · {r.comments}</p>{r.attachment&&<PrivatePdf data={r.attachment.data} name={r.attachment.name}/>}{doc({key:r.evidenceKey,label:"Documento histórico",url:r.documentUrl})}</div>)}</details>}</>;
      case "III":return <>{(["directivo","tecnico","consultivo"] as GovernanceCommitteeKind[]).filter(kind=>!focus||focus===kind).map((kind) => {
        const title = kind==="directivo"?"Comité Directivo":kind==="tecnico"?"Comité Técnico Consultivo":"Comité Consultivo";
        const path:Path=["governance","committees",kind];
        return card(title,<>
          {fields(path,[t("members","Miembros"),f("leader",kind==="directivo"?"Presidente":"Coordinador")],title)}
          {kind==="directivo"&&fields(["governance"],[sel("pfoParticipation","Participación del Punto Focal Operativo",["Pendiente","Voz y voto","Solo voz","N/A"])],title)}
          {list("Documentos de designación",[...path,"designationDocuments"],[f("title","Documento de designación","text",true)],(r,i)=>txt(r.title)||`Designación ${i+1}`,r=>[docAt(governanceDesignationKey(kind,txt(r.id)),"Documento de designación")],()=>({id:uuid(),title:""}))}
          {list("Sesiones",[...path,"sessions"],[f("name","Sesión","text",true),d("date","Fecha"),t("summary","Sumilla")],(r,i)=>txt(r.name)||`Sesión N.° ${i+1}`,r=>[
            ...evidenceKinds.map(e=>docAt(governanceSessionKey(kind,txt(r.id),e.key),e.label)),
            ...(r.legacyAgenda?[docAt(`III. Gobernanza|sesion|${r.id}|agenda`,"Agenda histórica")]:[]),
            ...(r.legacyMinutes?[docAt(`III. Gobernanza|sesion|${r.id}|acta`,"Acta histórica")]:[]),
            ...(txt(r.id).startsWith("legacy-document-")?[docAt(`III. Gobernanza|${txt(r.id).split("-").at(-1)}`,"Documento histórico")]:[])
          ],()=>({id:uuid(),name:"",date:"Pendiente",summary:""}))}
        </>,kind);
      })}</>;
      case "IV":return <>{list("Documentos de planificación y gestión",["planningInstruments"],[f("instrument","Documento","text",true),d("directorApprovalDate","Fecha de aprobación por Director Nacional del Proyecto"),d("committeeApprovalDate","Fecha de aprobación por Comité Directivo"),{...t("comments","Sumilla"),maxWords:20}],(r,i)=>`${i+1}. ${txt(r.instrument)||"Documento"}`,(_,i)=>[docAt("IV. Planificación|"+i,"Documento de respaldo")],()=>({instrument:"",approvalDate:"Pendiente",directorApprovalDate:"Pendiente",committeeApprovalDate:"Pendiente",comments:""}),r=><>{r.legacyTitle&&<p><small>Nombre del registro anterior: {txt(r.legacyTitle)}</small></p>}{r.approvalDate&&r.approvalDate!=="Pendiente"&&<p><small>Fecha histórica sin autoridad confirmada: {txt(r.approvalDate)}</small></p>}{r.legacyComments&&<p><small>Comentario histórico: {txt(r.legacyComments)}</small></p>}</>)}
        {!focus&&!!draft.historicalPlanningInstruments?.length&&<details className="execution-section-card"><summary>Documentos históricos sin equivalencia confirmada</summary>{draft.historicalPlanningInstruments.map(r=><div key={r.evidenceKey}><h4>{r.instrument}</h4><p>{r.approvalDate} · {r.comments}</p>{doc({key:r.evidenceKey,label:"Documento histórico"})}</div>)}</details>}</>;
      case "V":return <div className="execution-section-list"><h3>Solicitudes de cambio</h3>{draft.changeControls.map((row,i)=>{
        const original=record.changeControls.find(x=>x.id===row.id);
        const initial=original?.currentStatus??"Solicitado";
        const closed=initial==="Implementado"||initial==="Rechazado";
        const prefix=`V. Control integrado de cambios|${row.id}`;
        return card(`Control de cambio N.° ${row.number} · ${row.currentStatus}`,<>{closed?<p>Solicitud cerrada. Los datos históricos se conservan.</p>:fields(["changeControls",i],[f("descriptionAndJustification","Descripción y justificación","multiline",true),t("impact","Impacto"),f("requesterName","Solicitante"),f("requesterRole","Cargo del solicitante"),d("requestDate","Fecha de solicitud"),f("requestDoc","Documento de solicitud"),f("approverName","Aprobado por"),f("approverRole","Cargo de quien aprueba"),d("approvalDate","Fecha de aprobación"),f("approvalDoc","Documento de aprobación"),f("verifiedBy","Verificado por"),f("verifierRole","Cargo de verificación"),f("verificationDoc","Documento de verificación"),sel("currentStatus","Estado",[initial,...statuses[initial]])])}{doc(docAt(prefix+"|solicitud","Solicitud"))}{doc(docAt(prefix+"|aprobacion","Aprobación"))}{doc(docAt(prefix+"|verificacion","Verificación"))}</>,row.id);
      })}<button type="button" className="btn btn-secondary btn-sm execution-section-add" onClick={()=>add(["changeControls"],{id:uuid(),number:nextNumber(asRows(draft,["changeControls"])),descriptionAndJustification:"",impact:"",requesterName:actor,requesterRole:"",requestDate:"Pendiente",requestDoc:"",approverName:"Pendiente",approverRole:"",approvalDate:"Pendiente",approvalDoc:"Pendiente",currentStatus:"Solicitado",statusDate:today,verifiedBy:"Pendiente",verifierRole:"",verificationDoc:"Pendiente"})}><Plus size={14}/>Nueva solicitud</button></div>;
      case "VI":return list("Contratos de personal",["ugpStaff"],staffFields,(r,i)=>txt(r.positionTitle)||`Contrato ${i+1}`,r=>[["tdr","TDR DNP"],["tdr-pfo","TDR PFO"],["comite","Comité evaluador"],["bases","Bases aprobadas"],["convocatoria","Convocatoria"],["informe","Informe de evaluación"],["resultados","Resultados"],["contrato","Contrato"]].map(([k,l])=>docAt(`VI. Personal UGP|${r.id}|${k}`,l)),()=>blank(staffFields,{id:uuid(),addendums:[]}),(r,i)=>addenda(["ugpStaff",i,"addendums"],`VI. Personal UGP|${r.id}`),true);
      case "VII":return list("Contrataciones",["goodsAndServices"],goodsFields,(r,i)=>txt(r.serviceName)||`Proceso ${i+1}`,r=>[docAt(`VII. Bienes y servicios|${r.id}|tdr`,"TDR / especificación"),docAt(`VII. Bienes y servicios|${r.id}|contrato`,"Contrato")],()=>blank(goodsFields,{id:uuid(),deliverables:[],addendums:[]}),(r,i)=><>{list("Entregables",["goodsAndServices",i,"deliverables"],deliverableFields,(del,j)=>`Entregable ${del.number??j+1}`,del=>[["entregable","Entregable"],["aprobacion","Aprobación"],["pago","Conformidad de pago"]].map(([k,l])=>docAt(`VII. Bienes y servicios|${r.id}|${del.number}|${k}`,l)),rows=>blank(deliverableFields,{number:nextNumber(rows),paymentStatus:"Pendiente"}))}{addenda(["goodsAndServices",i,"addendums"],`VII. Bienes y servicios|${r.id}`)}</>,true);
      case "VIII":return <>{list("Taller de incepción",["inceptionWorkshop"],[d("date","Fecha"),t("comment","Sumilla")],(r,i)=>`${i+1}. ${txt(r.aspect)}`,r=>[docAt(txt(r.evidenceKey),"Documento de respaldo")])}
        {!focus&&<details><summary>Registros históricos del taller</summary>{draft.historicalWorkshop?.map((r,i)=><div key={i}><p>{r.aspect} · {r.date} · {r.comment}</p>{doc(docAt(r.evidenceKey||"VIII. Taller de inicio|"+i,"Evidencia histórica"))}</div>)}</details>}</>;
      case "IX":return <>
        {(!focus||focus==="indicators")&&card("A. "+indicatorTitle,<IndicatorExecutionTable matrix={draft.monitoring.indicatorExecution??defaultIndicatorExecution(draft.projectId)} startYear={draft.projectId==="10248"?2023:startYear} onChange={matrix=>update(["monitoring","indicatorExecution"],matrix,indicatorTitle)}/>,"indicators")}
        {(!focus||focus==="pir")&&card("B. Reportes anuales de ejecución (PIR)",<>
        <label className="execution-section-duration">Año de inicio del período PIR<input type="number" min={1900} max={2200} className="execution-field" value={draft.monitoring.pir.pirStartYear||startYear||""} onChange={e=>{const year=Number(e.target.value);setDraft(prev=>{const copy=structuredClone(prev);copy.monitoring.pir.pirStartYear=year||undefined;return copy;});}}/></label>
        <label className="execution-section-duration">Duración del proyecto (años)<select className="execution-field" value={draft.monitoring.pir.durationYears||""} onChange={e=>{
          const duration=Number(e.target.value);
          setDraft(prev=>{const copy=structuredClone(prev);const pir=copy.monitoring.pir;pir.durationYears=duration||undefined;const year=pir.pirStartYear||startYear;if(duration&&year>=1900&&year<=2200){const all=[...pir.pirDocuments,...(pir.archivedPirDocuments||[])];const next=createPirPeriods(year,duration).map(p=>all.find(a=>a.label===p.label)||p);pir.archivedPirDocuments=all.filter((p,i)=>!next.some(n=>n.label===p.label)&&all.findIndex(x=>x.label===p.label)===i);pir.pirDocuments=next;pir.pirPeriod=next[0]?.label||"Pendiente";}return copy;});
        }}><option value="">Pendiente</option>{Array.from({length:30},(_,i)=>i+1).map(n=><option key={n}>{n}</option>)}</select></label>
        <button type="button" className="btn btn-secondary btn-sm" disabled={!(draft.monitoring.pir.pirStartYear||startYear)||!draft.monitoring.pir.durationYears} onClick={()=>{setDraft(prev=>{const copy=structuredClone(prev);const pir=copy.monitoring.pir;const year=pir.pirStartYear||startYear;const duration=pir.durationYears;if(!duration||!Number.isInteger(year)||year<1900||year>2200)return prev;const all=[...pir.pirDocuments,...(pir.archivedPirDocuments||[])];const next=createPirPeriods(year,duration).map(p=>all.find(a=>a.label===p.label)||p);pir.archivedPirDocuments=all.filter((p,i)=>!next.some(n=>n.label===p.label)&&all.findIndex(x=>x.label===p.label)===i);pir.pirDocuments=next;pir.pirPeriod=next[0]?.label||"Pendiente";return copy;});}}>Generar períodos PIR</button><small>{draft.monitoring.pir.pirDocuments.length ? Math.max(0,draft.monitoring.pir.pirDocuments.length-1)+" PIR y un informe final" : "Períodos pendientes de definición"}</small>
        {trackingCatalog.map(row=>card(row.id+". "+row.label,<>{fields(["monitoring","pir"],[["pirPeriod","mtrFinalReport","operationalFinalReport","terminalFinalReport"].includes(row.field)?f(row.field,"Información"):row.field==="firstDisbursement"?f(row.field,"Fecha y referencia","date-detail"):d(row.field,"Fecha")])}{fields(["monitoring","pir","trackingComments"],[t(row.id,"Comentarios")])}{"key" in row&&doc(docAt(row.key,"Evidencia documental"))}</>,row.id))}</>,"pir")}
        {(!focus||focus==="pir")&&list("Periodos PIR",["monitoring","pir","pirDocuments"],[d("date","Fecha"),t("summary","Observaciones / calificación")],r=>txt(r.label),r=>[docAt(pirDocumentKey(txt(r.label)),"Reporte PIR")])}
        {(!focus||focus==="financial")&&card("C. Ejecución financiera trimestral",<FinancialExecutionTables kind="financial" years={draft.monitoring.financialExecution||[]} onChange={years=>update(["monitoring","financialExecution"],years,"Matriz financiera trimestral")} document={(key,label)=>doc(docAt(key,label))}/>,"financial")}
        {(!focus||focus==="physical")&&card("D. Ejecución física y logros obtenidos",<FinancialExecutionTables kind="physical" years={draft.monitoring.financialExecution||[]} onChange={years=>update(["monitoring","financialExecution"],years,"Matriz física trimestral")} document={(key,label)=>doc(docAt(key,label))}/>,"physical")}
        {(!focus||focus==="physical")&&<details><summary>Reportes anteriores sin equivalencia confirmada</summary>{draft.historicalPhysicalReports?.map((r,i)=><div key={i}><p>{r.reportLabel} · {r.periodReported} · {r.issuesAndActions} · {r.alertsRequiringAttention}</p>{doc(docAt(r.evidenceKey||"IX. Monitoreo|fisico|"+i,"Evidencia histórica"))}</div>)}</details>}
        {(!focus||focus==="alerts")&&card("E. Alertas y seguimiento",<>{fields(["riskManagement"],[t("mainRisksSummary","Principales riesgos"),t("riskResponsesSummary","Respuestas a riesgos")])}{list("Alertas y asuntos pendientes",["alerts"],[f("alertDescription","Alerta","multiline",true),t("requiredAction","Acción requerida"),f("responsible","Responsable"),d("deadline","Plazo"),sel("status","Estado",statusOptions)],r=>`Alerta N.° ${r.number}`,undefined,rows=>({id:uuid(),number:nextNumber(rows),alertDescription:"",requiredAction:"",responsible:"",deadline:"",status:"Pendiente"}))}{list("Historial de riesgos y alertas",["riskManagement","alertHistory"],[d("date","Fecha"),f("riskOrAlert","Riesgo o alerta","multiline",true),t("response","Respuesta y seguimiento"),sel("status","Estado",statusOptions)],(r,i)=>`Registro ${i+1} · ${r.date||"Sin fecha"}`,undefined,()=>({id:uuid(),date:"Pendiente",riskOrAlert:"",response:"",status:"Pendiente"}))}</>,"alerts")}
        {(!focus||focus==="pir")&&<details><summary>Seguimiento histórico de evaluaciones y checklist</summary>
        {milestoneList("D. Revisión de Medio Término",["monitoring","mtr"],"IX. Monitoreo|mtr")}
        {milestoneList("E. Evaluación final",["monitoring","terminalEvaluation"],"IX. Monitoreo|te")}
        {draft.monitoring.quarterlyChecklist?.map(q=><div key={q.id}><p>{q.level} · {q.unit} · {q.period} · {q.report} · {q.received?"Recibido":"Pendiente"}</p>{doc(docAt("IX. Monitoreo|checklist|"+q.id,"Evidencia histórica"))}</div>)}</details>}
      </>;
      case "X":return list("Documentos de comunicaciones",["communications"],[f("document","Documento","text",true),t("comments","Comentarios")],(r,i)=>txt(r.document)||`Documento ${i+1}`,(_,i)=>[docAt("X. Comunicaciones|"+i,"Documento")],()=>({document:"",comments:""}));
      case "XI":return <>{card("Plan de gestión de riesgos",fields(["riskManagement"],[d("planApprovalDate","Fecha de aprobación"),t("mainRisksSummary","Principales riesgos"),t("riskResponsesSummary","Respuestas a riesgos")]),"risk")}{list("Historial de riesgos y alertas",["riskManagement","alertHistory"],[d("date","Fecha"),f("riskOrAlert","Riesgo o alerta","multiline",true),t("response","Respuesta y seguimiento"),sel("status","Estado",statusOptions)],(r,i)=>`Registro ${i+1} · ${r.date||"Sin fecha"}`,undefined,()=>({id:uuid(),date:"Pendiente",riskOrAlert:"",response:"",status:"Pendiente"}))}</>;
      case "XII":return card("Gestión del conocimiento",<>{fields(["knowledgeManagement"],[d("planApprovalDate","Fecha de aprobación"),t("lessonsLearnedSummary","Lecciones aprendidas"),f("systematizationDoc","Documento de sistematización"),t("exitStrategy","Estrategia de salida"),t("minamSustainabilityCommitments","Compromisos MINAM"),f("siniaLink","Enlace SINIA")])}{doc(docAt("XII. Gestión del conocimiento|sistematizacion","Sistematización"))}{doc(docAt("XII. Gestión del conocimiento|salida","Estrategia de salida"))}</>,"knowledge");
      case "XIII":return <>{draft.closure.items.map((r,i)=>focus&&focus!== "row:"+i?null:card(closureCatalog[i][0]+". "+r.aspect,<>{fields(["closure","items",i],[...(["2","3"].includes(closureCatalog[i][0])?[d("date","Fecha")]:[]),t("comments","Sumilla")])}{doc(docAt(r.evidenceKey||"XIII. Cierre|"+i,"Documento de respaldo"))}</>,"closure-"+i))}
        {!focus&&<details><summary>Documentos históricos de cierre</summary>{draft.historicalClosure?.map((r,i)=><div key={i}><p>{r.aspect} · {r.comments}</p>{doc(docAt(r.evidenceKey||"XIII. Cierre|"+i,"Evidencia histórica"))}</div>)}</details>}</>;
      case "Alertas":return list("Alertas y asuntos pendientes",["alerts"],[f("alertDescription","Alerta","multiline",true),t("requiredAction","Acción requerida"),f("responsible","Responsable"),d("deadline","Plazo"),sel("status","Estado",statusOptions)],r=>`Alerta N.° ${r.number}`,undefined,rows=>({id:uuid(),number:nextNumber(rows),alertDescription:"",requiredAction:"",responsible:"",deadline:"",status:"Pendiente"}));
      case "XIV":return <>{(!focus||focus==="prepared")&&card("Elaboración",<>{fields(["validation"],[f("preparedBy","Elaborado por"),f("preparedRole","Cargo"),d("preparedDate","Fecha"),t("preparedComments","Comentarios")])}{doc(docAt("XIV. Validación|firma-elaboracion","Documento con firma digital de elaboración"))}</>,"prepared")}{(!focus||focus==="reviewed")&&card("Revisión",<>{fields(["validation"],[f("reviewedBy","Revisado por"),f("reviewedRole","Cargo"),d("reviewedDate","Fecha"),t("reviewedComments","Comentarios")])}{doc(docAt("XIV. Validación|firma-revision","Documento con firma digital de revisión"))}</>,"reviewed")}<p>Adjunte documentos firmados externamente. La plataforma no emite ni verifica firmas digitales criptográficas.</p><p>Visto bueno histórico: {draft.validation.approvalSignature}</p><p>La bitácora se genera automáticamente y no es editable.</p></>;
    }
  };
  const submit=async(e:React.FormEvent)=>{
    e.preventDefault();if(busy)return;setError("");
    const next=structuredClone(draft);const actions:string[]=[];
    if(section==="IX"&&next.monitoring.indicatorExecution){const error=validateIndicatorExecution(next.monitoring.indicatorExecution);if(error){setError(error);return;}}
    if(section==="IX"&&next.monitoring.financialExecution){const error=validateFinancialYears(next.monitoring.financialExecution);if(error){setError(error);return;}}
    for(const [key,url] of Object.entries(next.documentLinks||{})){if(url&&url!==(record.documentLinks||{})[key]&&!/^https?:\/\//i.test(url)){setError("Los enlaces deben comenzar con http:// o https://.");return;}}
    if(section==="II")for(let i=record.baseDocuments.length;i<next.baseDocuments.length;i++){const item=next.baseDocuments[i];if(!item.attachment&&!item.documentUrl&&!next.documentAttachments?.["II. Documentos base|"+i]){setError("Cada documento nuevo requiere un archivo (PDF, DOCX o XLSX) o enlace.");return;}}
    if(section==="IV"){const invalid=next.planningInstruments.findIndex((r,i)=>r.comments!==record.planningInstruments[i]?.comments&&countWords(r.comments)>20);if(invalid>=0){setError(`La sumilla del documento ${invalid+1} debe tener como máximo 20 palabras.`);return;}}
    if(section==="V"){
      for(const cc of next.changeControls){
        const old=record.changeControls.find(x=>x.id===cc.id);
        const initial=old?.currentStatus??"Solicitado";
        if(!cc.descriptionAndJustification.trim()){setError("Complete la descripción de cada solicitud.");return;}
        if(cc.currentStatus!==initial){
          if(!old||!statuses[initial].includes(cc.currentStatus)){setError("El cambio de estado no está permitido.");return;}
          if(cc.currentStatus==="Implementado"&&[cc.verifiedBy,cc.verifierRole,cc.verificationDoc].some(v=>!v.trim()||/^(pendiente|n\/a|—)$/i.test(v.trim()))){setError("Complete los tres datos de verificación antes de marcar como Implementado.");return;}
          cc.statusDate=today;actions.push(`Control de cambio N° ${cc.number}: ${initial} → ${cc.currentStatus}.`);
        }else if(!old||JSON.stringify(old)!==JSON.stringify(cc))actions.push(`Control de cambio N° ${cc.number}: ${old?"se actualizaron los datos":"se registró la solicitud"}.`);
      }
    }
    if(section==="III"&&!focus){const dates=(next.governance.sessions||[]).map(s=>s.effectiveDate).filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x));if(dates.length)next.governance.lastSessionDate=[next.governance.lastSessionDate,...dates].filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x)).sort().at(-1)||next.governance.lastSessionDate;}
    actions.push(`Se actualizó la sección ${visibleSectionLabel(section)}${focusLabel?" · "+focusLabel:""}.`);
    for(const {path,label} of Object.values(changes))if(!path||JSON.stringify(get(record,path))!==JSON.stringify(get(next,path)))actions.push(`Se actualizó: ${label}.`);
    setBusy(true);try{
      const attachments:Array<{key:string;attachment:Attachment}>=Object.entries(next.documentAttachments||{}).filter(([,a])=>a.data.startsWith("pending:")).map(([key,attachment])=>({key,attachment}));
      next.baseDocuments.forEach((base,i)=>{if(base.attachment?.data.startsWith("pending:"))attachments.push({key:"II. Documentos base|"+i,attachment:base.attachment});});
      if(attachments.length){
        const rows=await listDocuments(record.projectId);
        for(const {key,attachment} of attachments){
          const file=pendingFiles[attachment.data.slice(8)];
          if(!file)throw Error("Vuelva a seleccionar el archivo "+attachment.name);
          const category="Nivel 2 | "+key;
          const replaced=new Set(rows.map(d=>d.replacesId));
          const previous=rows.find(d=>d.type===category&&!replaced.has(d.id));
          const uploaded=await uploadDocument(record.projectId,category,file,previous?.id);
          const saved={name:uploaded.name,data:"storage:"+uploaded.objectPath};
          const index=key.startsWith("II. Documentos base|")?Number(key.split("|")[1]):-1;
          if(index>=0&&next.baseDocuments[index]?.attachment?.data===attachment.data)next.baseDocuments[index].attachment=saved;
          else next.documentAttachments={...next.documentAttachments,[key]:saved};
          rows.unshift(uploaded);
          setDraft(structuredClone(next));setPendingFiles(prev=>{const copy={...prev};delete copy[attachment.data.slice(8)];return copy;});
        }
      }
      if(await onSave(next,actions))onClose();else setError("No se pudo guardar la ficha. Los archivos ya registrados se conservan para reintentar; no vuelva a seleccionarlos.");
    }catch(err){setError(err instanceof Error?err.message:"Error al registrar los documentos.");}finally{setBusy(false);}
  };
  return <div className="modal-overlay execution-section-overlay"><div ref={dialog} tabIndex={-1} className="modal-content execution-section-dialog" role="dialog" aria-modal="true" aria-labelledby="execution-section-title" onKeyDown={e=>{
    if(e.key==="Escape"){e.stopPropagation();close();}
    if(e.key==="Tab"){const nodes=Array.from(dialog.current?.querySelectorAll<HTMLElement>("button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),a[href],summary")||[]).filter(n=>n.getClientRects().length);const first=nodes[0],last=nodes.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}
  }}><header className="execution-section-header"><div><small>Seguimiento de ejecución · Nivel 2</small><h3 id="execution-section-title">{visibleSectionLabel(section)}{focusLabel?" · "+focusLabel:""}</h3></div><button type="button" className="preview-close-btn" aria-label="Cerrar edición" onClick={close}><X size={20}/></button></header>
    <form className="execution-section-form" onSubmit={submit} onInvalid={e=>{let parent=(e.target as HTMLElement).parentElement;while(parent){if(parent.tagName==="DETAILS")(parent as HTMLDetailsElement).open=true;parent=parent.parentElement;}}}>
      <div className="execution-section-body">{content()}</div>
      <footer className="execution-section-footer">{error&&<p role="alert" className="execution-section-error">{error}</p>}{confirmClose?<div className="execution-section-confirm"><strong>¿Descartar los cambios de esta sección?</strong><button type="button" className="btn btn-secondary" onClick={()=>setConfirmClose(false)}>Continuar editando</button><button type="button" className="btn btn-primary" onClick={onClose}>Descartar</button></div>:<div className="execution-section-footer-row"><small>{busy?"Procesando documentos…":changed?"Cambios pendientes de guardar":"Sin cambios pendientes"}</small><button type="button" className="btn btn-secondary" onClick={close}>Cancelar</button><button type="submit" className="btn btn-primary" disabled={!changed||busy}>{focus?"Guardar cambios":"Guardar sección"}</button></div>}</footer>
    </form>
  </div></div>;
}
