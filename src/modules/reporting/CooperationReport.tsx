import {useEffect,useMemo,useState} from "react";
import {Download,RefreshCw,Search,Edit3,X,Save} from "lucide-react";
import {useProjects} from "../projects/application/ProjectsContext";
import {supabase} from "../../core/infrastructure/supabase";
import {useAuth} from "../auth/application/AuthContext";
import {buildReportRow,columns,exportCsv,reportValue,type ReportingDetails,type ReportRow} from "./model";
import type {FinancialYear,Amount} from "../execution/application/financialExecution";
import type {AuthUser} from "../auth/domain/User";
import {permissions} from "../auth/domain/permissions";
import {confirmNavigation,useUnsavedChanges} from "../../core/unsavedChanges";
import type {Project} from "../projects/domain/Project";
import "./reporting.css";

type SavedDetails={project_id:string;details:ReportingDetails;revision:number};
type ReportingRepository={
 load:(ids:string[])=>Promise<{matrices:Record<string,FinancialYear[]>;details:Record<string,SavedDetails>}>;
 save:(id:string,draft:ReportingDetails,old:SavedDetails|undefined)=>Promise<SavedDetails>;
};
const remoteRepository:ReportingRepository={
 async load(ids){
  const matrices:Record<string,FinancialYear[]>={},details:Record<string,SavedDetails>={};
  for(let i=0;i<ids.length;i+=100){
   const chunk=ids.slice(i,i+100);
   const [a,b]=await Promise.all([supabase.from("execution_records").select("project_id,record").in("project_id",chunk),supabase.from("cooperation_reporting_details").select("project_id,details,revision").in("project_id",chunk)]);
   if(a.error||b.error)throw new Error(a.error?.message||b.error?.message);
   for(const row of a.data||[]){const years=row.record?.monitoring?.financialExecution;if(Array.isArray(years))matrices[row.project_id]=years;}
   for(const row of b.data||[])details[row.project_id]=row as SavedDetails;
  }
  return {matrices,details};
 },
 async save(id,draft,old){
  const request=old?supabase.from("cooperation_reporting_details").update({details:draft}).eq("project_id",id).eq("revision",old.revision):supabase.from("cooperation_reporting_details").insert({project_id:id,details:draft});
  const {data,error}=await request.select("project_id,details,revision").maybeSingle();
  if(error||!data)throw new Error(error?.message||"El registro cambió. Actualice antes de guardar.");
  return data as SavedDetails;
 }
};
const money=(v:Amount)=>v===null?"Sin información":"USD "+reportValue(v,"money");
const sumKnown=(values:(unknown)[])=>{const known=values.filter((v):v is number=>typeof v==="number"&&Number.isFinite(v));return {value:known.length?known.reduce((a,b)=>a+b,0):null,count:known.length};};
const fields:{key:keyof ReportingDetails;label:string;type:"text"|"date"|"number"}[]=[
 {key:"short_name",label:"Nombre corto del proyecto",type:"text"},{key:"source_1",label:"Fuente cooperante 1",type:"text"},
 {key:"source_2",label:"Fuente cooperante 2",type:"text"},{key:"source_3",label:"Fuente cooperante 3",type:"text"},
 {key:"field_executor",label:"Ejecutor en campo",type:"text"},{key:"entity_budget",label:"Presupuesto total para la entidad (USD)",type:"number"},
 {key:"operation_end",label:"Fecha final de operación",type:"date"},
 ...([1,2,3,4] as const).map(n=>({key:("extension_"+n) as keyof ReportingDetails,label:"Fecha de extensión "+n,type:"date" as const}))
];
export function CooperationReport(){
 const {visibleProjects}=useProjects();const {currentUser}=useAuth();
 return <CooperationReportView visibleProjects={visibleProjects} currentUser={currentUser} repository={remoteRepository}/>;
}
export function CooperationReportView({visibleProjects,currentUser,repository}:{visibleProjects:Project[];currentUser:AuthUser|null;repository:ReportingRepository}){
 const [matrices,setMatrices]=useState<Record<string,FinancialYear[]>>({});
 const [details,setDetails]=useState<Record<string,SavedDetails>>({});
 const [loading,setLoading]=useState(true),[error,setError]=useState(""),[reload,setReload]=useState(0);
 const [year,setYear]=useState(""),[search,setSearch]=useState(""),[entity,setEntity]=useState("");
 const [editing,setEditing]=useState<string|null>(null),[draft,setDraft]=useState<ReportingDetails>({}),[saving,setSaving]=useState(false),[saveError,setSaveError]=useState("");
 const access=permissions(currentUser);
 const dirty=!!editing&&JSON.stringify(draft)!==JSON.stringify(details[editing]?.details??{});
 useUnsavedChanges(dirty||saving);
 const closeEdit=()=>{if(!saving&&confirmNavigation())setEditing(null);};
 const ids=visibleProjects.map(p=>p.id).sort().join("|");
 useEffect(()=>{
  let live=true;setLoading(true);setError("");
  const run=async()=>{
   if(!access.report){if(live){setMatrices({});setDetails({});setLoading(false);}return;}
   const result=await repository.load(ids?ids.split("|"):[]);
   if(live){setMatrices(result.matrices);setDetails(result.details);setLoading(false);}
  };
  void run().catch(e=>{if(live){setError(e.message||"No se pudo cargar la reportería.");setLoading(false);}});
  return()=>{live=false;};
 },[ids,reload,repository,access.report,currentUser?.id]);
 const years=useMemo(()=>Array.from(new Set(Object.values(matrices).flatMap(y=>y.map(x=>x.year).filter((x):x is number=>typeof x==="number")))).sort((a,b)=>b-a),[matrices]);
 const selectedYear=year&&years.includes(Number(year))?Number(year):years[0]??null;
 const rows=useMemo(()=>visibleProjects.map(p=>buildReportRow(p,matrices[p.id]?.find(y=>y.year===selectedYear),details[p.id]?.details)),[visibleProjects,matrices,details,selectedYear]);
 const entities=Array.from(new Set(rows.flatMap(r=>typeof r.values.entity==="string"?[r.values.entity]:[]))).sort();
 const filtered=rows.filter(r=>(!entity||r.values.entity===entity)&&(!search||Object.values(r.values).some(v=>String(v??"").toLowerCase().includes(search.toLowerCase()))));
 const annual=sumKnown(filtered.map(r=>r.values.annualBudget)),execution=sumKnown(filtered.map(r=>r.annualExecuted)),projectTotal=sumKnown(filtered.map(r=>r.values.projectBudget));
 const quarters=[1,2,3,4].map(q=>sumKnown(filtered.map(r=>r.values["quarter"+q])));
 const max=Math.max(1,...quarters.map(q=>q.value??0));
 const download=()=>{const url=URL.createObjectURL(new Blob([exportCsv(filtered)],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="reporteria-cooperacion-"+(selectedYear??"sin-ejercicio")+".csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
 const beginEdit=(r:ReportRow)=>{if(!access.editReport)return;setEditing(r.id);setDraft({...details[r.id]?.details});setSaveError("");};
 const save=async()=>{
  if(!editing||saving||!access.editReport)return;
  if(draft.entity_budget!=null&&(!Number.isFinite(draft.entity_budget)||draft.entity_budget<0)){setSaveError("El presupuesto debe ser un número no negativo.");return;}
  setSaving(true);setSaveError("");
  try{
   const old=details[editing];
   const data=await repository.save(editing,draft,old);
   setDetails(prev=>({...prev,[editing]:data}));setEditing(null);
  }catch(e){setSaveError(e instanceof Error?e.message:"No se pudo guardar.");}finally{setSaving(false);}
 };
 if(!access.report)return <p role="alert">Acceso no autorizado a reportería.</p>;
 return <section className="cooperation-report" aria-label="Reportería de cooperación">
   <div className="report-heading"><div><h1>Reportería de cooperación</h1><p>Consolidado de proyectos y ejecución financiera</p></div><div className="report-actions"><button type="button" className="btn btn-secondary" disabled={loading||saving||dirty} onClick={()=>setReload(n=>n+1)}><RefreshCw size={15}/> Actualizar</button><button type="button" className="btn btn-primary" disabled={loading||!!error||!filtered.length} onClick={download}><Download size={16}/> Exportar Excel (CSV)</button></div></div>
   {error&&<div role="alert" className="report-error">No se pudo cargar el consolidado: {error}</div>}
   {loading?<p role="status">Cargando información institucional…</p>:!error&&<>
   <div className="report-filters">
    <label>Ejercicio<select value={selectedYear??""} onChange={e=>setYear(e.target.value)}>{!years.length&&<option value="">Sin ejercicios registrados</option>}{years.map(y=><option key={y} value={y}>{y}</option>)}</select></label>
    <label>Entidad líder<select value={entity} onChange={e=>setEntity(e.target.value)}><option value="">Todas las entidades</option>{entities.map(e=><option key={e}>{e}</option>)}</select></label>
    <label className="report-search">Buscar proyecto<span><Search size={16}/><input placeholder="Código, nombre, agencia…" value={search} onChange={e=>setSearch(e.target.value)}/></span></label>
   </div>
   <div className="report-kpis">
    <div><span>Proyectos</span><strong>{filtered.length}</strong></div>
    <div><span>Presupuesto total de proyectos</span><strong>{money(projectTotal.value)}</strong><small>{projectTotal.count} de {filtered.length} con información</small></div>
    <div><span>Presupuesto anual {selectedYear}</span><strong>{money(annual.value)}</strong><small>{annual.count} de {filtered.length} con información</small></div>
    <div><span>Ejecución anual {selectedYear}</span><strong>{money(execution.value)}</strong><small>{execution.count} de {filtered.length} con información</small></div>
   </div>
   <section className="report-chart"><h2>Ejecución financiera por trimestre · {selectedYear??"Sin ejercicio"}</h2>{quarters.map((q,i)=><div className="report-chart-row" key={i}><span>{["I","II","III","IV"][i]} trimestre</span><div className="report-chart-track"><div style={{width:(q.value??0)/max*100+"%"}}/></div><strong>{money(q.value)}</strong><small>{q.count}/{filtered.length} proyectos</small></div>)}</section>
   <div className="report-table-header"><h2>Base de datos de cooperación</h2><span>{filtered.length} proyectos · {columns.length} campos</span></div>
   <p className="report-note">Montos en USD. La ejecución acumulada conserva la fecha de corte registrada en la ficha. Su porcentaje se calcula sobre el presupuesto total del proyecto; el anual utiliza el presupuesto anual modificado o inicial. Una celda vacía indica información no registrada.</p>
   <div className="report-scroll" tabIndex={0} aria-label="Tabla consolidada de 29 campos"><table className="apec-cell-table report-table"><thead><tr><th>Acción</th>{columns.map(c=><th key={c.key}>{c.label}{c.kind==="money"?" (USD)":""}</th>)}</tr></thead><tbody>{filtered.map(r=><tr key={r.id}><td>{access.editReport&&<button className="report-edit" type="button" onClick={()=>beginEdit(r)} title="Editar datos complementarios"><Edit3 size={15}/></button>}</td>{columns.map(c=><td key={c.key} className={c.kind==="money"||c.kind==="percent"?"report-number":""}>{reportValue(r.values[c.key],c.kind)}{c.key==="accumulated"&&r.accumulatedThrough&&<small>Al {r.accumulatedThrough}</small>}</td>)}</tr>)}{!filtered.length&&<tr><td colSpan={30}>No hay proyectos para los filtros seleccionados.</td></tr>}</tbody></table></div>
   </>}
   {editing&&access.editReport&&<div className="report-modal-backdrop"><section role="dialog" aria-modal="true" aria-label="Datos complementarios" className="report-modal"><div className="report-heading"><h2>Datos complementarios · {editing}</h2><button className="report-edit" type="button" disabled={saving} onClick={closeEdit} aria-label="Cerrar"><X size={20}/></button></div><p className="report-note">Los demás campos se actualizan automáticamente desde las fichas técnica y de seguimiento.</p><div className="report-form"><label>¿Cuenta con presupuesto asignado solo al MINAM?<select value={draft.minam_only==null?"":String(draft.minam_only)} onChange={e=>setDraft({...draft,minam_only:e.target.value===""?null:e.target.value==="true"})}><option value="">Sin información</option><option value="true">Sí</option><option value="false">No</option></select></label>{fields.map(f=><label key={f.key}>{f.label}<input type={f.type} min={f.type==="number"?0:undefined} step={f.type==="number"?"0.01":undefined} value={String(draft[f.key]??"")} onChange={e=>setDraft({...draft,[f.key]:f.type==="number"?(e.target.value===""?null:e.target.valueAsNumber):e.target.value})}/></label>)}</div>{saveError&&<p role="alert" className="report-error">{saveError}</p>}<div className="report-actions"><button className="btn btn-secondary" type="button" disabled={saving} onClick={closeEdit}>Cancelar</button><button className="btn btn-primary" type="button" disabled={saving} onClick={()=>void save()}><Save size={15}/>{saving?"Guardando…":"Guardar"}</button></div></section></div>}
 </section>;
}
