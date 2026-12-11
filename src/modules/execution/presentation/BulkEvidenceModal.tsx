import {useState} from "react";
import {supabase} from "../../../core/infrastructure/supabase";
import {useAuth} from "../../auth/application/AuthContext";
import {documentBlob,listDocuments,uploadDocument} from "../../documents/infrastructure/DocumentStorage";
import type {ProjectExecutionRecord} from "../domain/ExecutionRecord";
import {evidenceSlots,suggestSlot,evidenceStem} from "../application/bulkEvidence";
import type {ProjectDocument} from "../../documents/domain/Document";
type Item={id:string;file:File;key:string;state:string;done:boolean};
const digest=async(b:Blob)=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",await b.arrayBuffer()))).map(x=>x.toString(16).padStart(2,"0")).join("");
export function BulkEvidenceModal({record,revision,onClose,onSaved}:{record:ProjectExecutionRecord;revision:number|null;onClose:()=>void;onSaved:(record:ProjectExecutionRecord,revision:number)=>void}){
 const {currentUser}=useAuth();
 const [items,setItems]=useState<Item[]>([]),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const [latest,setLatest]=useState(record),[rev,setRev]=useState(revision);
 const slots=evidenceSlots(latest);
 const patch=(id:string,p:Partial<Item>)=>setItems(rows=>rows.map(r=>r.id===id?{...r,...p}:r));
 const add=(files:File[])=>setItems(prev=>[...prev,...files.map(file=>({id:crypto.randomUUID(),file,key:suggestSlot(file.name,slots),state:"Pendiente",done:false}))]);
 const pending=items.filter(i=>!i.done);
 const conflict=pending.some((i,n)=>!i.key||slots.find(s=>s.key===i.key)?.occupied||pending.some((j,m)=>m!==n&&(j.key===i.key||evidenceStem(j.file.name)===evidenceStem(i.file.name))));
 const submit=async()=>{
  if(busy||conflict||!pending.length||currentUser?.role!=="admin_ogcai")return;
  setBusy(true);setError("");
  let current=latest,version=rev;
  try{
   const existing=await listDocuments(record.projectId);
   const cached=new Map<string,string>();
   const hashDoc=async(d:ProjectDocument)=>{if(!d.objectPath)return "";if(!cached.has(d.id))cached.set(d.id,await digest(await documentBlob(d.objectPath)));return cached.get(d.id);};
   const superseded=new Set(existing.map(d=>d.replacesId));
   for(const i of pending){
    patch(i.id,{state:"Verificando…"});
    try{
     if(!/\.(pdf|docx|xlsx)$/i.test(i.file.name)||i.file.size<1||i.file.size>52428800)throw new Error("Formato no permitido o tamaño superior a 50 MB.");
     const sha=await digest(i.file);
     const same=existing.filter(d=>!superseded.has(d.id)&&d.objectPath&&evidenceStem(d.name)===evidenceStem(i.file.name));
     let match:ProjectDocument|undefined;
     for(const d of existing.filter(d=>!superseded.has(d.id)&&d.objectPath&&d.size===(i.file.size/1048576).toFixed(2)+" MB")){if(await hashDoc(d)===sha){match=d;break;}}
     if(match&&match.type!=="Nivel 2 | "+i.key)throw new Error("Archivo idéntico ya registrado en otro apartado: "+match.name+". Revise el destino; no se creó otra copia.");
     if(!match&&same.length)throw new Error("Ya existe un documento con nombre equivalente. Revise el original y el PDF antes de continuar.");
     const doc=match||await uploadDocument(record.projectId,"Nivel 2 | "+i.key,i.file,undefined,true);
     if(!match){existing.push(doc);cached.set(doc.id,sha);}
     const {data,error:rpcError}=await supabase.rpc("admin_link_bulk_evidence",{p_project_id:record.projectId,p_expected_revision:version,p_key:i.key,p_document_id:doc.id,p_initial_record:version===null?current:null});
     if(rpcError)throw rpcError;
     const result=data as {record:ProjectExecutionRecord;revision:number};current=result.record;version=result.revision;setLatest(current);setRev(version);onSaved(current,version);
     patch(i.id,{done:true,state:"Vinculado"});
    }catch(e){patch(i.id,{state:e instanceof Error?e.message:typeof e==="object"&&e&&"message" in e?String(e.message):"Error de carga. Reintente."});}
   }
  }catch(e){setError(e instanceof Error?e.message:"No se pudo consultar el expediente.");}
  finally{setBusy(false);}
 };
 if(currentUser?.role!=="admin_ogcai")return null;
 return <div className="modal-overlay"><div className="modal-content" style={{maxWidth:1100,maxHeight:"90vh",overflowY:"auto"}} role="dialog" aria-modal="true" aria-label="Carga masiva de evidencias">
 <div className="modal-header"><h3>Carga masiva de evidencias · Nivel 2</h3><button className="btn btn-secondary btn-sm" disabled={busy} onClick={onClose}>Cerrar</button></div>
 <p>Proyecto {record.projectId}. Seleccione archivos PDF, DOCX o XLSX (máximo 50 MB por archivo). Revise los destinos sugeridos. No se reemplazan evidencias existentes.</p>
 <label className="file-dropzone"><strong>Seleccionar archivos</strong><input type="file" multiple accept=".pdf,.docx,.xlsx" disabled={busy} onChange={e=>{add(Array.from(e.target.files||[]));e.target.value="";}}/></label>
 <p aria-live="polite">{items.filter(i=>i.done).length} de {items.length} archivos vinculados.</p>
 <div style={{overflowX:"auto"}}><table className="apec-cell-table"><thead><tr><th>Archivo</th><th>Destino en la ficha</th><th>Estado</th><th>Acción</th></tr></thead><tbody>{items.map(i=><tr key={i.id}><td style={{overflowWrap:"anywhere"}}>{i.file.name}</td><td><select aria-label={"Destino "+i.file.name} style={{width:"100%",maxWidth:440}} className="execution-field" value={i.key} disabled={busy||i.done} onChange={e=>patch(i.id,{key:e.target.value,state:"Pendiente"})}><option value="">Seleccione destino</option>{slots.map(s=><option key={s.key} value={s.key} disabled={s.occupied&&!i.done}>{s.label}{s.occupied?" (con evidencia)":""}</option>)}</select></td><td>{i.state}</td><td>{!i.done&&<button className="btn btn-secondary btn-sm" disabled={busy} onClick={()=>setItems(rows=>rows.filter(r=>r.id!==i.id))}>Quitar</button>}</td></tr>)}</tbody></table></div>
 {conflict&&<p role="alert">Seleccione destinos libres y distintos. Quite las versiones repetidas del mismo documento.</p>}{error&&<p role="alert">{error}</p>}
 <div style={{display:"flex",justifyContent:"flex-end",gap:10,marginTop:16}}><button className="btn btn-secondary" disabled={busy} onClick={onClose}>Cerrar</button><button className="btn btn-primary" disabled={busy||conflict||!pending.length} onClick={()=>void submit()}>{busy?"Procesando…":"Guardar evidencias ("+pending.length+")"}</button></div>
 </div></div>;
}
