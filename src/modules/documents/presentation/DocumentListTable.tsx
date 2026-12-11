import React, { useState,useEffect } from "react";
import type { Project } from "../../projects/domain/Project";
import type { ProjectDocument } from "../domain/Document";
import { useProjects } from "../../projects/application/ProjectsContext";
import { useAuth } from "../../auth/application/AuthContext";
import {listDocuments,listPublicDocuments,downloadDocument,uploadDocument,documentEvents} from "../infrastructure/DocumentStorage";
import { DocumentPreviewModal } from "./DocumentPreviewModal";

interface DocumentListTableProps {
  project: Project;
}

// 17 Encabezados oficiales extraídos literalmente de las hojas del MINAM (ANEXO 2)
interface OfficialHeading {
  id: string;
  title: string;
  matches: (doc: ProjectDocument) => boolean;
}

const OFFICIAL_HEADINGS: OfficialHeading[] = [
  {id:"ceo-approval",title:"Documento del proyecto aprobado por el Director Ejecutivo FMAM",matches:d=>/ceo[ _-]*endorsement|documento del proyecto aprobado por el director ejecutivo/i.test(d.type+" "+d.name)},
  {id:"first-disbursement",title:"Carta de primer desembolso del proyecto",matches:d=>/primer[ _-]*desembolso/i.test(d.type+" "+d.name)},
  // Hoja 1
  {
    id: "pif",
    title: "NOTA CONCEPTUAL O PROJECT INFORMATION FORM (PIF)",
    matches: (d) => {
      const t = (d.type + " " + d.name).toLowerCase();
      return /(^|[^a-z0-9])pif([^a-z0-9]|$)/i.test(t) || t.includes("nota conceptual") || t.includes("project information form");
    },
  },
  {
    id: "prodoc",
    title: "PRODOC Y ANEXOS OFICIALES",
    matches: (d) => {
      const t = (d.type + " " + d.name).toLowerCase();
      return /(^|[^a-z0-9])prodoc([^a-z0-9]|$)/i.test(t) || t.includes("anexos oficiales");
    },
  },
  {
    id: "pac",
    title: "Plan de adquisición y contrataciones (PAC)",
    matches: (d) => {
      const t = (d.type + " " + d.name).toLowerCase();
      return (
        /(^|[^a-z0-9])pac([^a-z0-9]|$)/i.test(t) ||
        t.includes("adquisición y contrataciones") ||
        t.includes("adquisiciones y contrataciones") ||
        t.includes("plan de adquisiciones")
      );
    },
  },
  {
    id: "poa",
    title: "Plan Operativo",
    matches: (d) => {
      const t = (d.type + " " + d.name).toLowerCase();
      return (
        t.includes("plan operativo") ||
        /(^|[^a-z0-9])poa([^a-z0-9]|$)/i.test(t)
      ) && !/(^|[^a-z0-9])pac([^a-z0-9]|$)/i.test(t);
    },
  },

  // Hoja 2
  {
    id: "carta-intencion",
    title: "CARTA DE INTENCIÓN",
    matches: (d) => {
      const t = (d.type + " " + d.name).toLowerCase();
      return t.includes("intención") || t.includes("intencion");
    },
  },
  {
    id: "carta-cofin",
    title: "CARTA DE COFINANCIAMIENTO PAÍS",
    matches: (d) => {
      const t = (d.type + " " + d.name).toLowerCase();
      return t.includes("cofinanciamiento") || t.includes("cofin");
    },
  },
  {
    id: "carta-ppg",
    title: "CARTA DE DESEMBOLSO DEL PROJECT PREPARATION GRANT (PPG)",
    matches: (d) => {
      const t = (d.type + " " + d.name).toLowerCase();
      return /(^|[^a-z0-9])ppg([^a-z0-9]|$)/i.test(t) || t.includes("desembolso");
    },
  },
  {
    id: "carta-endoso",
    title: "CARTA DE ENDOSO DEL GEF",
    matches: (d) => {
      const t = (d.type + " " + d.name).toLowerCase();
      return t.includes("endoso") || /\bcarta pfo\b/i.test(t);
    },
  },
  {
    id: "convenios",
    title: "Convenios",
    matches: (d) => {
      const t = (d.type + " " + d.name).toLowerCase();
      return t.includes("convenio") || t.includes("acuerdo marco") || t.includes("adenda") || /\bopa\b/i.test(t);
    },
  },
  {
    id: "instrumentos-operativos",
    title: "Instrumentos operativos del Proyecto",
    matches: (d) => {
      const t = (d.type + " " + d.name).toLowerCase();
      return (
        t.includes("manual operativo") ||
        /(^|[^a-z0-9])mop([^a-z0-9]|$)/i.test(t) ||
        t.includes("género") ||
        t.includes("genero") ||
        t.includes("salvaguarda") ||
        t.includes("participación") ||
        t.includes("participacion") ||
        t.includes("acta_sesion") ||
        t.includes("actas de sesiones") ||
        t.includes("comité directivo") ||
        t.includes("instrumentos operativos")
      );
    },
  },
  {
    id: "reporte-financiero",
    title: "Reporte financiero trimestral",
    matches: (d) => {
      const t = (d.type + " " + d.name).toLowerCase();
      return t.includes("financiero trimestral") || t.includes("fin_q") || (t.includes("financiero") && !t.includes("cdr"));
    },
  },
  {
    id: "cdr",
    title: "Reporte combinado de gastos o equivalente",
    matches: (d) => {
      const t = (d.type + " " + d.name).toLowerCase();
      return /(^|[^a-z0-9])cdr([^a-z0-9]|$)/i.test(t) || t.includes("combinado de gastos");
    },
  },
  {
    id: "servicios",
    title: "Documentos vinculados con proceso de contratación de servicios",
    matches: (d) => {
      const t = (d.type + " " + d.name).toLowerCase();
      return t.includes("contratación de servicios") || t.includes("contratos_staff") || t.includes("tdr_contratos") || t.includes("staff_permanente");
    },
  },
  {
    id: "bienes",
    title: "Documentos vinculados con proceso de adquisición de bienes",
    matches: (d) => {
      const t = (d.type + " " + d.name).toLowerCase();
      return (
        t.includes("adquisición de bienes") ||
        t.includes("adquisicion de bienes") ||
        t.includes("puestos_control") ||
        t.includes("licitacion") ||
        t.includes("compra de bienes")
      );
    },
  },
  {
    id: "supervision",
    title: "Documentos vinculados con la supervisión y monitoreo de la implementación del Proyecto",
    matches: (d) => {
      const t = (d.type + " " + d.name).toLowerCase();
      return (
        t.includes("supervisión") ||
        t.includes("supervision") ||
        t.includes("monitoreo") ||
        t.includes("informe_gestion") ||
        t.includes("informe de gestión") || t.includes("projectimplementationreport") ||
        /(^|[^a-z0-9])pir([^a-z0-9]|$)/i.test(t) ||
        /(^|[^a-z0-9])mtr([^a-z0-9]|$)/i.test(t) ||
        t.includes("auditor") ||
        t.includes("evaluación final")
      );
    },
  },
  {
    id: "evidencias",
    title: "Documentos vinculados con las actividades más relevantes de la ejecución del Proyecto y evidencias",
    matches: (d) => {
      const t = (d.type + " " + d.name).toLowerCase();
      return t.includes("taller") || t.includes("misión") || t.includes("mision") || t.includes("campo") || t.includes("evidencia");
    },
  },

  // Hoja 3
  {
    id: "cierre",
    title: "Documentos vinculados con cierre del proyecto",
    matches: (d) => {
      const t = (d.type + " " + d.name).toLowerCase();
      return t.includes("cierre") || t.includes("transferencia") || t.includes("entrega de cargo");
    },
  },
];

