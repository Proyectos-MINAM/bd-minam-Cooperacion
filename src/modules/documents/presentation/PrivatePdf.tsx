import {useEffect,useState} from "react";
import {Download} from "lucide-react";
import {documentBlob} from "../infrastructure/DocumentStorage";
export function PrivatePdf({data,name,preview=false}:{data:string;name:string;preview?:boolean}){
 const [url,setUrl]=useState("");const [error,setError]=useState("");
 useEffect(()=>{let live=true;let objectUrl="";setUrl("");setError("");if(data.startsWith("storage:")){void documentBlob(data.slice(8)).then(blob=>{if(live){objectUrl=URL.createObjectURL(blob);setUrl(objectUrl);}}).catch(e=>{if(live)setError(e.message);});}else if(data.startsWith("data:application/pdf"))setUrl(data);else setError("Archivo no disponible.");return()=>{live=false;if(objectUrl)URL.revokeObjectURL(objectUrl);};},[data]);
 return error?<span role="alert">{error}</span>:url?<div className="private-pdf-content">{preview&&/\.pdf$/i.test(name)&&<iframe className="execution-section-pdf" title={name} src={url+"#view=FitH&navpanes=0"}/>}<div className="pdf-download-actions"><a className="btn btn-primary pdf-download-button" href={url} download={name}><Download size={18} aria-hidden="true"/> Descargar archivo</a></div></div>:<span>Cargando archivo…</span>;
}
