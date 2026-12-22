import {supabase} from "../../core/infrastructure/supabase";
import type {ProcurementAttachment} from "./model";
import {validateEvidenceFile} from "../documents/application/fileIntegrity";
export async function uploadProcurementEvidence(projectId:string,file:File):Promise<ProcurementAttachment>{
  if(projectId!=="10248")throw Error("Proyecto no autorizado.");
  const {format:extension,mime}=await validateEvidenceFile(file,file.name);
  const path=projectId+"/"+crypto.randomUUID()+"."+extension;
  const {error}=await supabase.storage.from("minam-procurement-evidence").upload(path,file,{contentType:mime,upsert:false});
  if(error)throw new Error(error.message);
  return {name:file.name,path};
}
