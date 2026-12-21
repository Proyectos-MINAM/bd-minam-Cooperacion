import { useEffect, useState } from "react";
import { Pencil, Plus, Save, X, History } from "lucide-react";
import { supabase } from "../../core/infrastructure/supabase";
import { useAuth } from "../auth/application/AuthContext";
import { blankRecord, blankProcess, blankAlert, blankStage, identityRows, scopeFields, validationRows, staffStages, goodsStages, sections, evidenceLinks } from "./model";
import type { ProcurementRecord, Section, StageValue } from "./model";
import "./procurement.css";

type Version = { revision:number; section:Section; actor_name:string; actor_position:string; created_at:string };
const metadata = "revision,section,actor_name,actor_position,created_at";
const alertStatuses = ["Pendiente","Con conocimiento","En curso","Implementado"];
const stageStatuses = ["Pendiente","En curso","Completado","N/A"];

export function ProcurementSheet({projectId}:{projectId:string}) {
  const {currentUser}=useAuth();
  const [record,setRecord]=useState<ProcurementRecord>(blankRecord);
  const [draft,setDraft]=useState<ProcurementRecord|null>(null);
  const [editing,setEditing]=useState<Section|null>(null);
  const [versions,setVersions]=useState<Version[]>([]);
  const [revision,setRevision]=useState(0);
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const [actor,setActor]=useState("");
  const [position,setPosition]=useState("");
  const [historical,setHistorical]=useState<ProcurementRecord|null>(null);
  const [historicalRevision,setHistoricalRevision]=useState(0);
  const [reload,setReload]=useState(0);
  useEffect(()=>{
    let live=true;
    setLoading(true); setError(""); setNotice(""); setDraft(null);setEditing(null);setHistorical(null);
    if(currentUser?.role!=="admin_ogcai"||projectId!=="10248") return;
    void (async()=>{
      const result=await supabase.from("procurement_versions").select(metadata).eq("project_id",projectId).order("revision",{ascending:false});
      if(!live)return;
      if(result.error){setError("No se pudo cargar la ficha: "+result.error.message);setLoading(false);return;}
      const rows=(result.data||[]) as Version[];
      const latest=rows[0]?.revision||0;
      if(latest){
        const result=await supabase.from("procurement_versions").select("record").eq("project_id",projectId).eq("revision",latest).single();
        if(!live)return;
        if(result.error){setError("No se pudo cargar la ficha: "+result.error.message);setLoading(false);return;}
        setRecord(result.data.record as ProcurementRecord);
      }else setRecord(blankRecord());
      setVersions(rows);setRevision(latest);setLoading(false);
    })();
    return()=>{live=false;};
  },[projectId,currentUser?.id,currentUser?.role,reload]);
  if(currentUser?.role!=="admin_ogcai"||projectId!=="10248")return null;
  const view=historical||draft||record;
  const start=(section:Section)=>{setDraft(structuredClone(record));setEditing(section);setActor("");setPosition("");setError("");setNotice("");};
  const cancel=()=>{setDraft(null);setEditing(null);setError("");};
  const save=async()=>{
    if(!draft||!editing||saving)return;
    if(!actor.trim()||!position.trim()){setError("Indique el nombre y cargo de la persona responsable del registro.");return;}
    const next={...record,[editing]:draft[editing]};
    if(JSON.stringify(next)===JSON.stringify(record)){setError("No hay cambios para guardar.");return;}
    if(editing==="staff"||editing==="goods"){
      const invalid=next[editing].some(p=>Object.values(p.stages).some(s=>s.evidence.split(/\r?\n/).filter(line=>line.trim()).length!==evidenceLinks(s.evidence).length));
      if(invalid){setError("Los enlaces de evidencia deben ser direcciones HTTP o HTTPS, uno por línea.");return;}
    }
    setSaving(true);setError("");
    try{
      const {data,error}=await supabase.from("procurement_versions").insert({project_id:projectId,revision:revision+1,section:editing,record:next,actor_name:actor.trim(),actor_position:position.trim()}).select(metadata).single();
      if(error)throw error;
      setRecord(next);setRevision(data.revision);setVersions(v=>[data as Version,...v]);setDraft(null);setEditing(null);
      setNotice("Nueva información registrada. Se ha conservado la versión anterior en el historial.");
    }catch(e){setError("No se pudo guardar. "+(e instanceof Error?e.message:((e as {message?:string})?.message||"Intente nuevamente.")));}
    finally{setSaving(false);}
  };
  const editButton=(section:Section)=>!editing&&!historical&&!loading&&<button type="button" className="execution-section-pencil" onClick={()=>start(section)}><Pencil size={15}/><span>Editar sección</span></button>;
  const heading=(section:Section)=><div className="execution-horizontal-heading"><h3>{sections[section]}</h3>{editButton(section)}</div>;
  const field=(section:"identification"|"validation",key:string)=>{
    const value=view[section][key]||"";
    if(editing!==section)return <span className="procurement-value">{value}</span>;
    const update=(value:string)=>setDraft(old=>old&&({...old,[section]:{...old[section],[key]:value}}));
    if(key==="Estado general del proyecto")return <select aria-label={key} value={value} onChange={e=>update(e.target.value)}><option value=""/>{["Preparación","Ejecución","Cierre","N/A"].map(s=><option key={s}>{s}</option>)}</select>;
    if(key.startsWith("Fecha"))return <input type="date" aria-label={key} value={value} onChange={e=>update(e.target.value)}/>;
    return <textarea rows={2} aria-label={key} value={value} onChange={e=>update(e.target.value)}/>;
  };
  const updateStage=(kind:"staff"|"goods",id:string,index:number,field:keyof StageValue,value:string)=>setDraft(old=>old&&({...old,[kind]:old[kind].map(p=>p.id===id?{...p,stages:{...p.stages,[index]:{...(p.stages[index]||blankStage()),[field]:value}}}:p)}));
  const processTable=(kind:"staff"|"goods")=>{
    const catalog=kind==="staff"?staffStages:goodsStages;const isEdit=editing===kind;
    return <section>{heading(kind)}{kind==="staff"&&<p>Se llenará para cada TDR y proceso de convocatoria, evaluación, selección y contratación.</p>}
      {view[kind].map((process,i)=><details key={process.id} open={isEdit||i===0||undefined} className="procurement-process">
        <summary>Proceso {i+1}{process.name?": "+process.name:""}</summary>
        {isEdit&&<label className="procurement-name">Nombre del proceso / TDR <input value={process.name} onChange={e=>setDraft(old=>old&&({...old,[kind]:old[kind].map(p=>p.id===process.id?{...p,name:e.target.value}:p)}))}/></label>}
        <div className="procurement-scroll"><table className="apec-cell-table procurement-stages"><thead><tr><th>Etapa</th><th>Insumos</th><th>Estado situacional / Fecha</th></tr></thead><tbody>
        {catalog.map((stage,index)=>{
          const value=process.stages[index]||blankStage();
          const set=(field:keyof StageValue,value:string)=>updateStage(kind,process.id,index,field,value);
          return <tr key={stage.title}><td>{stage.title}</td><td><ul>{stage.inputs.map((input,j)=><li key={j}>{input}</li>)}</ul>
            {isEdit?<label className="procurement-evidence">Evidencias / enlaces (uno por línea)<textarea aria-label={stage.title+" evidencias"} rows={2} value={value.evidence} onChange={e=>set("evidence",e.target.value)}/></label>:<>{evidenceLinks(value.evidence).map((url,i)=><div key={url+i}><a href={url} target="_blank" rel="noopener noreferrer">Ver evidencia {i+1}</a></div>)}</>}
          </td><td>{isEdit?<div className="procurement-controls"><select aria-label={stage.title+" estado"} value={value.status} onChange={e=>set("status",e.target.value)}><option value=""/>{stageStatuses.map(s=><option key={s}>{s}</option>)}</select><input aria-label={stage.title+" fecha"} type="date" value={value.date} onChange={e=>set("date",e.target.value)}/><textarea aria-label={stage.title+" observaciones"} placeholder="Observaciones" rows={2} value={value.notes} onChange={e=>set("notes",e.target.value)}/></div>:<div className="procurement-value">{[value.status,value.date,value.notes].filter(Boolean).join("\n")}</div>}</td></tr>;
        })}</tbody></table></div>
      </details>)}
      {isEdit&&<button type="button" className="btn btn-secondary btn-sm" onClick={()=>setDraft(old=>old&&({...old,[kind]:[...old[kind],blankProcess(crypto.randomUUID())]}))}><Plus size={14}/>Agregar proceso</button>}
    </section>;
  };
  return <div className="procurement-sheet">
    <h2>Ficha de contrataciones en proyectos GEF</h2>
    {loading&&<p role="status">Cargando ficha…</p>}
    {notice&&<p role="status" className="procurement-notice">{notice}</p>}
    {error&&<p role="alert" className="execution-section-error">{error} {!editing&&<button className="btn btn-secondary btn-sm" onClick={()=>setReload(n=>n+1)}>Reintentar</button>}</p>}
    {!loading&&(!error||editing||revision>0)&&<>
    {historical&&<p className="procurement-notice">Versión histórica {historicalRevision} <button type="button" className="btn btn-secondary btn-sm" onClick={()=>setHistorical(null)}>Volver a la versión actual</button></p>}
    <section>{heading("identification")}
      <div className="procurement-scroll"><table className="apec-cell-table procurement-identification"><thead><tr><th>Dato</th><th>Dato</th></tr></thead><tbody>{identityRows.map(row=><tr key={row[0]}>{row.map(key=><td key={key}><strong>{key}:</strong>{field("identification",key)}</td>)}</tr>)}</tbody></table></div>
      <div className="procurement-scroll"><table className="apec-cell-table"><thead><tr><th>Ámbito</th><th>Información</th></tr></thead><tbody>{scopeFields.map(key=><tr key={key}><td>{key}</td><td>{field("identification",key)}</td></tr>)}</tbody></table></div>
    </section>
    {processTable("staff")}{processTable("goods")}
    <section>{heading("alerts")}<p>Registre alertas, decisiones, problemas, soluciones, lecciones aprendidas y recomendaciones desde los TDR hasta la calificación del servicio.</p>
      <div className="procurement-scroll"><table className="apec-cell-table"><thead><tr><th>N.º</th><th>Descripción de la alerta, decisión, acción</th><th>Responsable</th><th>Seguimiento de la implementación de la alerta o decisión</th></tr></thead><tbody>{view.alerts.map((a,i)=><tr key={i}><td>{i+1}</td>{(["description","responsible","status"] as const).map(k=><td key={k}>{editing==="alerts"?k==="status"?<select aria-label={"Estado alerta "+(i+1)} value={a[k]} onChange={e=>setDraft(old=>old&&({...old,alerts:old.alerts.map((x,j)=>i===j?{...x,[k]:e.target.value}:x)}))}><option value=""/>{alertStatuses.map(s=><option key={s}>{s}</option>)}</select>:<textarea aria-label={(k==="description"?"Descripción":"Responsable")+" alerta "+(i+1)} rows={2} value={a[k]} onChange={e=>setDraft(old=>old&&({...old,alerts:old.alerts.map((x,j)=>i===j?{...x,[k]:e.target.value}:x)}))}/>:<span className="procurement-value">{a[k]}</span>}</td>)}</tr>)}</tbody></table></div>
      {editing==="alerts"&&<button type="button" className="btn btn-secondary btn-sm" onClick={()=>setDraft(old=>old&&({...old,alerts:[...old.alerts,blankAlert()]}))}><Plus size={14}/>Agregar alerta</button>}
    </section>
    <section>{heading("validation")}<div className="procurement-scroll"><table className="apec-cell-table procurement-identification"><thead><tr><th>Dato</th><th>Dato</th></tr></thead><tbody>{validationRows.map(row=><tr key={row[0]}>{row.map(key=><td key={key} colSpan={row.length===1?2:1}><strong>{key}:</strong>{field("validation",key)}</td>)}</tr>)}</tbody></table></div></section>
    {editing&&<div className="procurement-save"><strong>{sections[editing]}</strong>{error&&<p role="alert" className="execution-section-error">{error}</p>}<label>Nombre de quien registra<input value={actor} onChange={e=>setActor(e.target.value)}/></label><label>Cargo<input value={position} onChange={e=>setPosition(e.target.value)}/></label><div><button className="btn btn-secondary btn-sm" type="button" disabled={saving} onClick={cancel}><X size={14}/>Cancelar</button><button className="btn btn-primary btn-sm" type="button" disabled={saving} onClick={()=>void save()}><Save size={14}/>{saving?"Guardando…":"Guardar cambios"}</button></div></div>}
    <section><div className="execution-horizontal-heading"><h3><History size={17}/> Historial de novedades</h3></div><div className="procurement-scroll"><table className="apec-cell-table"><thead><tr><th>Fecha y hora</th><th>Sección</th><th>Responsable / cargo</th><th>Versión</th></tr></thead><tbody>{versions.map(v=><tr key={v.revision}><td>{new Date(v.created_at).toLocaleString("es-PE",{timeZone:"America/Lima"})}</td><td>{sections[v.section]}</td><td>{v.actor_name} / {v.actor_position}</td><td><button type="button" className="apec-toolbar-link" disabled={!!editing||saving} onClick={async()=>{const r=await supabase.from("procurement_versions").select("record").eq("project_id",projectId).eq("revision",v.revision).single();if(r.error)setError(r.error.message);else {setHistorical(r.data.record as ProcurementRecord);setHistoricalRevision(v.revision);}}}>Ver {v.revision}</button></td></tr>)}</tbody></table></div></section>
    </>}
  </div>;
}
