import React,{useEffect,useState} from "react";
import {UploadCloud,X} from "lucide-react";
import {useProjects} from "../../projects/application/ProjectsContext";
import {useAuth} from "../../auth/application/AuthContext";
import {uploadDocument,listDocuments,documentBlob,documentEvents} from "../infrastructure/DocumentStorage";
import {classifyDocument,documentTypes} from "../application/documentClassification";
import {useUnsavedChanges,confirmNavigation} from "../../../core/unsavedChanges";
type Item={id:string;file:File;section:string;status:"pending"|"uploading"|"done"|"duplicate"|"failed";error?:string};
const hash=async(blob:Blob)=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",await blob.arrayBuffer()))).map(v=>v.toString(16).padStart(2,"0")).join("");
export const UploadDocumentModal:React.FC=()=>{
 const {isUploadModalOpen,closeUploadModal,projects,selectedProject,showToast,uploadTargetProjectId}=useProjects();
 const {currentUser}=useAuth();
 const [projectId,setProjectId]=useState("");
 const [items,setItems]=useState<Item[]>([]);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 const [drag,setDrag]=useState(false);
 const [confirmPublic,setConfirmPublic]=useState(false);
 useUnsavedChanges(isUploadModalOpen&&(busy||items.some(i=>i.status==="pending"||i.status==="failed")));
 const close=()=>{if(!busy&&confirmNavigation())closeUploadModal();};
 useEffect(()=>{if(isUploadModalOpen){setProjectId(uploadTargetProjectId||selectedProject?.id||projects[0]?.id||"");setItems([]);setError("");setConfirmPublic(false);}},[isUploadModalOpen,uploadTargetProjectId]);
 useEffect(()=>{setConfirmPublic(false);},[projectId]);
 if(!isUploadModalOpen||!currentUser||currentUser.role==="viewer")return null;
 const admin=currentUser.role==="admin_ogcai";
 const add=(files:File[])=>{
  if(!admin&&files.length>1){setError("La carga múltiple requiere un administrador.");return;}
  setConfirmPublic(false);
  setError("");
  setItems(prev=>[...(admin?prev:[]),...files.filter(f=>!prev.some(p=>p.file.name===f.name&&p.file.size===f.size&&p.file.lastModified===f.lastModified)).map(file=>({id:crypto.randomUUID(),file,section:classifyDocument(file.name),status:"pending" as const}))]);
 };
 const patch=(id:string,change:Partial<Item>)=>setItems(prev=>prev.map(x=>x.id===id?{...x,...change}:x));
 const pending=items.filter(i=>i.status==="pending"||i.status==="failed");
 const done=items.filter(i=>i.status==="done"||i.status==="duplicate").length;
 const submit=async(e:React.FormEvent)=>{
  e.preventDefault();if(!projectId||busy||!pending.length)return;
  if(!confirmPublic){setError("Confirme que los archivos corresponden a documentos públicos del Nivel 1.");return;}
  setBusy(true);setError("");
  let success=0,failed=0,duplicates=0;
  try{
   const existing=await listDocuments(projectId);
   for(const item of pending){
    patch(item.id,{status:"uploading",error:undefined});
    try{
     const sameName=existing.filter(d=>d.type===item.section&&d.name===item.file.name&&d.objectPath);
     let duplicate=false;
     if(sameName.length){
      const digest=await hash(item.file);
      for(const d of sameName){if(await hash(await documentBlob(d.objectPath!))===digest){duplicate=true;break;}}
     }
     if(duplicate){patch(item.id,{status:"duplicate"});duplicates++;continue;}
     const doc=await uploadDocument(projectId,item.section,item.file,undefined,admin&&items.length>1);existing.push(doc);
     patch(item.id,{status:"done"});success++;
    }catch(e){patch(item.id,{status:"failed",error:e instanceof Error?e.message:"Error de carga"});failed++;}
   }
   documentEvents.dispatchEvent(new Event("changed"));
   showToast(`${success} registrados · ${duplicates} ya existentes · ${failed} con error`,failed===0);
  }catch(e){setError(e instanceof Error?e.message:"No se pudo consultar el expediente.");}
  finally{setBusy(false);}
 };
 return <div className="modal-overlay" onClick={close}>
  <div className="modal-content" style={{maxWidth:"1040px"}} role="dialog" aria-modal="true" aria-label="Carga de documentos" onClick={e=>e.stopPropagation()}>
   <div className="modal-header"><h3>Carga de Documentos y Expedientes Oficiales</h3><button type="button" className="preview-close-btn" disabled={busy} onClick={close} aria-label="Cerrar"><X size={18}/></button></div>
   <form onSubmit={submit}>
    <div className="form-group"><label htmlFor="uploadProjectId">Asociar al proyecto</label><select id="uploadProjectId" value={projectId} disabled={busy||done>0} required onChange={e=>setProjectId(e.target.value)}>{projects.map(p=><option key={p.id} value={p.id}>[{p.id}] {p.name}</option>)}</select></div>
    <label className={`file-dropzone ${drag?"dragover":""}`} style={{display:"flex",flexDirection:"column",gap:8,alignItems:"center",marginBottom:16,cursor:busy?"default":"pointer"}} onDragOver={e=>{e.preventDefault();if(!busy)setDrag(true);}} onDragLeave={()=>setDrag(false)} onDrop={e=>{e.preventDefault();setDrag(false);if(!busy)add(Array.from(e.dataTransfer.files));}}>
     <UploadCloud size={28} aria-hidden="true"/><strong>Seleccionar archivos</strong><span>PDF, DOCX y XLSX · hasta 50 MB por archivo {admin?" · selección múltiple":""}</span>
     <input aria-label="Seleccionar archivos" type="file" multiple={admin} accept=".pdf,.docx,.xlsx" disabled={busy} onChange={e=>{add(Array.from(e.target.files||[]));e.target.value="";}}/>
    </label>
    {items.length>0&&<><p aria-live="polite">{items.length} archivos seleccionados · {done} registrados o ya existentes. Revise la clasificación antes de guardar.</p>
    <div style={{overflowX:"auto"}}><table className="apec-cell-table"><thead><tr><th>Archivo</th><th>Tipo de documento</th><th>Estado</th><th>Acción</th></tr></thead><tbody>{items.map(i=><tr key={i.id}><td style={{overflowWrap:"anywhere"}}>{i.file.name}<small style={{display:"block"}}>{(i.file.size/1048576).toFixed(2)} MB</small></td><td><select aria-label={`Tipo: ${i.file.name}`} value={i.section} disabled={busy||i.status==="done"||i.status==="duplicate"} onChange={e=>patch(i.id,{section:e.target.value})}>{documentTypes.map(t=><option key={t}>{t}</option>)}</select></td><td>{({pending:"Pendiente",uploading:"Subiendo…",done:"Registrado",duplicate:"Ya existe (idéntico)",failed:"Error"})[i.status]}{i.error&&<small role="alert" style={{display:"block",color:"#991b1b"}}>{i.error}</small>}</td><td>{i.status!=="done"&&i.status!=="duplicate"&&<button type="button" disabled={busy} className="btn btn-secondary btn-sm" onClick={()=>setItems(prev=>prev.filter(x=>x.id!==i.id))}>Quitar</button>}</td></tr>)}</tbody></table></div></>}
    {pending.length>0&&<label style={{display:"flex",gap:8,alignItems:"flex-start",marginTop:12}}><input type="checkbox" checked={confirmPublic} disabled={busy} onChange={e=>setConfirmPublic(e.target.checked)}/><span>Confirmo que estos documentos corresponden al Nivel 1. Cuando el proyecto esté publicado, los originales podrán consultarse públicamente. Para evidencias internas utilice la ficha de seguimiento o contrataciones.</span></label>}
    {error&&<p role="alert">{error}</p>}
    <div style={{display:"flex",gap:10,justifyContent:"flex-end",marginTop:20}}><button type="button" disabled={busy} className="btn btn-secondary" onClick={close}>{done?"Cerrar":"Cancelar"}</button><button className="btn btn-primary" type="submit" disabled={busy||!pending.length}>{busy?"Subiendo archivos…":`Guardar ${pending.length||""} documento${pending.length===1?"":"s"}`}</button></div>
   </form>
  </div>
 </div>;
};
