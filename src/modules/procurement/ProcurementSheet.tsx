import {hasValue,hasRecorded} from "../../core/filledFields";
import { useEffect, useState } from "react";
import { ArrowLeft, Pencil, Plus, Save, X, History, Printer } from "lucide-react";
import { supabase } from "../../core/infrastructure/supabase";
import { useAuth } from "../auth/application/AuthContext";
import { blankRecord, blankProcess, blankAlert, blankStage, identityRows, scopeFields, validationRows, staffStages, goodsStages, sections, evidenceLinks,structuredStageFields } from "./model";
import type { ProcurementRecord, Section, StageValue,ProcurementAttachment } from "./model";
import {uploadProcurementEvidence} from "./evidence";
import {PrivatePdf} from "../documents/presentation/PrivatePdf";
import {useUnsavedChanges} from "../../core/unsavedChanges";
import type {Project} from "../projects/domain/Project";
import {projectIdentification,identificationValue,type IdentificationDates} from "./projectIdentification";
import "./procurement.css";

type Version = { revision:number; section:Section; actor_name:string; actor_position:string; actor_account?:string;actor_id?:string; created_at:string };
const metadata = "revision,section,actor_name,actor_position,actor_account,actor_id,created_at";
const alertStatuses = ["Pendiente","Con conocimiento","En curso","Implementado"];
const stageStatuses = ["Pendiente","En curso","Completado","N/A"];

