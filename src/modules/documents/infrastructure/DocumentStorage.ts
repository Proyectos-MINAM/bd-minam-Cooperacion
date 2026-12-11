import {supabase} from "../../../core/infrastructure/supabase";
import type {ProjectDocument} from "../domain/Document";
const bucket=supabase.storage.from("minam-evidence");
const mime:Record<string,string>={pdf:"application/pdf",docx:"application/vnd.openxmlformats-officedocument.wordprocessingml.document",xlsx:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"};
export async function uploadDocument(projectId:string,section:string,file:File,replacesId?:string,bulk=false):Promise<ProjectDocument>{
 const ext=file.name.split(".").pop()?.toLowerCase()||"";
 if(!mime[ext]||file.size<1||file.size>50*1024*1024)throw new Error("Seleccione PDF, DOCX o XLSX de hasta 50 MB.");
 const signature=new Uint8Array(await file.slice(0,5).arrayBuffer());
 if(ext==="pdf"?String.fromCharCode(...signature)!=="%PDF-":signature[0]!==80||signature[1]!==75)throw new Error("El contenido no corresponde al formato seleccionado.");
 if(!/^[a-zA-Z0-9_-]+$/.test(projectId))throw new Error("ID de proyecto inválido.");
 const id=crypto.randomUUID(),path=projectId+"/"+(bulk?"bulk/":"")+id+"."+ext;
 const {error}=await bucket.upload(path,file,{contentType:mime[ext],upsert:false});
 if(error)throw new Error(error.message);
 const {data,error:dbError}=await supabase.from("project_documents").insert({id,project_id:projectId,title:file.name,section,object_path:path,original_name:file.name,mime_type:mime[ext],size_bytes:file.size,replaces_id:replacesId||null}).select().single();
 if(dbError)throw new Error("Archivo recibido, pero no se registró el expediente: "+dbError.message);
 return mapRow(data);
}
function mapRow(r:any):ProjectDocument{return {id:r.id,name:r.original_name||r.title,type:r.section||"Documento",size:r.size_bytes==null?"—":(r.size_bytes/1048576).toFixed(2)+" MB",uploadDate:r.created_at,visibility:"institutional",projectId:r.project_id,objectPath:r.object_path,mimeType:r.mime_type,replacesId:r.replaces_id,createdBy:r.created_by};}
export async function listDocuments(projectId:string):Promise<ProjectDocument[]>{
 const {data,error}=await supabase.from("project_documents").select("*").eq("project_id",projectId).order("created_at",{ascending:false});if(error)throw new Error(error.message);return (data||[]).map(mapRow);
}
export async function listPublicDocuments(projectId:string):Promise<ProjectDocument[]> {
 const {data,error}=await supabase.from("document_publications").select("id,project_id,title,original_name,section,size_bytes,mime_type,created_at,replaces_id,object_path").eq("project_id",projectId).order("created_at",{ascending:false});
 if(error)throw new Error(error.message);return (data||[]).map(r=>({...mapRow(r),visibility:"public" as const}));
}
export async function documentBlob(path:string):Promise<Blob>{const {data,error}=await bucket.download(path);if(error)throw new Error(error.message);return data;}
export async function downloadDocument(doc:ProjectDocument){
 if(!doc.objectPath)throw new Error("No existe un archivo original asociado.");
 const blob=await documentBlob(doc.objectPath);const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=doc.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export const documentEvents=new EventTarget();
