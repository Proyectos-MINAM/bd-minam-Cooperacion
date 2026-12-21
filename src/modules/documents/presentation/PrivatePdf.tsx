import {useEffect,useState} from "react";
import {Download} from "lucide-react";
import {documentBlob} from "../infrastructure/DocumentStorage";
import {FilePreview} from "./FilePreview";
import {supabase} from "../../../core/infrastructure/supabase";
export function PrivatePdf({data,name,preview=false}:{data:string;name:string;preview?:boolean}){
 const [url,setUrl]=useState("");const [blob,setBlob]=useState<Blob|null>(null);const [error,setError]=useState("");
 useEffect(()=>{let live=true;let objectUrl="";setUrl("");setBlob(null);setError("");const source=data.startsWith("storage3:")?supabase.storage.from("minam-procurement-evidence").download(data.slice(9)).then(r=>{if(r.error)throw new Error(r.error.message);return r.data;}):data.startsWith("storage:")?documentBlob(data.slice(8)):/^data:application\/(pdf|vnd\.openxmlformats-officedocument\.(wordprocessingml\.document|spreadsheetml\.sheet));base64,/i.test(data)?fetch(data).then(r=>r.blob()):Promise.reject(new Error("Archivo no disponible."));void source.then(b=>{if(live){objectUrl=URL.createObjectURL(b);setBlob(b);setUrl(objectUrl);}}).catch(e=>{if(live)setError(e.message);});return()=>{live=false;if(objectUrl)URL.revokeObjectURL(objectUrl);};},[data]);
 return error?<span role="alert">{error}</span>:url&&blob?<div className="private-pdf-content">{preview&&<FilePreview blob={blob} name={name}/>}<div className="pdf-download-actions"><a className="btn btn-primary pdf-download-button" href={url} download={name}><Download size={18} aria-hidden="true"/> Descargar archivo</a></div></div>:<span>Cargando archivo…</span>;
}