export function ProcurementSheet({project,onBack}:{project:Project;onBack?:()=>void}) {
  const projectId=project.id;
  const {currentUser}=useAuth();
  const [identificationDates,setIdentificationDates]=useState<IdentificationDates|null>(null);
  const [identificationWarning,setIdentificationWarning]=useState(false);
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
  const [focus,setFocus]=useState<{id:string;stage?:number}|null>(null);
  const [pending,setPending]=useState<Record<string,File[]>>({});
  const [preview,setPreview]=useState<ProcurementAttachment|null>(null);
  const dirty=!!draft&&(JSON.stringify(draft)!==JSON.stringify(record)||Object.values(pending).some(v=>v.length>0));
  useUnsavedChanges(dirty||saving);
  useEffect(()=>{
    let live=true;
    setIdentificationDates(null);setIdentificationWarning(false);
    if(currentUser?.role==="admin_ogcai"&&projectId==="10248"){
      void supabase.from("execution_records").select("pir:record->monitoring->pir").eq("project_id",projectId).maybeSingle().then(r=>{
        if(!live)return;
        if(r.error)setIdentificationWarning(true);
        else setIdentificationDates((r.data?.pir as IdentificationDates|null)||null);
      },()=>{if(live)setIdentificationWarning(true);});
    }
    return()=>{live=false;};
  },[projectId,currentUser?.id,currentUser?.role,reload]);
  useEffect(()=>{
    if(loading||currentUser?.role!=="admin_ogcai"||!projectId)return;
    let live=true;
    const check=async()=>{const r=await supabase.from("procurement_versions").select(metadata).eq("project_id",projectId).order("revision",{ascending:false}).limit(1);if(live&&!r.error&&r.data?.[0]&&r.data[0].revision>revision)setNotice("Hay una nueva versión de la ficha. Recargue para consultar la novedad.");};
    const timer=window.setInterval(()=>void check(),30000);
    const onFocus=()=>void check();window.addEventListener("focus",onFocus);
    return()=>{live=false;clearInterval(timer);window.removeEventListener("focus",onFocus);};
  },[loading,projectId,revision,currentUser?.role]);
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
  const inherited=projectIdentification(project,identificationDates);
  const identityValue=(section:"identification"|"validation",key:string)=>section==="identification"?identificationValue(key,view.identification,inherited,!!historical):view[section][key]||"";
  const stageFilled=(value:StageValue)=>[value.status,value.date,value.evidence,value.notes,value.attachments,value.details].some(hasValue);
  const processFilled=(process:ProcurementRecord["staff"][number])=>hasValue(process.name)||Object.values(process.stages).some(stageFilled);
  const shownFields=(section:"identification"|"validation",row:string[])=>editing===section?row:row.filter(key=>hasRecorded(identityValue(section,key)));
  const start=(section:Section,target?:{id:string;stage?:number})=>{setFocus(target||null);setPending({});setDraft(structuredClone(record));setEditing(section);setActor("");setPosition("");setError("");setNotice("");};
  const cancel=()=>{if(dirty&&!window.confirm("¿Descartar los cambios de esta sección?"))return;setDraft(null);setPending({});setFocus(null);setEditing(null);setError("");};
  const save=async()=>{
    if(!draft||!editing||saving)return;
    if(!actor.trim()||!position.trim()){setError("Indique el nombre y cargo de la persona responsable del registro.");return;}
    const next=structuredClone({...record,[editing]:draft[editing]});
    if(JSON.stringify(next)===JSON.stringify(record)&&!Object.values(pending).some(v=>v.length)){setError("No hay cambios para guardar.");return;}
    if(editing==="staff"||editing==="goods"){
      const invalid=next[editing].some(p=>Object.values(p.stages).some(s=>s.evidence.split(/\r?\n/).filter(line=>line.trim()).length!==evidenceLinks(s.evidence).length));
      if(invalid){setError("Los enlaces de evidencia deben ser direcciones HTTP o HTTPS, uno por línea.");return;}
    }
    setSaving(true);setError("");
    try{
      if(editing==="staff"||editing==="goods")for(const process of next[editing])for(const [key,files] of Object.entries(pending)){
        const [id,stage]=key.split("|");if(id!==process.id||!files.length)continue;
        const value=process.stages[stage]||blankStage();
        const attachments=[...(value.attachments||[])];
        for(const file of files){
          attachments.push(await uploadProcurementEvidence(projectId,file));
          const uploaded=[...attachments];
          setDraft(old=>old&&({...old,[editing]:old[editing].map(p=>p.id===id?{...p,stages:{...p.stages,[stage]:{...(p.stages[stage]||blankStage()),attachments:uploaded}}}:p)}));
          setPending(old=>({...old,[key]:(old[key]||[]).filter(f=>f!==file)}));
        }
        process.stages[stage]={...value,attachments};
      }
      const {data,error}=await supabase.from("procurement_versions").insert({project_id:projectId,revision:revision+1,section:editing,record:next,actor_name:actor.trim(),actor_position:position.trim()}).select(metadata).single();
      if(error)throw error;
      setRecord(next);setRevision(data.revision);setVersions(v=>[data as Version,...v]);setDraft(null);setPending({});setFocus(null);setEditing(null);
      setNotice("Nueva información registrada. Se ha conservado la versión anterior en el historial.");
    }catch(e){setError("No se pudo guardar. "+(e instanceof Error?e.message:((e as {message?:string})?.message||"Intente nuevamente.")));}
    finally{setSaving(false);}
  };
  const editButton=(section:Section)=>!editing&&!historical&&!loading&&<button type="button" className="execution-section-pencil" onClick={()=>start(section)}><Pencil size={15}/><span>Editar sección</span></button>;
  const heading=(section:Section)=><div className="execution-horizontal-heading"><h3>{sections[section]}</h3>{editButton(section)}</div>;
  const field=(section:"identification"|"validation",key:string)=>{
    const value=identityValue(section,key);
    if(editing!==section)return hasRecorded(value)?<span className="procurement-value">{value}</span>:null;
    if(section==="identification"&&inherited[key]&&!view.identification[key]?.trim())return <span className="procurement-value" title="Dato vinculado al expediente del proyecto">{value}</span>;
    const update=(value:string)=>setDraft(old=>old&&({...old,[section]:{...old[section],[key]:value}}));
    if(key==="Estado general del proyecto")return <select aria-label={key} value={value} onChange={e=>update(e.target.value)}><option value=""/>{["Preparación","Ejecución","Cierre","N/A"].map(s=><option key={s}>{s}</option>)}</select>;
    if(key.startsWith("Fecha"))return <input type="date" aria-label={key} value={value} onChange={e=>update(e.target.value)}/>;
    return <textarea rows={2} aria-label={key} value={value} onChange={e=>update(e.target.value)}/>;
  };
  const updateStage=(kind:"staff"|"goods",id:string,index:number,field:keyof StageValue,value:string|ProcurementAttachment[]|Record<string,string>[])=>setDraft(old=>old&&({...old,[kind]:old[kind].map(p=>p.id===id?{...p,stages:{...p.stages,[index]:{...(p.stages[index]||blankStage()),[field]:value}}}:p)}));
  const processTable=(kind:"staff"|"goods")=>{
    const catalog=kind==="staff"?staffStages:goodsStages;const isEdit=editing===kind;
    return <section>{heading(kind)}{kind==="staff"&&<p>Se llenará para cada TDR y proceso de convocatoria, evaluación, selección y contratación.</p>}
      {view[kind].map((process,i)=>(!isEdit&&!processFilled(process))?null:<details key={process.id} open={isEdit||i===0||undefined} className="procurement-process">
        <summary>Proceso {i+1}{process.name?": "+process.name:""}</summary>
        {!editing&&!historical&&<button type="button" className="btn btn-secondary btn-sm" onClick={()=>start(kind,{id:process.id})}><Pencil size={13}/>Editar proceso</button>}
        {isEdit&&(!focus||focus.id===process.id&&focus.stage===undefined)&&<label className="procurement-name">Nombre del proceso / TDR <input value={process.name} onChange={e=>setDraft(old=>old&&({...old,[kind]:old[kind].map(p=>p.id===process.id?{...p,name:e.target.value}:p)}))}/></label>}
        <div className="procurement-scroll"><table className="apec-cell-table procurement-stages"><thead><tr><th>Etapa</th><th>Insumos</th><th>Estado situacional / Fecha</th></tr></thead><tbody>
        {catalog.map((stage,index)=>{
          const value=process.stages[index]||blankStage();
          const set=(field:keyof StageValue,value:string|ProcurementAttachment[]|Record<string,string>[])=>updateStage(kind,process.id,index,field,value);
          const rowEdit=isEdit&&(!focus||focus.id===process.id&&(focus.stage===undefined||focus.stage===index));
          const fileKey=process.id+"|"+index, detailFields=structuredStageFields(stage.title),details=value.details||[];
          if(!isEdit&&!stageFilled(value))return null;
          return <tr key={stage.title}><td>{stage.title}{!editing&&!historical&&<div><button type="button" className="execution-section-pencil" aria-label={"Editar "+stage.title} onClick={()=>start(kind,{id:process.id,stage:index})}><Pencil size={13}/>Editar</button></div>}</td><td>{rowEdit&&<ul>{stage.inputs.map((input,j)=><li key={j}>{input}</li>)}</ul>}
            {rowEdit?<label className="procurement-evidence">Evidencias / enlaces (uno por línea)<textarea aria-label={stage.title+" evidencias"} rows={2} value={value.evidence} onChange={e=>set("evidence",e.target.value)}/></label>:<>{evidenceLinks(value.evidence).map((url,i)=><div key={url+i}><a href={url} target="_blank" rel="noopener noreferrer">Ver evidencia {i+1}</a></div>)}</>}
            {(value.attachments||[]).map((a,i)=><div className="procurement-file" key={a.path}><button type="button" className="apec-toolbar-link" onClick={()=>setPreview(a)}>{a.name}</button>{rowEdit&&<button type="button" className="execution-link-button" onClick={()=>set("attachments",(value.attachments||[]).filter((_,j)=>j!==i))}>Quitar vínculo</button>}</div>)}
            {rowEdit&&<label className="procurement-evidence">Adjuntar documentos (PDF, DOCX, XLSX, hasta 50 MB)<input type="file" multiple accept=".pdf,.docx,.xlsx" disabled={saving} onChange={e=>{const files=Array.from(e.target.files||[]);e.target.value="";setPending(old=>({...old,[fileKey]:[...(old[fileKey]||[]),...files]}));}}/>{(pending[fileKey]||[]).map((f,i)=><span className="procurement-file" key={i}>{f.name}<button type="button" className="execution-link-button" onClick={()=>setPending(old=>({...old,[fileKey]:(old[fileKey]||[]).filter((_,j)=>j!==i)}))}>Quitar</button></span>)}</label>}
            {!!detailFields.length&&(rowEdit||details.some(hasValue))&&<div className="procurement-details">{details.map((d,i)=>!rowEdit&&!hasValue(d)?null:<div className="procurement-detail" key={i}>{detailFields.filter(f=>rowEdit||hasValue(d[f])).map(f=><label key={f}>{f}{rowEdit?f==="Calificación"?<select value={d[f]||""} onChange={e=>set("details",details.map((x,j)=>i===j?{...x,[f]:e.target.value}:x))}><option value=""/>{["Satisfactorio","Regular","Insatisfactorio"].map(s=><option key={s}>{s}</option>)}</select>:<input type={f.includes("Fecha")?"date":"text"} value={d[f]||""} onChange={e=>set("details",details.map((x,j)=>i===j?{...x,[f]:e.target.value}:x))}/>:<span className="procurement-value">{d[f]||""}</span>}</label>)}</div>)}{rowEdit&&<button type="button" className="btn btn-secondary btn-sm" onClick={()=>set("details",[...details,{}])}><Plus size={13}/>Añadir detalle</button>}</div>}
          </td><td>{rowEdit?<div className="procurement-controls"><select aria-label={stage.title+" estado"} value={value.status} onChange={e=>set("status",e.target.value)}><option value=""/>{stageStatuses.map(s=><option key={s}>{s}</option>)}</select><input aria-label={stage.title+" fecha"} type="date" value={value.date} onChange={e=>set("date",e.target.value)}/><textarea aria-label={stage.title+" observaciones"} placeholder="Observaciones" rows={2} value={value.notes} onChange={e=>set("notes",e.target.value)}/></div>:<div className="procurement-value">{[value.status,value.date,value.notes].filter(hasValue).join("\n")}</div>}</td></tr>;
        })}</tbody></table></div>
      </details>)}
      {isEdit&&!focus&&<button type="button" className="btn btn-secondary btn-sm" onClick={()=>setDraft(old=>old&&({...old,[kind]:[...old[kind],blankProcess(crypto.randomUUID())]}))}><Plus size={14}/>Agregar proceso</button>}
    </section>;
  };
  return <div className="procurement-sheet">
    {!editing&&!historical&&<div className="apec-toolbar tech-sheet-toolbar">
      {onBack&&<><button type="button" className="apec-toolbar-link" onClick={onBack}><ArrowLeft size={13}/><span>Regresar</span></button><span className="apec-toolbar-sep">|</span></>}
      <button type="button" className="apec-toolbar-link" onClick={()=>{const node=document.querySelector(".procurement-sheet");const win=window.open("","_blank","width=1000,height=800");if(!win||!node){setError("Permita las ventanas emergentes para imprimir.");return;}const copy=node.cloneNode(true) as HTMLElement;copy.querySelectorAll("button,.apec-toolbar,.procurement-notice").forEach(el=>el.remove());copy.querySelectorAll("details").forEach(el=>el.open=true);win.document.title="Contrataciones GEF "+projectId;const style=win.document.createElement("style");style.textContent="body{font:11pt Arial;color:#111;margin:20px} h2,h3{color:#005a36} table{border-collapse:collapse;width:100%;margin-bottom:14px} th,td{border:1px solid #999;padding:6px;vertical-align:top;word-break:break-word;white-space:pre-wrap;tab-size:4} .procurement-value{white-space:pre-wrap;tab-size:4} th{background:#e6f2ec} tr{break-inside:avoid} h3{break-after:avoid} @page{size:A4;margin:12mm}";win.document.head.append(style);win.document.body.append(copy);win.focus();win.print();}}><Printer size={13}/><span>Imprimir</span></button>
    </div>}
    <table className="apec-form-table project-value-plain tech-sheet" style={{ marginBottom: "12px" }}>
      <tbody>
        <tr>
          <td className="apec-form-label">Nombre</td>
          <td className="apec-form-val tech-identity-name">{project.name}</td>
        </tr>
      </tbody>
    </table>
    {loading&&<p role="status">Cargando ficha…</p>}
    {notice&&<p role="status" className="procurement-notice">{notice} {!editing&&<button type="button" className="btn btn-secondary btn-sm" onClick={()=>setReload(n=>n+1)}>Actualizar</button>}</p>}
    {error&&<p role="alert" className="execution-section-error">{error} {!editing&&<button className="btn btn-secondary btn-sm" onClick={()=>setReload(n=>n+1)}>Reintentar</button>}</p>}
    {!loading&&(!error||editing||revision>0)&&<fieldset className="procurement-fieldset" disabled={saving}>
    {historical&&<p className="procurement-notice">Versión histórica {historicalRevision} <button type="button" className="btn btn-secondary btn-sm" onClick={()=>setHistorical(null)}>Volver a la versión actual</button></p>}
    <section>{heading("identification")}
      {!historical&&<p>Los datos disponibles se vinculan con la ficha técnica y el seguimiento de ejecución. Los campos restantes se pueden completar en esta sección.</p>}
      {!historical&&identificationWarning&&<p role="alert">No se pudieron consultar las fechas de seguimiento. Recargue la ficha para verificar esos datos.</p>}
      <div className="procurement-scroll"><table className="apec-cell-table procurement-identification"><thead><tr><th>Dato</th><th>Dato</th></tr></thead><tbody>{identityRows.map(row=>{const shown=shownFields("identification",row);return shown.length?<tr key={row[0]}>{shown.map(key=><td key={key} colSpan={shown.length===1?2:1}><strong>{key}:</strong>{field("identification",key)}</td>)}</tr>:null;})}</tbody></table></div>
      <div className="procurement-scroll"><table className="apec-cell-table procurement-scope"><thead><tr><th>Ámbito</th><th>Información</th></tr></thead><tbody>{scopeFields.filter(key=>editing==="identification"||hasRecorded(identityValue("identification",key))).map(key=><tr key={key}><td>{key}</td><td>{field("identification",key)}</td></tr>)}</tbody></table></div>
    </section>
    {processTable("staff")}{processTable("goods")}
    <section>{heading("alerts")}<p>Registre alertas, decisiones, problemas, soluciones, lecciones aprendidas y recomendaciones desde los TDR hasta la calificación del servicio.</p>
      <div className="procurement-scroll"><table className="apec-cell-table"><thead><tr><th>N.º</th><th>Descripción de la alerta, decisión, acción</th><th>Responsable</th><th>Seguimiento de la implementación de la alerta o decisión</th></tr></thead><tbody>{view.alerts.map((a,i)=>editing!=="alerts"&&!hasValue(a)?null:<tr key={i}><td>{i+1}</td>{(["description","responsible","status"] as const).map(k=><td key={k}>{editing==="alerts"?k==="status"?<select aria-label={"Estado alerta "+(i+1)} value={a[k]} onChange={e=>setDraft(old=>old&&({...old,alerts:old.alerts.map((x,j)=>i===j?{...x,[k]:e.target.value}:x)}))}><option value=""/>{alertStatuses.map(s=><option key={s}>{s}</option>)}</select>:<textarea aria-label={(k==="description"?"Descripción":"Responsable")+" alerta "+(i+1)} rows={2} value={a[k]} onChange={e=>setDraft(old=>old&&({...old,alerts:old.alerts.map((x,j)=>i===j?{...x,[k]:e.target.value}:x)}))}/>:<span className="procurement-value">{a[k]}</span>}</td>)}</tr>)}</tbody></table></div>
      {editing==="alerts"&&<button type="button" className="btn btn-secondary btn-sm" onClick={()=>setDraft(old=>old&&({...old,alerts:[...old.alerts,blankAlert()]}))}><Plus size={14}/>Agregar alerta</button>}
    </section>
    <section>{heading("validation")}<div className="procurement-scroll"><table className="apec-cell-table procurement-identification"><thead><tr><th>Dato</th><th>Dato</th></tr></thead><tbody>{validationRows.map(row=>{const shown=shownFields("validation",row);return shown.length?<tr key={row[0]}>{shown.map(key=><td key={key} colSpan={shown.length===1?2:1}><strong>{key}:</strong>{field("validation",key)}</td>)}</tr>:null;})}</tbody></table></div></section>
    {editing&&<div className="procurement-save"><strong>{sections[editing]}</strong>{error&&<p role="alert" className="execution-section-error">{error}</p>}<label>Nombre de quien registra<input value={actor} onChange={e=>setActor(e.target.value)}/></label><label>Cargo<input value={position} onChange={e=>setPosition(e.target.value)}/></label><div><button className="btn btn-secondary btn-sm" type="button" disabled={saving} onClick={cancel}><X size={14}/>Cancelar</button><button className="btn btn-primary btn-sm" type="button" disabled={saving} onClick={()=>void save()}><Save size={14}/>{saving?"Guardando…":"Guardar cambios"}</button></div></div>}
    <section><div className="execution-horizontal-heading"><h3><History size={17}/> Historial de novedades</h3></div><div className="procurement-scroll"><table className="apec-cell-table"><thead><tr><th>Fecha y hora</th><th>Sección</th><th>Responsable / cargo</th><th>Cuenta institucional verificada</th><th>Versión</th></tr></thead><tbody>{versions.map(v=><tr key={v.revision}><td>{new Date(v.created_at).toLocaleString("es-PE",{timeZone:"America/Lima"})}</td><td>{sections[v.section]}</td><td>{v.actor_name} / {v.actor_position}</td><td>{v.actor_account||v.actor_id||""}</td><td><button type="button" className="apec-toolbar-link" disabled={!!editing||saving} onClick={async()=>{const r=await supabase.from("procurement_versions").select("record").eq("project_id",projectId).eq("revision",v.revision).single();if(r.error)setError(r.error.message);else {setHistorical(r.data.record as ProcurementRecord);setHistoricalRevision(v.revision);}}}>Ver {v.revision}</button></td></tr>)}</tbody></table></div></section>
    </fieldset>}
    {preview&&<div className="modal-overlay pdf-viewer-overlay" onClick={()=>setPreview(null)}><div className="modal-content pdf-viewer-dialog" role="dialog" aria-modal="true" aria-label={preview.name} onClick={e=>e.stopPropagation()}><div className="modal-header"><h3>{preview.name}</h3><button className="btn btn-secondary" onClick={()=>setPreview(null)}>Cerrar</button></div><div className="pdf-viewer-body"><PrivatePdf data={"storage3:"+preview.path} name={preview.name} preview/></div></div></div>}
  </div>;
}
