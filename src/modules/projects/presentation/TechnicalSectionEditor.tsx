import {useState,useRef,useEffect,type ReactNode,type FormEvent} from "react";
import {Plus,Trash2,X} from "lucide-react";
import {PROJECT_TYPE_OPTIONS,type Project,type StaffContact,type GovernanceDetails,type FinancialDetails,type OfficialProjectData} from "../domain/Project";
import {contact,officialForEdit,technicalSections,validateTechnicalSection,type TechnicalSection} from "../domain/technicalEditing";
import {technicalIndicators,technicalList,technicalFinanceNote,technicalIndicatorNote,formatProjectStage,formatProjectType} from "../domain/technicalSheetFormatting";
import {useUnsavedChanges,confirmNavigation} from "../../../core/unsavedChanges";
import "./technicalEditing.css";

type Props={project:Project;section:TechnicalSection;onClose:()=>void;onSave:(p:Project,source:Project)=>Promise<void>};
const lines=(v:string)=>v.replace(/\r\n?/g,"\n").split("\n").filter(x=>x.trim());
const unique=(v:string[])=>[...new Set(v)];
export function TechnicalSectionEditor({project,section,onClose,onSave}:Props){
 const source=useRef(project);
 const [draft,setDraft]=useState(()=>structuredClone(project));
 const [focalText,setFocalText]=useState(()=>technicalList(project.focal,project.officialData?.focalAreas).join("\n"));
 const [treatyText,setTreatyText]=useState(()=>technicalList(project.treaty,project.officialData?.treaties).join("\n"));
 const [countriesText,setCountriesText]=useState(()=>project.participatingCountries?.join(", ")??"");
 const [dirty,setDirty]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const heading=useRef<HTMLHeadingElement>(null);
 useUnsavedChanges(dirty&&!busy);
 const change=(fn:(p:Project)=>void)=>{setDraft(prev=>{const next=structuredClone(prev);fn(next);return next;});setDirty(true);setError("");};
 const close=()=>{if(!busy&&confirmNavigation())onClose();};
 useEffect(()=>{heading.current?.focus();},[]);
 const field=(label:string,value:string|undefined,set:(v:string)=>void,wide=false,multiline=false)=><label className={wide?"execution-section-wide":undefined}>{label}{multiline?<textarea className="execution-field" rows={4} value={value??""} onChange={e=>set(e.target.value)}/>:<input className="execution-field" value={value??""} onChange={e=>set(e.target.value)}/>}</label>;
 const numeric=(label:string,value:number|undefined,set:(v:number|undefined)=>void,step="0.01")=><label>{label}<input className="execution-field" type="number" min="0" step={step} value={value??""} onChange={e=>set(e.target.value===""?undefined:e.target.valueAsNumber)}/></label>;
 const date=(label:string,value:string,set:(v:string)=>void)=><label>{label}<input className="execution-field" type="date" value={value} onChange={e=>set(e.target.value)}/></label>;
 const select=(label:string,value:string,options:string[],set:(v:string)=>void)=><label>{label}<select className="execution-field" value={value} onChange={e=>set(e.target.value)}>{unique([value,...options]).map(v=><option key={v} value={v}>{v||"Sin registrar"}</option>)}</select></label>;
 const root=<K extends keyof Project>(k:K,v:Project[K])=>change(p=>{p[k]=v;});
 const gov=draft.governance??{minamDirection:""};
 const governance=<K extends keyof GovernanceDetails>(k:K,v:GovernanceDetails[K])=>change(p=>{p.governance={...p.governance??{minamDirection:""},[k]:v};});
 const official=officialForEdit(draft);
 const officialSet=<K extends keyof OfficialProjectData>(k:K,v:OfficialProjectData[K])=>change(p=>{p.officialData={...officialForEdit(p),[k]:v};});
 const f=draft.finance??{};
 const finance=(k:keyof FinancialDetails,v:FinancialDetails[keyof FinancialDetails])=>change(p=>{
  const next={...p.finance,[k]:v};
  // Clear compatibility fallbacks too when a displayed value changes.
  if(k==="ppgUSD"&&next.national)next.national={...next.national,ppgUSD:v as number|undefined};
  if(k==="cofinancingUSD"&&next.national)next.national={...next.national,cofinancingCountryUSD:v as number|undefined};
  if(k==="cofinancingUSD"&&next.regionalGlobal)next.regionalGlobal={...next.regionalGlobal,cofinancingCountryUSD:v as number|undefined};
  if(k==="feeUSD"){if(next.national)next.national={...next.national,executionFeeUSD:v as number|undefined};if(v===undefined)next.feeBreakdownUSD=undefined;}
  p.finance=next;
 });
 const fields=(...children:ReactNode[])=><div className="execution-section-fields">{children.map((c,i)=><div key={i} className="technical-edit-field">{c}</div>)}</div>;
 const card=(title:string,body:ReactNode,remove?:()=>void)=><section className="execution-section-card"><div className="technical-edit-card-heading"><h4>{title}</h4>{remove&&<button type="button" className="btn btn-secondary btn-sm" onClick={()=>{if(window.confirm("¿Quitar esta fila de la ficha? El cambio se aplicará al guardar."))remove();}}><Trash2 size={14}/> Quitar fila</button>}</div>{body}</section>;
 const add=(label:string,action:()=>void)=><button type="button" className="btn btn-secondary btn-sm" onClick={action}><Plus size={14}/> {label}</button>;
 const contactFields=(v:StaffContact,set:(v:StaffContact)=>void,agency=false)=>fields(
  field(agency?"Agencia":"Nombre",v.name,x=>set({...v,name:x})),
  ...(agency?[field("Persona de contacto",v.contactPerson,x=>set({...v,contactPerson:x}))]:[]),
  field("Cargo",v.role,x=>set({...v,role:x})),field("Correo",v.email,x=>set({...v,email:x})),field("Teléfono",v.phone,x=>set({...v,phone:x}))
 );
 const rows=draft.components??[];
 const component=(i:number,partial:Partial<(typeof rows)[number]>)=>root("components",rows.map((r,n)=>n===i?{...r,...partial}:r));
 const locations=official.locations;
 const setLocations=(next:OfficialProjectData["locations"])=>change(p=>{
  p.officialData={...officialForEdit(p),locations:next};
  p.region=unique(next.map(x=>x.region).filter(Boolean)).join(", ");
  p.province=unique(next.map(x=>x.province).filter(Boolean)).join(", ");
  p.district=unique(next.map(x=>x.district).filter(Boolean)).join(", ");
  p.coords=next.find(x=>x.coords.some(Boolean))?.coords??[0,0];
 });
 const location=(i:number,part:Partial<(typeof locations)[number]>)=>setLocations(locations.map((l,n)=>n!==i?l:{...l,...part}));
 const agencies=gov.implementingAgencyContacts?.length?gov.implementingAgencyContacts:gov.implementingAgencyContact?[gov.implementingAgencyContact]:draft.agency?[{name:draft.agency}]:[];
 const setAgencies=(next:StaffContact[])=>change(p=>{p.governance={...p.governance??{minamDirection:""},implementingAgencyContacts:next,implementingAgencyContact:next[0]};p.agency=unique(next.map(x=>x.name).filter(Boolean)).join("; ");});
 const staff=gov.projectTeam??[];
 const sectionBody=()=>{
  switch(section){
   case "identity":return fields(field("Nombre",draft.name,v=>root("name",v),true),field("Acrónimo",draft.acronym,v=>root("acronym",v)),field("Fondo",draft.fund,v=>root("fund",v)),field("Reposición GEF",draft.gefPhase,v=>root("gefPhase",v)),numeric("Año",draft.year||undefined,v=>root("year",v??0),"1"),select("Tipo",formatProjectType(draft.type,draft.id)||"Proyecto Individual",[...PROJECT_TYPE_OPTIONS],v=>root("type",v)),select("Etapa",formatProjectStage(draft.status),["Diseño","Ejecución","Cierre"],v=>root("status",v as Project["status"])),date("Fecha de aprobación",draft.approvalDate??"",v=>root("approvalDate",v)),date("Fecha de inicio",draft.start,v=>root("start",v)),date("Fecha de término",draft.end,v=>root("end",v)),field("País",draft.country,v=>root("country",v)),field("Resumen general",draft.description,v=>root("description",v),true,true));
   case "name":return fields(field("Nombre del proyecto",draft.name,v=>root("name",v),true,true));
   case "nameEn":return fields(field("Nombre en inglés",draft.nameEn,v=>root("nameEn",v),true,true));
   case "objective":return fields(field("Objetivo del proyecto",draft.objective??draft.description,v=>root("objective",v),true,true));
   case "outcome":return fields(field("Resultado esperado",draft.expectedOutcome,v=>root("expectedOutcome",v),true,true));
   case "focal":return fields(field("Áreas focales (una por línea)",focalText,v=>{setFocalText(v);change(p=>{p.focal=v;if(p.officialData)p.officialData.focalAreas=lines(v);});},true,true));
   case "treaties":return fields(field("Tratados (uno por línea)",treatyText,v=>{setTreatyText(v);change(p=>{p.treaty=v;if(p.officialData)p.officialData.treaties=lines(v);});},true,true));
   case "indicators":return <>{official.indicators.map((r,i)=>technicalIndicators([r]).length?<div key={i}>{card("Indicador",fields(field("Indicador",r.label,v=>officialSet("indicators",official.indicators.map((x,n)=>n===i?{...x,label:v}:x)),true,true),field("Meta",r.target,v=>officialSet("indicators",official.indicators.map((x,n)=>n===i?{...x,target:v}:x)))),()=>officialSet("indicators",official.indicators.filter((_,n)=>n!==i)))}</div>:null)}{add("Agregar indicador",()=>officialSet("indicators",[...official.indicators,{label:"",target:""}]))}{card("Nota",fields(field("Nota",technicalIndicatorNote(official.indicatorNote),v=>officialSet("indicatorNote",v),true,true)))}</>;
   case "components":return <>{rows.map((r,i)=><div key={i}>{card("Componente "+r.number,fields(field("Número",String(r.number),v=>component(i,{number:v})),field("Título",r.title,v=>component(i,{title:v}),true,true),field("Descripción técnica y metas",r.description,v=>component(i,{description:v}),true,true)),()=>root("components",rows.filter((_,n)=>n!==i)))}</div>)}{add("Agregar componente",()=>{let n=1;while(rows.some(r=>String(r.number)===String(n)))n++;root("components",[...rows,{number:n,title:"",description:""}]);})}</>;
   case "finance":return <>{card("Presupuesto por componentes",rows.length?fields(...rows.map((r,i)=>numeric("C"+r.number+" · "+r.title,r.budgetUSD,v=>component(i,{budgetUSD:v})))):<p>Agregue los componentes desde su sección.</p>)}{card("Estructura de financiamiento",fields(
    numeric("Donación GEF (USD)",f.donationUSD,v=>finance("donationUSD",v)),numeric("Contrapartida Perú (USD)",f.cofinancingUSD??f.national?.cofinancingCountryUSD,v=>finance("cofinancingUSD",v)),numeric("Otras contrapartidas (USD)",f.otherCofinancingUSD??0,v=>finance("otherCofinancingUSD",v)),
    numeric("PPG (USD)",f.ppgUSD??f.national?.ppgUSD,v=>finance("ppgUSD",v)),numeric("FEE de la agencia (USD)",f.feeUSD??f.national?.executionFeeUSD,v=>finance("feeUSD",v)),
    numeric("PMC (USD)",official.pmcUSD,v=>officialSet("pmcUSD",v)),numeric("Total de inversión del proyecto (USD)",f.totalProjectUSD,v=>finance("totalProjectUSD",v)),
    numeric("Presupuesto estimado del directorio (USD)",draft.amountUSD,v=>change(p=>{p.amountUSD=v;p.amount=v===undefined?"":"US$ "+v.toLocaleString("en-US",{maximumFractionDigits:2});})),
    field("Nota de financiamiento",technicalFinanceNote(f.sourceNote),v=>finance("sourceNote",v),true,true)
   ))}</>;
   case "scope":return <>{card("Ámbito",fields(select("Ámbito",draft.scope,["Nacional","Regional","Global"],v=>root("scope",v)),field("País",draft.country,v=>root("country",v)),field("Países participantes (separados por coma)",countriesText,v=>{setCountriesText(v);root("participatingCountries",v.split(",").map(x=>x.trim()).filter(Boolean));}),field("Región transfronteriza / cuenca",draft.transboundaryRegion,v=>root("transboundaryRegion",v))))}{locations.map((r,i)=><div key={i}>{card("Ubicación "+(i+1),fields(field("Región / departamento",r.region,v=>location(i,{region:v})),field("Provincia",r.province,v=>location(i,{province:v})),field("Distrito",r.district,v=>location(i,{district:v})),<label>Latitud (opcional)<input className="execution-field" type="number" step="any" min="-90" max="90" value={r.coords[0]||""} onChange={e=>location(i,{coords:[e.target.value===""?0:e.target.valueAsNumber,r.coords[1]]})}/></label>,<label>Longitud (opcional)<input className="execution-field" type="number" step="any" min="-180" max="180" value={r.coords[1]||""} onChange={e=>location(i,{coords:[r.coords[0],e.target.value===""?0:e.target.valueAsNumber]})}/></label>),()=>setLocations(locations.filter((_,n)=>n!==i)))}</div>)}{add("Agregar ubicación",()=>setLocations([...locations,{region:"",province:"",district:"",coords:[0,0]}]))}</>;
   case "agencies":return <>{agencies.map((r,i)=><div key={i}>{card("Agencia "+(i+1),contactFields(r,v=>setAgencies(agencies.map((x,n)=>n===i?v:x)),true),()=>setAgencies(agencies.filter((_,n)=>n!==i)))}</div>)}{add("Agregar agencia",()=>setAgencies([...agencies,{name:""}]))}</>;
   case "executing":return fields(field("Entidad ejecutora",gov.executingEntity,v=>governance("executingEntity",v)));
   case "support":return fields(field("Entidad de apoyo en la ejecución",gov.executionSupportEntity,v=>governance("executionSupportEntity",v)));
   case "governance":return <>{card("Gobernanza institucional",fields(field("Entidad del Sector Ambiente",draft.entity||gov.leadingEntity,v=>change(p=>{p.entity=v;p.governance={...p.governance??{minamDirection:""},leadingEntity:v};})),field("Sector",gov.leadingSector,v=>governance("leadingSector",v)),field("Beneficiarios",gov.beneficiaryRep,v=>governance("beneficiaryRep",v),true,true),field("Entidad ejecutora",gov.executingEntity,v=>governance("executingEntity",v)),field("Representante MINAM",gov.minamRep,v=>governance("minamRep",v)),field("Representante agencia",gov.agencyRep,v=>governance("agencyRep",v)),field("Comité Directivo (Presidencia)",gov.steeringCommittee??"MINAM",v=>governance("steeringCommittee",v))))}{card("Contacto de la entidad ejecutora",contactFields(contact(gov.executingEntityContact),v=>governance("executingEntityContact",v),true))}</>;
   case "direction":return <>{fields(field("Dirección General",gov.minamDirection,v=>governance("minamDirection",v)))}{card("Especialista encargado",contactFields(contact(gov.specialist),v=>governance("specialist",v)))}</>;
   case "director":return <>{card("Director/a nacional",contactFields(contact(gov.nationalDirector),v=>governance("nationalDirector",v)))}{card("Equipo MINAM de apoyo al DNP",<>{staff.map((r,i)=><div key={i}>{card("Integrante "+(i+1),fields(field("Nombres y apellidos",r.name,v=>governance("projectTeam",staff.map((x,n)=>n===i?{...x,name:v}:x))),field("Cargo / función",r.role,v=>governance("projectTeam",staff.map((x,n)=>n===i?{...x,role:v}:x))),field("Correo electrónico",r.email,v=>governance("projectTeam",staff.map((x,n)=>n===i?{...x,email:v}:x)))),()=>governance("projectTeam",staff.filter((_,n)=>n!==i)))}</div>)}{add("Agregar integrante",()=>governance("projectTeam",[...staff,{name:"",role:""}]))}</>)}</>;
   case "staff":return <>{staff.map((r,i)=><div key={i}>{card("Integrante "+(i+1),fields(field("Nombres y apellidos",r.name,v=>governance("projectTeam",staff.map((x,n)=>n===i?{...x,name:v}:x))),field("Cargo / función",r.role,v=>governance("projectTeam",staff.map((x,n)=>n===i?{...x,role:v}:x))),field("Correo electrónico",r.email,v=>governance("projectTeam",staff.map((x,n)=>n===i?{...x,email:v}:x)))),()=>governance("projectTeam",staff.filter((_,n)=>n!==i)))}</div>)}{add("Agregar integrante",()=>governance("projectTeam",[...staff,{name:"",role:""}]))}</>;
  }
 };
 const submit=async(e:FormEvent)=>{e.preventDefault();if(busy||!dirty)return;const problem=validateTechnicalSection(draft,section);if(problem){setError(problem);return;}setBusy(true);try{await onSave(draft,source.current);setDirty(false);onClose();}catch(err){setError(err instanceof Error?err.message:"No se pudo guardar la sección.");}finally{setBusy(false);}};
 return <div className="modal-overlay execution-section-overlay" onClick={close}><form className="modal-content execution-section-dialog technical-editor" role="dialog" aria-modal="true" aria-labelledby="technical-editor-title" onClick={e=>e.stopPropagation()} onKeyDown={e=>{if(e.key==="Escape"){e.preventDefault();close();}}} onSubmit={submit}>
  <header className="execution-section-header"><div><small>Ficha técnica · {project.id}</small><h3 ref={heading} tabIndex={-1} id="technical-editor-title">{technicalSections[section]}</h3></div><button type="button" className="preview-close-btn" aria-label="Cerrar edición de ficha técnica" disabled={busy} onClick={close}><X size={20}/></button></header>
  <div className="execution-section-body">{sectionBody()}{error&&<p className="technical-edit-error" role="alert">{error}</p>}</div>
  <footer className="execution-section-footer"><div className="execution-section-footer-row"><button type="button" className="btn btn-secondary" disabled={busy} onClick={close}>Cancelar</button><button type="submit" className="btn btn-primary" disabled={busy||!dirty}>{busy?"Guardando…":"Guardar cambios"}</button></div></footer>
 </form></div>;
}
