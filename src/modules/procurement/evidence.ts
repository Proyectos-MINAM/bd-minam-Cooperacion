import {supabase} from "../../core/infrastructure/supabase";
import type {ProcurementAttachment} from "./model";
const types:Record<string,string>={pdf:"application/pdf",docx:"application/vnd.openxmlformats-officedocument.wordprocessingml.document",xlsx:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"};
export async function uploadProcurementEvidence(projectId:string,file:File):Promise<ProcurementAttachment>{
  const extension=file.name.split(".").pop()?.toLowerCase()||"";
  if(projectId!=="10248"||!types[extension]||!file.size||file.size>50*1024*1024)throw Error("Seleccione PDF, DOCX o XLSX de hasta 50 MB.");
  const bytes=new Uint8Array(await file.slice(0,5).arrayBuffer());
  if(extension==="pdf"?String.fromCharCode(...bytes)!=="%PDF-":bytes[0]!==80||bytes[1]!==75)throw Error("El contenido no corresponde al formato de "+file.name);
  const path=projectId+"/"+crypto.randomUUID()+"."+extension;
  const {error}=await supabase.storage.from("minam-procurement-evidence").upload(path,file,{contentType:types[extension],upsert:false});
  if(error)throw new Error(error.message);
  return {name:file.name,path};
}
