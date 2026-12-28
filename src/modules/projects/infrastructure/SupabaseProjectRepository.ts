import {supabase} from "../../../core/infrastructure/supabase";
import type {Project} from "../domain/Project";
import {formatProjectStage,formatProjectType} from "../domain/technicalSheetFormatting";
const REMOVED_PROJECT_IDS=new Set(["10307"]);
function normalizeLoadedProject(p:Project):Project{
 const type=(formatProjectType(p.type,p.id)||p.type) as Project["type"];
 const status=formatProjectStage(p.status);
 return {...p,type,status};
}
const revisions=new WeakMap<Project,number>();
export async function listProjects(institutional:boolean):Promise<Project[]>{
 const result:Project[]=[];const pageSize=500;
 for(let offset=0;;offset+=pageSize){
  if(!institutional){
   const {data,error}=await supabase.from('project_publications').select('public_data').order('project_id').range(offset,offset+pageSize-1);
   if(error)throw error;for(const r of data||[]){const raw={...r.public_data,approved:true} as Project;if(!REMOVED_PROJECT_IDS.has(raw.id))result.push(normalizeLoadedProject(raw));}if((data||[]).length<pageSize)return result;
  }else{
   const {data,error}=await supabase.from('projects').select('id,technical_data,published,revision').order('id').range(offset,offset+pageSize-1);
   if(error)throw error;for(const r of data||[]){if(REMOVED_PROJECT_IDS.has(r.id))continue;const p=normalizeLoadedProject({...r.technical_data,approved:r.published} as Project);revisions.set(p,r.revision);result.push(p);}if((data||[]).length<pageSize)return result;
  }
 }
}
export async function saveProjectRemote(p:Project,source?:Project):Promise<void>{
 const revision=source?revisions.get(source):undefined;
 const payload={name:p.name,acronym:p.acronym,technical_data:{...p,approved:false}};
 if(revision===undefined)throw new Error("No hay una versión institucional vigente. Recargue el expediente antes de editar.");
 const {data,error}=await supabase.from("projects").update(payload).eq("id",p.id).eq("revision",revision).select("revision").maybeSingle();
 if(error)throw error;if(!data)throw new Error("El registro cambió o no tiene permiso. Recargue antes de editar.");revisions.set(p,data.revision);
}

// An INSERT of the entire batch is atomic; a duplicate primary key rejects the whole request.
export async function importNewProjects(projects:Project[]):Promise<void>{
 const ids=projects.map(p=>p.id);
 if(new Set(ids).size!==ids.length)throw new Error("El lote contiene ID duplicados.");
 const {data,error:checkError}=await supabase.from("projects").select("id").in("id",ids);
 if(checkError)throw new Error("No se pudo verificar la existencia de los expedientes: "+checkError.message);
 if(data?.length)throw new Error("ID existentes: "+data.map(p=>p.id).join(", ")+". No se importó ningún proyecto.");
 const {error}=await supabase.from("projects").insert(projects.map(p=>({id:p.id,name:p.name,acronym:p.acronym,technical_data:{...p,approved:false},published:false})));
 if(error)throw new Error("No se importó el lote: "+error.message);
}
