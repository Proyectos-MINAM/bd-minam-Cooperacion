import {useEffect,useState,useRef} from "react";
import {Download,RefreshCw,Edit3,X,Save} from "lucide-react";
import {useProjects} from "../projects/application/ProjectsContext";
import {supabase} from "../../core/infrastructure/supabase";
import {useAuth} from "../auth/application/AuthContext";
import {buildReportRow,columns,exportCsv,reportValue,type ReportingDetails,type ReportRow} from "./model";
import {financialTotals,annualExecuted,effectiveBudget,sumAmounts,percentage,type FinancialYear,type Amount} from "../execution/application/financialExecution";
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
   const [a,b]=await Promise.all([supabase.from("execution_records").select("project_id,financial:record->monitoring->financialExecution").in("project_id",chunk),supabase.from("cooperation_reporting_details").select("project_id,details,revision").in("project_id",chunk)]);
   if(a.error||b.error)throw new Error(a.error?.message||b.error?.message);
   for(const row of a.data||[]){if(Array.isArray(row.financial))matrices[row.project_id]=row.financial as unknown as FinancialYear[];}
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
const fields:{key:keyof ReportingDetails;label:string;type:"text"|"date"|"number"}[]=[
 {key:"short_name",label:"Nombre corto del proyecto",type:"text"},{key:"source_1",label:"Fuente cooperante 1",type:"text"},
 {key:"source_2",label:"Fuente cooperante 2",type:"text"},{key:"source_3",label:"Fuente cooperante 3",type:"text"},
 {key:"field_executor",label:"Ejecutor en campo",type:"text"},{key:"entity_budget",label:"Presupuesto total para la entidad (USD)",type:"number"},
 {key:"operation_end",label:"Fecha final de operación",type:"date"},
 ...([1,2,3,4] as const).map(n=>({key:("extension_"+n) as keyof ReportingDetails,label:"Fecha de extensión "+n,type:"date" as const}))
];
export function CooperationReport(){
 const {visibleProjects,projectsLoading,projectsError,retryProjects}=useProjects();const {currentUser}=useAuth();
 if(projectsLoading)return <p className="module-loading" role="status">Cargando cartera de proyectos…</p>;
 if(projectsError)return <div className="module-error" role="alert"><p>{projectsError}</p><button className="btn btn-secondary" onClick={retryProjects}>Reintentar consulta</button></div>;
 return <CooperationReportView visibleProjects={visibleProjects} currentUser={currentUser} repository={remoteRepository}/>;
}
export function CooperationReportView({visibleProjects,currentUser,repository}:{visibleProjects:Project[];currentUser:AuthUser|null;repository:ReportingRepository}){
 const [matrices,setMatrices]=useState<Record<string,FinancialYear[]>>({});
 const [details,setDetails]=useState<Record<string,SavedDetails>>({});
 const [loading,setLoading]=useState(true),[error,setError]=useState(""),[reload,setReload]=useState(0);
 const [year,setYear]=useState(""),[projectId,setProjectId]=useState("");
 const project=visibleProjects.find(p=>p.id===projectId)??visibleProjects[0];
 const id=project?.id??"";
 const [exporting,setExporting]=useState(false),[exportError,setExportError]=useState('');
 const [editing,setEditing]=useState<string|null>(null),[draft,setDraft]=useState<ReportingDetails>({}),[saving,setSaving]=useState(false),[saveError,setSaveError]=useState("");
 const modal=useRef<HTMLElement>(null);
 const access=permissions(currentUser);
 const dirty=!!editing&&JSON.stringify(draft)!==JSON.stringify(details[editing]?.details??{});
 useUnsavedChanges(dirty||saving);
 const closeEdit=()=>{if(!saving&&confirmNavigation())setEditing(null);};
 useEffect(()=>{if(!editing)return;const previous=document.activeElement as HTMLElement|null;modal.current?.querySelector<HTMLElement>('input,select,button')?.focus();return()=>previous?.focus();},[editing]);
 useEffect(()=>{
  let live=true;setLoading(true);setError("");
  const run=async()=>{
   if(!access.report){if(live){setMatrices({});setDetails({});setLoading(false);}return;}
   const result=await repository.load(id?[id]:[]);
   if(live){setMatrices(result.matrices);setDetails(result.details);setLoading(false);}
  };
  void run().catch(e=>{if(live){setError(e.message||"No se pudo cargar la reportería.");setLoading(false);}});
  return()=>{live=false;};
 },[id,reload,repository,access.report,currentUser?.id]);
 const projectYears=matrices[id]??[];
 const years=projectYears.map(y=>y.year).filter((y):y is number=>typeof y==="number").sort((a,b)=>b-a);
 const selectedYear=year&&years.includes(Number(year))?Number(year):years[0]??null;
 const matrix=projectYears.find(y=>y.year===selectedYear);
 const row=project?buildReportRow(project,matrix,details[id]?.details):null;
 const filtered=row?[row]:[];
 const total=matrix?financialTotals(matrix):null;
 const physical=matrix?.physical;
 const physicalExecuted=physical&&matrix?sumAmounts(matrix.quarters.map(q=>physical.quarters[q]?.executed??null)):null;
 const physicalBudget=physical?.reprogrammed??physical?.planned??null;
 const quarters=matrix?.quarters??[];
 const max=Math.max(1,...quarters.flatMap(q=>[total?.quarters[q]?.budget??0,total?.quarters[q]?.executed??0]));
 const physicalMax=Math.max(1,...quarters.flatMap(q=>[physical?.quarters[q]?.planned??0,physical?.quarters[q]?.executed??0]));
 const selectedFilters=project?project.id+" · "+(project.acronym||project.name):"Sin proyecto";
 const value=(key:string)=>row?.values[key]??null;
 const amount=(key:string)=>typeof value(key)==="number"?value(key) as number:null;
 const rate=(v:Amount)=>v===null?"Sin información":reportValue(v,"percent");
 const downloadBlob=(blob:Blob,extension:string)=>{const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`reporteria-${id}-${selectedYear??'sin-ejercicio'}.${extension}`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
 const download=async()=>{setExportError('');setExporting(true);try{const {exportXlsx}=await import('./exportXlsx');downloadBlob(new Blob([exportXlsx(filtered,selectedYear,selectedFilters)],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),'xlsx');}catch{setExportError('No se pudo generar el Excel. Puede reintentar o descargar CSV.');}finally{setExporting(false);}};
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
   <div className="report-heading"><div><h1>Reportería de cooperación</h1><p>Reportes individuales de ejecución física y financiera</p></div><div className="report-actions"><button type="button" className="btn btn-secondary" disabled={loading||saving||dirty} onClick={()=>setReload(n=>n+1)}><RefreshCw size={15}/> Actualizar</button><button type="button" className="btn btn-secondary" disabled={loading||!!error||!filtered.length||exporting} onClick={()=>downloadBlob(new Blob([exportCsv(filtered)],{type:'text/csv;charset=utf-8'}),'csv')}>CSV</button><button type="button" className="btn btn-primary" disabled={loading||!!error||!filtered.length||exporting} onClick={()=>void download()}><Download size={16}/> {exporting?'Generando…':'Exportar Excel (.xlsx)'}</button></div></div>
   {exportError&&<p role="alert" className="report-error">{exportError}</p>}
   {error&&<div role="alert" className="report-error">No se pudo cargar el proyecto: {error}</div>}
   <div className="report-filters report-project-filters">
    <label>Proyecto<select value={id} onChange={e=>{setProjectId(e.target.value);setYear("");setMatrices({});setDetails({});setLoading(true);}}>{!visibleProjects.length&&<option value="">Sin proyectos disponibles</option>}{visibleProjects.map(p=><option key={p.id} value={p.id}>{p.acronym||p.name} · {p.id}</option>)}</select></label>
    <label>Ejercicio<select value={selectedYear??""} disabled={loading} onChange={e=>setYear(e.target.value)}>{!years.length&&<option value="">Sin ejercicios registrados</option>}{years.map(y=><option key={y} value={y}>{y}</option>)}</select></label>
   </div>
   {loading?<p role="status">Cargando información del proyecto…</p>:!error&&row&&project&&<>
   <div className="report-project-title"><h2>{project.acronym||project.name} · {project.id}</h2><p>{project.name}</p><small>{quarters.length?quarters.length+" trimestre(s) registrado(s) · "+selectedYear:"Sin ejecución registrada"}</small></div>
   <div className="report-kpis">
    <div><span>Presupuesto total del proyecto</span><strong>{money(amount("projectBudget"))}</strong></div>
    <div><span>Presupuesto anual {selectedYear}</span><strong>{money(amount("annualBudget"))}</strong></div>
    <div><span>Ejecución del ejercicio</span><strong>{money(row.annualExecuted)}</strong><small>{rate(amount("annualPercent"))} del presupuesto anual</small></div>
    <div><span>Ejecución acumulada</span><strong>{money(amount("accumulated"))}</strong><small>{row.accumulatedThrough?"Al "+row.accumulatedThrough:amount("accumulated")!==null?"Fecha de corte por confirmar":""}</small></div>
    <div><span>% ejecución acumulada</span><strong>{rate(amount("accumulatedPercent"))}</strong><small>Sobre el presupuesto total del proyecto</small></div>
    <div><span>Metas físicas ejecutadas</span><strong>{physicalExecuted??"Sin información"}</strong><small>{physicalBudget!==null?rate(percentage(physicalExecuted,physicalBudget))+" de "+physicalBudget+" metas":""}</small></div>
   </div>
   {matrix&&<>
    <section className="report-chart"><h2>Presupuesto y ejecución financiera · {selectedYear}</h2>{quarters.map(q=><div className="report-quarter" key={q}><h3>{["","I","II","III","IV"][q]} trimestre</h3>{([{label:"Presupuesto",v:total?.quarters[q]?.budget??null,budget:true},{label:"Ejecutado",v:total?.quarters[q]?.executed??null,budget:false}]).map(s=><div className="report-chart-row" key={s.label}><span>{s.label}</span><div className="report-chart-track" aria-hidden="true"><div className={s.budget?"report-budget-bar":""} style={{width:(s.v??0)/max*100+"%"}}/></div><strong>{money(s.v)}</strong></div>)}</div>)}</section>
    <section className="report-chart"><h2>Ejecución física · {selectedYear}</h2>{quarters.map(q=><div className="report-quarter" key={q}><h3>{["","I","II","III","IV"][q]} trimestre</h3>{[{label:"Programadas",v:physical?.quarters[q]?.planned??null,budget:true},{label:"Ejecutadas",v:physical?.quarters[q]?.executed??null,budget:false}].map(s=><div className="report-chart-row" key={s.label}><span>{s.label}</span><div className="report-chart-track" aria-hidden="true"><div className={s.budget?"report-budget-bar":""} style={{width:(s.v??0)/physicalMax*100+"%"}}/></div><strong>{s.v??"Sin información"}</strong></div>)}</div>)}</section>
    <section className="report-chart"><h2>Ejecución por componente</h2><div className="report-scroll"><table className="apec-cell-table report-detail-table"><thead><tr><th>Componente</th><th>Presupuesto anual (USD)</th><th>Ejecutado (USD)</th><th>% anual</th></tr></thead><tbody>{matrix.rows.map(r=><tr key={r.id}><td>{r.label}</td><td>{money(effectiveBudget(r))}</td><td>{money(annualExecuted(r,quarters))}</td><td>{rate(percentage(annualExecuted(r,quarters),effectiveBudget(r)))}</td></tr>)}</tbody></table></div></section>
    <section className="report-chart"><h2>Histórico del proyecto</h2><div className="report-scroll"><table className="apec-cell-table report-detail-table"><thead><tr><th>Año</th><th>Presupuesto anual</th><th>Ejecución del ejercicio</th><th>% anual</th><th>Corte acumulado</th></tr></thead><tbody>{[...projectYears].sort((a,b)=>(b.year??0)-(a.year??0)).map(y=>{const r=buildReportRow(project,y,details[id]?.details);return <tr key={y.id}><td>{y.year} · {y.quarters.length}T</td><td>{money(typeof r.values.annualBudget==="number"?r.values.annualBudget:null)}</td><td>{money(r.annualExecuted)}</td><td>{rate(typeof r.values.annualPercent==="number"?r.values.annualPercent:null)}</td><td>{r.accumulatedThrough||"Sin fecha confirmada"}</td></tr>})}</tbody></table></div></section>
    {physical&&<section className="report-chart"><h2>Logros registrados</h2>{quarters.map(q=><details key={q}><summary>{["","I","II","III","IV"][q]} trimestre · {physical.quarters[q]?.achievements.length??0} logros</summary>{physical.quarters[q]?.achievements.map(a=><article className="report-achievement" key={a.id}><strong>{a.indicator}</strong><p>{a.description}</p></article>)}</details>)}</section>}
    {matrix.notes&&<section className="report-chart"><details><summary>Fuentes, observaciones y diferencias entre reportes</summary><p className="report-source-notes">{matrix.notes}</p></details></section>}
   </>}
   <div className="report-table-header"><h2>Ficha de datos de cooperación</h2>{access.editReport&&<button className="report-edit" type="button" onClick={()=>beginEdit(row)}><Edit3 size={15}/> Editar datos complementarios</button>}</div>
   <p className="report-note">Montos en USD. El porcentaje anual utiliza el presupuesto modificado o inicial. Los datos faltantes no equivalen a cero.</p>
   <div className="report-scroll"><table className="apec-cell-table report-detail-table report-data-table"><thead><tr><th>Campo</th><th>Información</th></tr></thead><tbody>{columns.map(c=><tr key={c.key}><th scope="row">{c.label}{c.kind==="money"?" (USD)":""}</th><td>{reportValue(row.values[c.key],c.kind)||"Sin información"}</td></tr>)}</tbody></table></div>
   </>}
   {!loading&&!error&&!row&&<p>No hay proyectos disponibles.</p>}
   {editing&&access.editReport&&<div className="report-modal-backdrop"><section ref={modal} role="dialog" aria-modal="true" aria-label="Datos complementarios" className="report-modal" onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();closeEdit();}if(e.key==='Tab'){const nodes=Array.from(modal.current?.querySelectorAll<HTMLElement>('button:not(:disabled),input:not(:disabled),select:not(:disabled)')||[]);const first=nodes[0],last=nodes.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}}}><div className="report-heading"><h2>Datos complementarios · {editing}</h2><button className="report-edit" type="button" disabled={saving} onClick={closeEdit} aria-label="Cerrar"><X size={20}/></button></div><p className="report-note">Los demás campos se actualizan automáticamente desde las fichas técnica y de seguimiento.</p><div className="report-form"><label>¿Cuenta con presupuesto asignado solo al MINAM?<select value={draft.minam_only==null?"":String(draft.minam_only)} onChange={e=>setDraft({...draft,minam_only:e.target.value===""?null:e.target.value==="true"})}><option value="">Sin información</option><option value="true">Sí</option><option value="false">No</option></select></label>{fields.map(f=><label key={f.key}>{f.label}<input type={f.type} min={f.type==="number"?0:undefined} step={f.type==="number"?"0.01":undefined} value={String(draft[f.key]??"")} onChange={e=>setDraft({...draft,[f.key]:f.type==="number"?(e.target.value===""?null:e.target.valueAsNumber):e.target.value})}/></label>)}</div>{saveError&&<p role="alert" className="report-error">{saveError}</p>}<div className="report-actions"><button className="btn btn-secondary" type="button" disabled={saving} onClick={closeEdit}>Cancelar</button><button className="btn btn-primary" type="button" disabled={saving} onClick={()=>void save()}><Save size={15}/>{saving?"Guardando…":"Guardar"}</button></div></section></div>}
 </section>;
}
