import {useEffect,useState} from "react";
import {supabase} from "../../../core/infrastructure/supabase";
import {useAuth} from "../../auth/application/AuthContext";
type Entry={id:number;entity:string;operation:string;actor_id:string|null;actor_account?:string|null;changed_at:string};
const names:Record<string,string>={projects:"Ficha técnica",project_publications:"Publicación de ficha",execution_records:"Seguimiento de ejecución",cooperation_reporting_details:"Reportería"};
export function ProjectAuditHistory({projectId}:{projectId:string}){
 const {currentUser}=useAuth();
 const [open,setOpen]=useState(false),[entries,setEntries]=useState<Entry[]>([]),[error,setError]=useState(""),[loading,setLoading]=useState(false),[reload,setReload]=useState(0);
 useEffect(()=>{
  let live=true;if(!open||!currentUser)return;
  setLoading(true);setError("");setEntries([]);
  const query=async()=>{
   const q=()=>supabase.from("change_audit").select("id,entity,operation,actor_id,actor_account,changed_at").eq("entity_id",projectId).in("entity",Object.keys(names)).order("id",{ascending:false}).limit(50);
   let result=await q();
   if(result.error?.code==="42703"){const legacy=await supabase.from("change_audit").select("id,entity,operation,actor_id,changed_at").eq("entity_id",projectId).in("entity",Object.keys(names)).order("id",{ascending:false}).limit(50);return legacy;}
   return result;
  };
  void query().then(r=>{if(!live)return;if(r.error)setError("No se pudo consultar el historial.");else setEntries((r.data||[]) as Entry[]);}).catch(()=>{if(live)setError("Error de conexión.");}).finally(()=>{if(live)setLoading(false);});
  return()=>{live=false;};
 },[open,projectId,currentUser?.id,currentUser?.role,reload]);
 if(!currentUser)return null;
 return <details className="execution-section-card" open={open} onToggle={e=>setOpen(e.currentTarget.open)}><summary>Historial de cambios del proyecto</summary>
 {open&&<div style={{padding:"12px",overflowX:"auto"}}><button className="btn btn-secondary btn-sm" onClick={()=>setReload(n=>n+1)} disabled={loading}>Actualizar historial</button>{loading?<p role="status">Consultando historial…</p>:error?<p role="alert">{error}</p>:<table className="apec-cell-table"><thead><tr><th>Fecha y hora (Lima)</th><th>Sección</th><th>Operación</th><th>Cuenta registrada</th></tr></thead><tbody>{entries.map(e=><tr key={e.id}><td>{new Date(e.changed_at).toLocaleString("es-PE",{timeZone:"America/Lima"})}</td><td>{names[e.entity]||e.entity}</td><td>{({INSERT:"Registro",UPDATE:"Actualización",DELETE:"Eliminación"} as Record<string,string>)[e.operation]||e.operation}</td><td>{e.actor_account||(e.actor_id===currentUser.id?currentUser.email:e.actor_id?"Cuenta histórica (ID "+e.actor_id.slice(0,8)+")":"No registrada")}</td></tr>)}{!entries.length&&<tr><td colSpan={4}>Sin cambios registrados.</td></tr>}</tbody></table>}<small>Últimas 50 operaciones. Las versiones documentales y de contrataciones se consultan en sus fichas.</small></div>}</details>;
}
