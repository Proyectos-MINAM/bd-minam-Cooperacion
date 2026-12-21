import {useEffect,useState} from "react";
import {Download} from "lucide-react";
import type {ProjectDocument} from "../domain/Document";
import type {Project} from "../../projects/domain/Project";
import {documentBlob,downloadDocument} from "../infrastructure/DocumentStorage";
import {FilePreview,previewFormat} from "./FilePreview";
export function DocumentPreviewModal({doc,project,isOpen,onClose}:{doc:ProjectDocument|null;project:Project|null;isOpen:boolean;onClose:()=>void}){
 const [blob,setBlob]=useState<Blob|null>(null);const [error,setError]=useState("");
 useEffect(()=>{let active=true;setBlob(null);setError("");if(isOpen&&doc?.objectPath&&previewFormat(doc.name,doc.mimeType))void documentBlob(doc.objectPath).then(b=>{if(active)setBlob(b);}).catch(e=>{if(active)setError(e.message);});return()=>{active=false;};},[doc?.id,doc?.objectPath,isOpen]);
 if(!isOpen||!doc)return null;
 return <div className="modal-overlay pdf-viewer-overlay" onClick={onClose}><div className="modal-content pdf-viewer-dialog" role="dialog" aria-modal="true" aria-label="Documento de respaldo" onClick={e=>e.stopPropagation()}><div className="modal-header"><h3>Documento de respaldo</h3><button className="btn btn-secondary" onClick={onClose}>Cerrar</button></div><div className="pdf-viewer-body"><p className="pdf-viewer-filename"><strong>{doc.name}</strong></p><p>{project?.acronym} · {doc.type} · {doc.size}</p>{blob?<FilePreview blob={blob} name={doc.name} mime={doc.mimeType}/>:!error&&<p>{doc.objectPath&&previewFormat(doc.name,doc.mimeType)?"Cargando documento…":"Descargue el archivo original para consultarlo."}</p>}{error&&<p role="alert">{error}</p>}<div className="pdf-download-actions"><button className="btn btn-primary pdf-download-button" onClick={()=>void downloadDocument(doc).catch(e=>setError(e.message))}><Download size={18} aria-hidden="true"/> Descargar original</button></div></div></div></div>;
}
