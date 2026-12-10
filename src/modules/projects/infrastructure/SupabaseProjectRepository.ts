import {supabase} from "../../../core/infrastructure/supabase";
import type {Project} from "../domain/Project";
const revisions=new Map<string,number>();
export async function listProjects(institutional:boolean):Promise<Project[]>{
 if(!institutional){const {data,error}=await supabase.from("project_publications").select("public_data");if(error)throw error;return (data||[]).map(r=>({...r.public_data,approved:true} as Project));}
 const {data,error}=await supabase.from("projects").select("id,technical_data,published,revision");
 if(error)throw error;revisions.clear();return (data||[]).map(r=>{revisions.set(r.id,r.revision);return {...r.technical_data,approved:r.published} as Project;});
}
export async function saveProjectRemote(p:Project):Promise<void>{
 const revision=revisions.get(p.id);
 const payload={name:p.name,acronym:p.acronym,technical_data:{...p,approved:false}};
 if(revision===undefined){const {error}=await supabase.from("projects").insert({id:p.id,...payload,published:false});if(error)throw error;return;}
 const {data,error}=await supabase.from("projects").update(payload).eq("id",p.id).eq("revision",revision).select("revision").maybeSingle();
 if(error)throw error;if(!data)throw new Error("El registro cambió o no tiene permiso. Recargue antes de editar.");revisions.set(p.id,data.revision);
}
