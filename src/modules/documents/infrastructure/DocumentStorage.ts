import {supabase} from "../../../core/infrastructure/supabase";
import type {ProjectDocument} from "../domain/Document";
import {validateEvidenceFile} from "../application/fileIntegrity";
const bucket=supabase.storage.from("minam-evidence");
export async function uploadDocument(projectId:string,section:string,file:File,replacesId?:string,bulk=false):Promise<ProjectDocument>{
 const {format:ext,mime}=await validateEvidenceFile(file,file.name);
 if(!/^[a-zA-Z0-9_-]+$/.test(projectId))throw new Error("ID de proyecto inválido.");
 const id=crypto.randomUUID(),path=projectId+"/"+(bulk?"bulk/":"")+id+"."+ext;
 const {error}=await bucket.upload(path,file,{contentType:mime,upsert:false});
 if(error)throw new Error(error.message);
 const {data,error:dbError}=await supabase.from("project_documents").insert({id,project_id:projectId,title:file.name,section,object_path:path,original_name:file.name,mime_type:mime,size_bytes:file.size,replaces_id:replacesId||null}).select().single();
 if(dbError){
  const verified=await supabase.from("project_documents").select("*").eq("id",id).maybeSingle();
  if(verified.data)return mapRow(verified.data);
  throw new Error("No se confirmó el registro del documento. Conserve la referencia "+id+" para revisión administrativa. "+dbError.message);
 }
 return mapRow(data);
}
function mapRow(r:any):ProjectDocument{return {id:r.id,name:r.original_name||r.title,type:r.section||"Documento",size:r.size_bytes==null?"—":(r.size_bytes/1048576).toFixed(2)+" MB",uploadDate:r.created_at,visibility:"institutional",projectId:r.project_id,objectPath:r.object_path,mimeType:r.mime_type,replacesId:r.replaces_id,createdBy:r.created_by};}
export async function listDocuments(projectId:string):Promise<ProjectDocument[]>{
 const {data,error}=await supabase.from("project_documents").select("*").eq("project_id",projectId).order("created_at",{ascending:false});if(error)throw new Error(error.message);return (data||[]).map(mapRow);
}
export async function listPublicDocuments(projectId:string):Promise<ProjectDocument[]> {
 const {data,error}=await supabase.from("document_publications").select("id,project_id,title,original_name,section,size_bytes,mime_type,created_at,replaces_id,object_path").eq("project_id",projectId).eq("is_current",true).order("created_at",{ascending:false});
 if(error)throw new Error(error.message);return (data||[]).map(r=>({...mapRow(r),visibility:"public" as const}));
}
export async function documentBlob(path:string):Promise<Blob>{const {data,error}=await bucket.download(path);if(error)throw new Error(error.message);return data;}
export async function downloadDocument(doc:ProjectDocument){
 if(!doc.objectPath)throw new Error("No existe un archivo original asociado.");
 const blob=await documentBlob(doc.objectPath);const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=doc.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export const documentEvents=new EventTarget();