export const DocumentListTable: React.FC<DocumentListTableProps> = ({project})=>{
 const {openUploadModal,showToast}=useProjects();const {currentUser}=useAuth();
 const [docs,setDocs]=useState<ProjectDocument[]>([]);const [error,setError]=useState("");const [loading,setLoading]=useState(false);const [search,setSearch]=useState("");const [all,setAll]=useState(false);const [history,setHistory]=useState(false);const [preview,setPreview]=useState<ProjectDocument|null>(null);const [busy,setBusy]=useState(false);
 useEffect(()=>{let active=true;const load=()=>{setLoading(true);setError("");void (currentUser?listDocuments(project.id):listPublicDocuments(project.id)).then(rows=>{if(active)setDocs(rows);}).catch(e=>{if(active)setError(e.message);}).finally(()=>{if(active)setLoading(false);});};setDocs([]);setPreview(null);load();documentEvents.addEventListener("changed",load);return()=>{active=false;documentEvents.removeEventListener("changed",load);};},[project.id,currentUser?.id]);
 const canEdit=!!currentUser&&currentUser.role!=="viewer";

 const replaced=new Set(docs.map(d=>d.replacesId).filter(Boolean));
 const filtered=docs.filter(d=>(history||!replaced.has(d.id))&&(d.name+" "+d.type).toLowerCase().includes(search.toLowerCase())&&!d.type.startsWith("Nivel 2 |"));
 const assigned=new Set<string>();const groups=OFFICIAL_HEADINGS.map(h=>{const rows=filtered.filter(d=>!assigned.has(d.id)&&h.matches(d));rows.forEach(d=>assigned.add(d.id));return {...h,rows};});groups.push({id:"other",title:"Otros documentos",matches:()=>true,rows:filtered.filter(d=>!assigned.has(d.id))});
 return <div><div className="apec-doc-toolbar"><input aria-label="Buscar documento" placeholder="Buscar documento" value={search} onChange={e=>setSearch(e.target.value)}/><label><input type="checkbox" checked={all} onChange={e=>setAll(e.target.checked)}/> Ver requisitos ANEXO 2</label>{currentUser&&<label><input type="checkbox" checked={history} onChange={e=>setHistory(e.target.checked)}/> Ver versiones anteriores</label>}{canEdit&&<button className="btn btn-primary btn-sm" onClick={()=>openUploadModal(project.id)}>Subir documento</button>}</div>
 {error&&<p role="alert">{error}</p>}{loading&&<p role="status">Cargando documentos…</p>}
 <div style={{overflowX:"auto"}}><table className="apec-doc-table"><thead><tr><th>Documento</th><th>Fecha de carga</th><th>Tamaño</th><th>Acciones</th></tr></thead><tbody>
 {groups.filter(g=>g.rows.length||(all&&g.id!=="other")).map(g=><React.Fragment key={g.id}><tr className="apec-doc-section-row"><td colSpan={4}>{g.title}</td></tr>{g.rows.length?g.rows.map(d=><tr key={d.id}><td>{d.objectPath?<button className="project-name-btn" onClick={()=>setPreview(d)}>{d.name}</button>:<span>{d.name}</span>}{replaced.has(d.id)&&" (versión anterior)"}</td><td>{new Date(d.uploadDate).toLocaleString("es-PE")}</td><td>{d.size}</td><td>{d.objectPath?<button className="btn btn-secondary btn-sm" onClick={()=>void downloadDocument(d).catch(e=>showToast(e.message,false))}>Descargar</button>:<span style={{fontSize:"12px"}}>Original disponible con sesión institucional</span>}{canEdit&&!replaced.has(d.id)&&<label className="btn btn-secondary btn-sm">Reemplazar<input type="file" accept=".pdf,.docx,.xlsx" style={{display:"none"}} disabled={busy} onChange={async e=>{const file=e.target.files?.[0];if(!file||busy)return;setBusy(true);try{await uploadDocument(project.id,d.type,file,d.id);documentEvents.dispatchEvent(new Event("changed"));showToast("Nueva versión registrada.");}catch(e){showToast(e instanceof Error?e.message:"Error de carga.",false);}finally{setBusy(false);}}}/></label>}</td></tr>):<tr><td colSpan={4}>— Sin documentos registrados</td></tr>}</React.Fragment>)}
 {!filtered.length&&!all&&<tr><td colSpan={4}>No se registran documentos de respaldo.</td></tr>}</tbody></table></div>
 {preview&&<DocumentPreviewModal doc={preview} project={project} isOpen onClose={()=>setPreview(null)}/>}</div>;
};
