import {useEffect,useState} from "react";
import type {ProjectDocument} from "../domain/Document";
import type {Project} from "../../projects/domain/Project";
import {documentBlob,downloadDocument} from "../infrastructure/DocumentStorage";
export function DocumentPreviewModal({doc,project,isOpen,onClose}:{doc:ProjectDocument|null;project:Project|null;isOpen:boolean;onClose:()=>void}){
 const [url,setUrl]=useState("");const [error,setError]=useState("");
 useEffect(()=>{let active=true;let objectUrl="";setUrl("");setError("");if(doc?.objectPath&&doc.mimeType==="application/pdf")void documentBlob(doc.objectPath).then(b=>{if(active){objectUrl=URL.createObjectURL(b);setUrl(objectUrl);}}).catch(e=>{if(active)setError(e.message);});return()=>{active=false;if(objectUrl)URL.revokeObjectURL(objectUrl);};},[doc?.id,isOpen]);
 if(!isOpen||!doc)return null;
 return <div className="modal-overlay" onClick={onClose}><div className="modal-content" style={{width:"min(900px,95vw)",maxWidth:"900px"}} onClick={e=>e.stopPropagation()}><div className="modal-header"><h3>Documento de respaldo</h3><button className="btn btn-secondary" onClick={onClose}>Cerrar</button></div><p><strong>{doc.name}</strong></p><p>{project?.acronym} · {doc.type} · {doc.size}</p>{url?<iframe title="Vista previa PDF" src={url} style={{width:"100%",height:"55vh"}}/>:<p>{doc.mimeType==="application/pdf"&&!error?"Cargando documento…":"Descargue el archivo original para consultarlo."}</p>}{error&&<p role="alert">{error}</p>}<button className="btn btn-primary" onClick={()=>void downloadDocument(doc).catch(e=>setError(e.message))}>Descargar original</button></div></div>;
}
