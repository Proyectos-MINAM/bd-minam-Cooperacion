import React, { useState, useEffect } from "react";
import { ArrowLeft, Printer, Plus, CheckCircle2, Save, Pencil } from "lucide-react";
import type { Project } from "../../projects/domain/Project";
import { useProjects } from "../../projects/application/ProjectsContext";
import { useAuth } from "../../auth/application/AuthContext";
import {
  loadExecutionRecord,
  saveExecutionRecord,
} from "../application/mockExecutionData";
import type {
  ProjectExecutionRecord,
  ExecutionChangeControl,
  ExecutionUgpStaff,
  ExecutionGoodsServiceContract,
  ExecutionAlert,
} from "../domain/ExecutionRecord";
import { printExecutionTrackingSheet, executionReportSections, type ExecutionReportSection } from "./ExecutionPrintSheet";
import { ExecutionAddendumForm } from "./ExecutionAddendumForm";
import { ExecutionContextEditor, type ContextField } from "./ExecutionContextEditor";
import { createPirPeriods } from "../application/pirPeriods";
import type { ContractAddendum } from "../domain/ExecutionRecord";

interface ExecutionTrackingSheetProps {
  project: Project;
}

type ChangeStatus = ExecutionChangeControl["currentStatus"];
const nextStatuses: Record<ChangeStatus, ChangeStatus[]> = {
  Solicitado: ["En evaluación"],
  "En evaluación": ["Aprobado", "Rechazado"],
  Aprobado: ["En implementación"],
  Rechazado: [],
  "En implementación": ["Implementado"],
  Implementado: [],
};

export const ExecutionTrackingSheet: React.FC<ExecutionTrackingSheetProps> = ({
  project,
}) => {
  const { selectProject, showToast } = useProjects();
  const { currentUser } = useAuth();

  const [record, setRecord] = useState<ProjectExecutionRecord>(() =>
    loadExecutionRecord(project)
  );
  const [editing, setEditing] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [showBaseForm, setShowBaseForm] = useState(false);
  const [contextEditor, setContextEditor] = useState<{ title: string; section: string; fields: ContextField[]; apply: (values: Record<string,string>) => void } | null>(null);
  const [discardAction, setDiscardAction] = useState<"read" | "back" | null>(null);
  const [fileEditor, setFileEditor] = useState<{label:string;key:string;url?:string;attachment?:{name:string;data:string};baseIndex?:number} | null>(null);
  const [showSessionForm, setShowSessionForm] = useState(false);
  const [showAgreementAddendumForm, setShowAgreementAddendumForm] = useState(false);
  const [showRiskHistoryForm, setShowRiskHistoryForm] = useState(false);
  const [showQuarterlyForm, setShowQuarterlyForm] = useState(false);
  const [reportSections, setReportSections] = useState<ExecutionReportSection[]>([...executionReportSections]);
  const [showPrintDialog, setShowPrintDialog] = useState(false);
  const [documentPreview, setDocumentPreview] = useState<{ label: string; name: string; data?: string; code?: string } | null>(null);

  // Recargar si cambia el proyecto seleccionado
  useEffect(() => {
    setRecord(loadExecutionRecord(project));
    setEditing(false);
    setDirty(false);
    setShowBaseForm(false);
    setContextEditor(null);
    setFileEditor(null);
    setDiscardAction(null);
  }, [project]);

  // Estados locales para formularios independientes (append-only)
  const [showNewChangeForm, setShowNewChangeForm] = useState(false);
  const [newChangeDesc, setNewChangeDesc] = useState("");
  const [newChangeImpact, setNewChangeImpact] = useState("");
  const [newChangeReqName, setNewChangeReqName] = useState("");
  const [newChangeReqRole, setNewChangeReqRole] = useState("");
  const [newChangeReqDoc, setNewChangeReqDoc] = useState("");
  const [newChangeStatus, setNewChangeStatus] =
    useState<ExecutionChangeControl["currentStatus"]>("Solicitado");

  const [showNewUgpForm, setShowNewUgpForm] = useState(false);
  const [newUgpPosition, setNewUgpPosition] = useState("");
  const [newUgpPerson, setNewUgpPerson] = useState("");
  const [newUgpContract, setNewUgpContract] = useState("");
  const [newUgpStart, setNewUgpStart] = useState("");
  const [newUgpEnd, setNewUgpEnd] = useState("");

  const [showNewServiceForm, setShowNewServiceForm] = useState(false);
  const [newServiceType, setNewServiceType] =
    useState<ExecutionGoodsServiceContract["serviceType"]>("Consultoría");
  const [newServiceName, setNewServiceName] = useState("");
  const [newServiceSupplier, setNewServiceSupplier] = useState("");
  const [newServiceContractDoc, setNewServiceContractDoc] = useState("");
  const [newServiceModality, setNewServiceModality] =
    useState<ExecutionGoodsServiceContract["modality"]>("Híbrido");

  const [showNewAlertForm, setShowNewAlertForm] = useState(false);
  const [newAlertDesc, setNewAlertDesc] = useState("");
  const [newAlertAction, setNewAlertAction] = useState("");
  const [newAlertResp, setNewAlertResp] = useState("");
  const [newAlertDeadline, setNewAlertDeadline] = useState("");

  const nowTimestamp = () => {
    const d = new Date();
    return new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Lima", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).format(d);
  };

  const todayISO = () => nowTimestamp().slice(0, 10);

  const persistUpdate = (
    updater: (prev: ProjectExecutionRecord) => ProjectExecutionRecord,
    section: string,
    actionDescription: string
  ) => {
    if (!editing || !currentUser) return;
    const timestamp = nowTimestamp();
    setRecord((prev) => {
      const updated = updater(prev);
      const withAudit: ProjectExecutionRecord = {
        ...updated,
        validation: {
          ...updated.validation,
          auditTrail: [
            ...updated.validation.auditTrail,
            {
              timestamp,
              user: currentUser?.name || "Equipo OGCAI",
              role: currentUser.department || currentUser.role,
              section,
              action: actionDescription,
            },
          ],
        },
      };
      return withAudit;
    });
    setDirty(true);
  };

  const saveChanges = () => {
    if (!editing || !currentUser) return;
    const updated = { ...record, validation: { ...record.validation, auditTrail: [...record.validation.auditTrail, { timestamp: nowTimestamp(), user: currentUser.name, role: currentUser.department || currentUser.role, section: "Ficha de seguimiento", action: "Se guardaron los cambios de la ficha." }] } };
    try {
      saveExecutionRecord(updated);
      setRecord(updated);
      setDirty(false);
      showToast("Cambios guardados con éxito", true);
    } catch {
      showToast("No se pudo guardar la información. Intente nuevamente.", false);
    }
  };

  const updatePirDuration = (durationYears: number) => {
    if (!Number.isInteger(durationYears) || durationYears < 1 || durationYears > 30) return;
    const startYear = Number((project.start || "").slice(0, 4)) || 2024;
    persistUpdate(prev => {
      const previous = prev.monitoring.pir.pirDocuments;
      const allExisting = [...previous, ...(prev.monitoring.pir.archivedPirDocuments || [])];
      const pirDocuments = createPirPeriods(startYear, durationYears).map((period,index) => {
        const isFinal = index === durationYears - 1;
        const existing = allExisting.find(p=>p.label===period.label) ||
          (isFinal ? allExisting.find(p=>p.label.startsWith("Informe final")) : allExisting.find(p=>p.label.startsWith(`PIR ${index + 1} `)));
        return { ...period, date:existing?.date||period.date, summary:existing?.summary||period.summary };
      });
      const visibleLabels = new Set(pirDocuments.map(p=>p.label));
      const archivedPirDocuments = allExisting.filter((p,index)=>!visibleLabels.has(p.label) && allExisting.findIndex(other=>other.label===p.label)===index);
      return { ...prev, monitoring: { ...prev.monitoring, pir: { ...prev.monitoring.pir, durationYears, pirPeriod: pirDocuments[0]?.label || "", pirDocuments, archivedPirDocuments } } };
    }, "IX. Monitoreo", `Se configuró el horizonte de ${durationYears} años (${Math.max(0, durationYears - 1)} PIR y un informe final).`);
  };

  const editAction = (title: string, section: string, fields: ContextField[], apply: (values: Record<string,string>) => void) => editing ? <button type="button" className="execution-context-action" aria-label={`Editar ${title}`} title={`Editar ${title}`} onClick={()=>setContextEditor({title,section,fields,apply})}><Pencil size={13}/><span>Editar</span></button> : null;
  const editableValue = (value: string, section: string, field: string, apply: (next: string) => void, kind: "date" | "text" | "multiline" = "text") => <>
    {value || "—"}{editAction(field,section,[{key:"value",label:field,value,kind}],v=>{
      if(v.value===value)return;
      apply(v.value);
      persistUpdate(prev=>prev,section,`Se actualizó ${field}.`);
    })}
  </>;
  const editRecord = <T extends object,>(title: string, section: string, item: T, specs: {key: keyof T; label: string; kind?: ContextField["kind"]; options?: string[]}[], apply: (values: Partial<T>) => void) => editAction(title,section,specs.map(s=>({key:String(s.key),label:s.label,kind:s.kind,options:s.options,value:String(item[s.key]??"")})), values=>apply(values as Partial<T>));
  const leaveEditing = () => {
    setRecord(loadExecutionRecord(project)); setDirty(false); setEditing(false);
    setShowNewChangeForm(false);setShowNewUgpForm(false);setShowNewServiceForm(false);setShowNewAlertForm(false);setShowBaseForm(false);
    setShowSessionForm(false);setShowAgreementAddendumForm(false);setShowRiskHistoryForm(false);setShowQuarterlyForm(false);setContextEditor(null);
  };


  const documentLink = (label: string, key: string, explicitUrl?: string) => {
    const matchingDoc = project.docs.find(doc => typeof doc !== "string" && (doc.name === label || doc.codeSGD === label || doc.type.toLowerCase() === label.toLowerCase()));
    const candidate = record.documentLinks?.[key] || explicitUrl || (typeof matchingDoc === "object" ? matchingDoc.downloadUrl : undefined);
    const url = candidate && /^https?:\/\//i.test(candidate) ? candidate : undefined;
    const baseIndex = key.startsWith("II. Documentos base|") ? Number(key.split("|")[1]) : undefined;
    const attachment = (baseIndex !== undefined ? record.baseDocuments[baseIndex]?.attachment : undefined) || record.documentAttachments?.[key];
    return <span className="execution-document-link">
      {attachment ? <a href="#" onClick={e => { e.preventDefault(); setDocumentPreview({label, ...attachment}); }}>{label} · {attachment.name}</a> : url ? <a href={url} target="_blank" rel="noopener noreferrer">{label}</a> : typeof matchingDoc === "object" ? <a href="#" onClick={e => { e.preventDefault(); setDocumentPreview({ label, name: matchingDoc.name, code: matchingDoc.codeSGD }); }}>{label}</a> : <span>{label} <small>(sin archivo)</small></span>}
      {editing && <button type="button" className="execution-context-action" aria-label={`Gestionar archivo: ${label}`} onClick={()=>setFileEditor({label,key,url,attachment,baseIndex})}>Gestionar archivo</button>}
    </span>;
  };

  const addContractAddendum = (kind: "ugpStaff" | "goodsAndServices", id: string, addendum: ContractAddendum) => {
    const section = kind === "ugpStaff" ? "VI. Personal UGP" : "VII. Bienes y servicios";
    persistUpdate(prev => kind === "ugpStaff" ? { ...prev, ugpStaff: prev.ugpStaff.map(c => c.id === id ? { ...c, addendums: [...(c.addendums || []), addendum] } : c) } : { ...prev, goodsAndServices: prev.goodsAndServices.map(c => c.id === id ? { ...c, addendums: [...(c.addendums || []), addendum] } : c) }, section, `Se registró la adenda N° ${addendum.number} (${addendum.documentCode}) del contrato ${id}.`);
  };

  const printReport = (sections: ExecutionReportSection[]) => {
    if (!sections.length) return;
    if (dirty) { showToast("Guarde los cambios antes de generar el reporte.", false); return; }
    if (!printExecutionTrackingSheet(project, record, sections)) { showToast("Permita las ventanas emergentes para generar el reporte.", false); return; }
    setShowPrintDialog(false);
  };

  // Manejadores de agregado cronológico (no eliminan historial previo)
  const handleAddChangeControl = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChangeDesc.trim() || newChangeStatus !== "Solicitado") return;
    const nextNum = record.changeControls.length + 1;
    const newEntry: ExecutionChangeControl = {
      id: `cc-${Date.now()}`,
      number: nextNum,
      descriptionAndJustification: newChangeDesc.trim(),
      impact: newChangeImpact.trim() || "Por evaluar en Comité Directivo",
      requesterName: newChangeReqName.trim() || currentUser?.name || "Coordinador UGP",
      requesterRole: newChangeReqRole.trim() || "Unidad de Gestión del Proyecto",
      requestDate: todayISO(),
      requestDoc: newChangeReqDoc.trim() || `SOL-CC-${nextNum}`,
      approverName: "Pendiente de aprobación",
      approverRole: "Director Nacional del Proyecto (DNP)",
      approvalDate: "Pendiente",
      approvalDoc: "Pendiente",
      currentStatus: newChangeStatus,
      statusDate: todayISO(),
      verifiedBy: "Pendiente",
      verifierRole: "OGCAI — MINAM",
      verificationDoc: "Pendiente",
    };

    persistUpdate(
      (prev) => ({
        ...prev,
        changeControls: [...prev.changeControls, newEntry],
      }),
      "V. Control integrado de cambios",
      `Se registró el Control de cambio N° ${nextNum} (${newChangeStatus}).`
    );

    setNewChangeDesc("");
    setNewChangeImpact("");
    setNewChangeReqName("");
    setNewChangeReqRole("");
    setNewChangeReqDoc("");
    setShowNewChangeForm(false);
  };

  const updateChangeStatus = (cc: ExecutionChangeControl, status: ChangeStatus) => {
    if (!nextStatuses[cc.currentStatus].includes(status)) return;
    if (status === "Implementado" && [cc.verifiedBy, cc.verifierRole, cc.verificationDoc].some(v => !v.trim() || /^(pendiente|n\/a|—)$/i.test(v.trim()))) {
      showToast("Complete los tres datos de verificación antes de marcar como Implementado.", false);
      return;
    }
    persistUpdate(prev => ({ ...prev, changeControls: prev.changeControls.map(c => c.id === cc.id ? { ...c, currentStatus: status, statusDate: todayISO() } : c) }), "V. Control integrado de cambios", `Control de cambio N° ${cc.number}: ${cc.currentStatus} → ${status}.`);
  };

  const updateVerification = (cc: ExecutionChangeControl, field: "verifiedBy" | "verifierRole" | "verificationDoc", value: string) => {
    persistUpdate(prev => ({ ...prev, changeControls: prev.changeControls.map(c => c.id === cc.id ? { ...c, [field]: value } : c) }), "V. Control integrado de cambios", `Control de cambio N° ${cc.number}: se actualizó ${field === "verifiedBy" ? "Verificado por" : field === "verifierRole" ? "Cargo" : "Documento de verificación"}.`);
  };

  const handleAddUgpStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUgpPosition.trim()) return;
    const newStaff: ExecutionUgpStaff = {
      id: `ugp-${Date.now()}`,
      positionTitle: newUgpPosition.trim(),
      tdrDnpDate: todayISO(),
      tdrDnpComments: "TDR registrados en expediente",
      tdrPfoValidationDate: "Pendiente",
      tdrPfoComments: "En validación PFO GEF",
      evalCommitteeDate: "Pendiente",
      evalCommitteeComments: "Por conformar",
      basesApprovedDate: "Pendiente",
      basesApprovedComments: "—",
      callPublishedDate: "Pendiente",
      callPublishedComments: "—",
      evalReportDate: "Pendiente",
      evalReportComments: "—",
      resultsPublishedDate: "Pendiente",
      resultsPublishedComments: "—",
      contractingEntity: project.agency || "Agencia Implementadora",
      contractNumberAndDate: newUgpContract.trim() || "Por suscribir",
      contractedPerson: newUgpPerson.trim() || "Por adjudicar",
      contractStartDate: newUgpStart || "Pendiente",
      contractEndDate: newUgpEnd || "Pendiente",
      comments: "Registro incorporado cronológicamente en ficha interna",
    };

    persistUpdate(
      (prev) => ({
        ...prev,
        ugpStaff: [...prev.ugpStaff, newStaff],
      }),
      "VI. Contratación del personal UGP",
      `Se registró nueva contratación UGP: ${newStaff.positionTitle}.`
    );

    setNewUgpPosition("");
    setNewUgpPerson("");
    setNewUgpContract("");
    setNewUgpStart("");
    setNewUgpEnd("");
    setShowNewUgpForm(false);
  };

  const handleAddGoodsService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newServiceName.trim()) return;
    const newItem: ExecutionGoodsServiceContract = {
      id: `gs-${Date.now()}`,
      serviceType: newServiceType,
      serviceName: newServiceName.trim(),
      tdrDnpDate: todayISO(),
      tdrViceministry: "VMDERN",
      tdrViceministryDate: "Pendiente",
      tdrOgcaiDate: todayISO(),
      supervisionUnit:
        project.governance?.minamDirection || "Dirección Técnica Encargada",
      supervisorName: "Especialista Sectorial Designado",
      supervisorRole: "Supervisor de Contrato",
      evalCommitteeDate: "N/A",
      basesApprovedDate: todayISO(),
      callPublishedDate: "Pendiente",
      evalReportDate: "Pendiente",
      resultsPublishedDate: "Pendiente",
      contractingEntity: project.agency || "Agencia Implementadora",
      contractDoc: newServiceContractDoc.trim() || "Por emitir",
      contractedSupplier: newServiceSupplier.trim() || "Por seleccionar",
      contractStartDate: todayISO(),
      contractEndDate: "Por definir",
      serviceLocation: project.region || "Nacional",
      modality: newServiceModality,
      deliverables: [],
      receiptType: "Factura",
      sunatValidation: "Pendiente de validación SUNAT",
      custodyUnit: "Dirección Encargada / Archivo OGCAI",
      comments: "Proceso registrado en ficha de seguimiento",
    };

    persistUpdate(
      (prev) => ({
        ...prev,
        goodsAndServices: [...prev.goodsAndServices, newItem],
      }),
      "VII. Contratación de bienes y servicios",
      `Se registró nuevo servicio/bien (${newServiceType}): ${newItem.serviceName}.`
    );

    setNewServiceName("");
    setNewServiceSupplier("");
    setNewServiceContractDoc("");
    setShowNewServiceForm(false);
  };

  const handleAddAlert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAlertDesc.trim()) return;
    const nextNum = record.alerts.length + 1;
    const alert: ExecutionAlert = {
      id: `al-${Date.now()}`,
      number: nextNum,
      alertDescription: newAlertDesc.trim(),
      requiredAction: newAlertAction.trim() || "Por definir",
      responsible: newAlertResp.trim() || "Especialista OGCAI",
      deadline: newAlertDeadline || todayISO(),
      status: "Pendiente",
    };

    persistUpdate(
      (prev) => ({
        ...prev,
        alerts: [...prev.alerts, alert],
      }),
      "Alertas o asuntos pendientes",
      `Se agregó la alerta N° ${nextNum}.`
    );

    setNewAlertDesc("");
    setNewAlertAction("");
    setNewAlertResp("");
    setNewAlertDeadline("");
    setShowNewAlertForm(false);
  };

  const handleCyclePfoParticipation = () => {
    const order: Array<"Voz y voto" | "Solo voz" | "N/A"> = [
      "Voz y voto",
      "Solo voz",
      "N/A",
    ];
    const idx = order.indexOf(record.governance.pfoParticipation);
    const next = order[(idx + 1) % order.length];
    persistUpdate(
      (prev) => ({
        ...prev,
        governance: { ...prev.governance, pfoParticipation: next },
      }),
      "III. Gobernanza y organización",
      `Participación del Punto Focal Operativo actualizada a "${next}".`
    );
  };

  return (
    <div>
      {/* Barra de Herramientas idéntica a Ficha Técnica */}
      <div className="apec-toolbar">
        <span>{editing ? (dirty ? "Modo edición · Cambios sin guardar" : "Modo edición") : "Modo lectura"}</span>
        {currentUser && <button type="button" className="apec-toolbar-link" onClick={() => {
          if (editing && dirty) { setDiscardAction("read"); return; }
          if (editing) leaveEditing(); else setEditing(true);
        }}><Pencil size={13}/>{editing ? "Modo lectura" : "Habilitar edición"}</button>}
        {editing && <button type="button" className="apec-toolbar-link" disabled={!dirty} onClick={saveChanges}><Save size={13}/>Guardar cambios</button>}
        <span className="apec-toolbar-sep">|</span>
        <button
          type="button"
          className="apec-toolbar-link"
          onClick={() => { setReportSections([...executionReportSections]); setShowPrintDialog(true); }}
        >
          <Printer size={13} />
          <span>Imprimir ficha</span>
        </button>
        <span className="apec-toolbar-sep">|</span>
        <button
          type="button"
          className="apec-toolbar-link"
          onClick={() => { if (dirty) setDiscardAction("back"); else selectProject(null); }}
        >
          <ArrowLeft size={13} />
          <span>Volver</span>
        </button>
      </div>

      {contextEditor && <ExecutionContextEditor {...contextEditor} onClose={()=>setContextEditor(null)} onAccept={values=>{contextEditor.apply(values);setContextEditor(null);}}/>}
      {discardAction && <div className="modal-overlay"><div className="modal-content execution-context-dialog" role="alertdialog" aria-modal="true" aria-label="Cambios sin guardar"><div className="modal-header"><h3>Cambios sin guardar</h3></div><div className="execution-context-body"><p>Si sale ahora, perderá las modificaciones realizadas desde el último guardado.</p><div className="execution-context-footer"><button type="button" className="btn btn-secondary" onClick={()=>setDiscardAction(null)}>Continuar editando</button><button type="button" className="btn btn-primary" onClick={()=>{const action=discardAction;setDiscardAction(null);leaveEditing();if(action==="back")selectProject(null);}}>Descartar cambios</button></div></div></div></div>}
      {editing && <div className="execution-save-bar"><span><strong>Modo edición</strong><small>{dirty?"Tiene cambios pendientes de guardar":"No hay cambios pendientes"}</small></span><button type="button" className="btn btn-secondary btn-sm" onClick={()=>dirty?setDiscardAction("read"):leaveEditing()}>Salir de edición</button><button type="button" className="btn btn-primary btn-sm" disabled={!dirty} onClick={saveChanges}><Save size={15}/>Guardar cambios</button></div>}

      {showPrintDialog && <div className="modal-overlay" onClick={() => setShowPrintDialog(false)}>
        <div className="modal-content execution-print-dialog" role="dialog" aria-modal="true" aria-labelledby="execution-print-title" onClick={e => e.stopPropagation()} onKeyDown={e => { if (e.key === "Escape") setShowPrintDialog(false); }}>
          <div className="modal-header"><h3 id="execution-print-title">Imprimir ficha de seguimiento</h3></div>
          <form className="execution-print-form" onSubmit={e => { e.preventDefault(); printReport(reportSections); }}>
            <p className="execution-print-instruction">Seleccione una o varias secciones para imprimirlas juntas.</p>
            <div className="execution-print-selection">
              <label><input type="checkbox" autoFocus checked={reportSections.length === executionReportSections.length} ref={el => { if (el) el.indeterminate = reportSections.length > 0 && reportSections.length < executionReportSections.length; }} onChange={e => setReportSections(e.target.checked ? [...executionReportSections] : [])}/>Ficha completa</label>
              <button type="button" className="execution-link-button" onClick={() => setReportSections([])}>Limpiar selección</button>
            </div>
            <fieldset className="execution-print-options" aria-label="Secciones del reporte">
              {executionReportSections.map((section,i) => <label key={section}><input type="checkbox" value={section} checked={reportSections.includes(section)} onChange={e => { const checked = e.target.checked; setReportSections(prev => checked ? [...prev, section] : prev.filter(s => s !== section)); }}/>{section === "Alertas" ? "Alertas o asuntos pendientes" : `${section}. ${['Elementos para el seguimiento','Documentos base','Gobernanza y organización','Instrumentos de planificación y gestión','Control integrado de cambios','Contratación del personal UGP','Contratación de bienes y servicios','Taller de inicio','Monitoreo, reportes y evaluaciones','Comunicaciones e identidad visual','Gestión de riesgos','Gestión del conocimiento','Cierre del proyecto','','Registro y validación de la ficha'][i]}`}</label>)}
            </fieldset>
            <div className="execution-print-count" aria-live="polite">{reportSections.length} de {executionReportSections.length} secciones seleccionadas</div>
            <div className="execution-print-actions"><button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowPrintDialog(false)}>Cancelar</button><button type="submit" className="btn btn-primary btn-sm" disabled={!reportSections.length}><Printer size={14}/>Imprimir</button></div>
          </form>
        </div>
      </div>}

      {/* Encabezado Interno de la Ficha de Ejecución (PERÚ | MINAM | OGCAI) */}
      <div
        style={{
          border: "1px solid #9bc2b1",
          borderBottom: "none",
          background: "#f2f8f5",
          padding: "10px 14px",
        }}
      >
        <div
          style={{
            fontSize: "11px",
            fontWeight: 700,
            color: "var(--primary)",
            letterSpacing: "0.4px",
            textTransform: "uppercase",
          }}
        >
          Ministerio del Ambiente · Oficina General de Cooperación y Asuntos Internacionales
        </div>
        <div
          style={{
            fontSize: "13.5px",
            fontWeight: 800,
            color: "var(--ink-primary)",
            marginTop: "2px",
          }}
        >
          REGISTRO Y SEGUIMIENTO DE LA EJECUCIÓN DE PROYECTOS GEF
        </div>
        <div
          style={{
            fontSize: "12px",
            color: "var(--ink-secondary)",
            marginTop: "2px",
          }}
        >
          <strong>Objetivo:</strong> organizar la información operativa, documental para su
          seguimiento, monitoreo y supervisión del proyecto.
        </div>
      </div>

      {/* FICHA ÚNICA CONTINUA: SECCIONES I AL XIV + ALERTAS + TRAZABILIDAD */}
      <fieldset disabled={!editing} className="execution-edit-scope">
      <table className="apec-form-table">
        <tbody>
          {/* I. ELEMENTOS PARA EL SEGUIMIENTO */}
          <tr>
            <td className="apec-form-label">I. Elementos para el seguimiento</td>
            <td className="apec-form-val">
              <table className="apec-cell-table">
                <thead>
                  <tr>
                    <th style={{ width: "36%" }}>Componente / Core Indicators FMAM</th>
                    <th style={{ width: "32%" }}>Indicadores y metas</th>
                    <th style={{ width: "32%" }}>Resultados</th>
                  </tr>
                </thead>
                <tbody>
                  {record.coreIndicators.map((item, idx) => (
                    <tr key={item.code}>
                      <td>
                        <strong style={{ color: "var(--primary)" }}>{item.code}.</strong>{" "}
                        {item.componentOrIndicator}
                        {editRecord(`indicador ${item.code}`,"I. Indicadores",item,[{key:"componentOrIndicator",label:"Componente o indicador",kind:"multiline"},{key:"targets",label:"Indicadores y metas",kind:"multiline"},{key:"results",label:"Resultados alcanzados",kind:"multiline"}],v=>persistUpdate(prev=>({...prev,coreIndicators:prev.coreIndicators.map((x,i)=>i===idx?{...x,...v}:x)}),"I. Indicadores",`Se actualizó el indicador ${item.code}.`))}
                      </td>
                      <td>{item.targets}{documentLink(`Evidencia ${item.code}`,`I. Indicadores|${item.code}|evidencia`)}</td>
                      <td>{item.results}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </td>
          </tr>

          {/* II. DOCUMENTOS BASE */}
          <tr>
            <td className="apec-form-label">II. Documentos base</td>
            <td className="apec-form-val">
              <table className="apec-cell-table">
                <thead>
                  <tr>
                    <th style={{ width: "48%" }}>Documento</th>
                    <th style={{ width: "115px" }}>Fecha</th>
                    <th>Comentarios</th>
                  </tr>
                </thead>
                <tbody>
                  {record.baseDocuments.map((doc, idx) => (
                    <tr key={idx}>
                      <td>{documentLink(doc.document, `II. Documentos base|${idx}`, doc.documentUrl)}</td>
                      <td
                        style={{
                          fontFamily: "var(--font-mono)",
                          fontSize: "11.5px",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {doc.date}
                      </td>
                      <td>{doc.comments}{editRecord("documento base","II. Documentos base",doc,[{key:"document",label:"Nombre del documento"},{key:"date",label:"Fecha",kind:"date"},{key:"comments",label:"Comentarios",kind:"multiline"}],v=>persistUpdate(prev=>({...prev,baseDocuments:prev.baseDocuments.map((x,i)=>i===idx?{...x,...v}:x)}),"II. Documentos base",`Se actualizó ${doc.document}.`))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {editing && !showBaseForm && <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowBaseForm(true)}><Plus size={13}/>Añadir Documento Base</button>}
              {editing && showBaseForm && <form className="execution-form" onSubmit={async e => {
                e.preventDefault();
                const form = new FormData(e.currentTarget);
                const get = (key: string) => String(form.get(key) ?? "").trim();
                if (!get("document")) return;
                const file = form.get("file");
                let attachment: {name:string; data:string} | undefined;
                if (file instanceof File && file.size) {
                  if (file.type !== "application/pdf" || file.size > 1024 * 1024) { showToast("Seleccione un PDF de hasta 1 MB.", false); return; }
                  try {
                    const data = await new Promise<string>((resolve,reject)=>{ const reader = new FileReader(); reader.onload=()=>resolve(String(reader.result)); reader.onerror=reject; reader.readAsDataURL(file); });
                    attachment = { name: file.name, data };
                  } catch { showToast("No se pudo leer el archivo.", false); return; }
                }
                if (!attachment && !get("url")) { showToast("Adjunte un PDF o indique un enlace.", false); return; }
                persistUpdate(prev => ({ ...prev, baseDocuments: [...prev.baseDocuments, { document: get("document"), date: get("date"), comments: get("comments"), documentUrl: get("url") || undefined, attachment }] }), "II. Documentos base", `Se registró el documento ${get("document")}${attachment ? ` con archivo ${attachment.name}` : " con enlace"}.`);
                setShowBaseForm(false);
              }}>
                <label>Documento<input className="execution-field" name="document" required/></label>
                <label>Fecha<input className="execution-field" name="date" type="date" required/></label>
                <label>Comentarios<textarea className="execution-field" name="comments"/></label>
                <label>Enlace al archivo<input className="execution-field" name="url" type="url" pattern="https?://.+"/></label>
                <label>O adjuntar PDF (máx. 1 MB)<input className="execution-field" name="file" type="file" accept="application/pdf"/></label>
                <div><button type="submit" className="btn btn-primary btn-sm">Añadir documento</button>{" "}<button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowBaseForm(false)}>Cancelar</button></div>
              </form>}
            </td>
          </tr>

          {/* III. GOBERNANZA Y ORGANIZACIÓN */}
          <tr>
            <td className="apec-form-label">III. Gobernanza y organización</td>
            <td className="apec-form-val">
              <table className="apec-cell-table" style={{ marginBottom: "10px" }}>
                <thead>
                  <tr>
                    <th style={{ width: "34%" }}>Datos generales</th>
                    <th>Dato</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style={{ fontWeight: 600 }}>Miembros del Comité Directivo</td>
                    <td>{editableValue(record.governance.steeringCommitteeMembers,"III. Gobernanza","miembros de comité",v=>setRecord(prev=>({...prev,governance:{...prev.governance,steeringCommitteeMembers:v}})),"multiline")}<div>{documentLink("Comunicaciones de designación institucional", "III. Gobernanza|designacion")}</div></td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 600 }}>Presidente/a del Comité Directivo</td>
                    <td>{editableValue(record.governance.committeeChair,"III. Gobernanza","presidencia de comité",v=>setRecord(prev=>({...prev,governance:{...prev.governance,committeeChair:v}})))}</td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 600 }}>Fecha de última sesión</td>
                    <td style={{ fontFamily: "var(--font-mono)", fontSize: "11.5px" }}>
                      {editableValue(record.governance.lastSessionDate,"III. Gobernanza","fecha efectiva de última sesión",v=>setRecord(prev=>({...prev,governance:{...prev.governance,lastSessionDate:v}})),"date")}
                    </td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 600 }}>
                      Participación del Punto Focal Operativo
                    </td>
                    <td>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "8px",
                        }}
                      >
                        <span>{record.governance.pfoParticipation}</span>
                        {editing && <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={handleCyclePfoParticipation}
                          title="Alternar modalidad (Voz y voto / Solo voz / N/A)"
                        >
                          Cambiar modalidad
                        </button>}
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>

              <table className="apec-cell-table">
                <thead>
                  <tr>
                    <th style={{ width: "44%" }}>Documento / Sesión</th>
                    <th style={{ width: "115px" }}>Fecha</th>
                    <th>Comentarios / Sumilla</th>
                  </tr>
                </thead>
                <tbody>
                  {record.governance.documents.map((doc, idx) => (
                    <tr key={idx}>
                      <td>{documentLink(doc.document, `III. Gobernanza|${idx}`)}</td>
                      <td
                        style={{
                          fontFamily: "var(--font-mono)",
                          fontSize: "11.5px",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {editableValue(doc.date,"III. Gobernanza",`${idx + 1} · fecha`,v=>setRecord(prev=>({...prev,governance:{...prev.governance,documents:prev.governance.documents.map((d,i)=>i===idx?{...d,date:v}:d)}})),"date")}
                      </td>
                      <td>{editableValue(doc.comments,"III. Gobernanza",`${idx + 1} · comentarios`,v=>setRecord(prev=>({...prev,governance:{...prev.governance,documents:prev.governance.documents.map((d,i)=>i===idx?{...d,comments:v}:d)}})),"multiline")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <h4 className="execution-subsection">Historial de sesiones del Comité Directivo</h4>
              <table className="apec-cell-table"><thead><tr><th>Fecha efectiva de sesión</th><th>Agenda</th><th>Acta</th><th>Comentarios</th></tr></thead><tbody>
                {(record.governance.sessions || []).map((s,idx)=><tr key={s.id}>
                  <td className="execution-mono">{editableValue(s.effectiveDate,"III. Gobernanza",`sesión ${idx + 1} · fecha efectiva`,v=>setRecord(prev=>({...prev,governance:{...prev.governance,sessions:prev.governance.sessions?.map(x=>x.id===s.id?{...x,effectiveDate:v}:x)}})),"date")}</td>
                  <td>{documentLink(s.agenda,`III. Gobernanza|sesion|${s.id}|agenda`)}</td>
                  <td>{documentLink(s.minutes,`III. Gobernanza|sesion|${s.id}|acta`)}</td>
                  <td>{editableValue(s.comments,"III. Gobernanza",`sesión ${idx + 1} · comentarios`,v=>setRecord(prev=>({...prev,governance:{...prev.governance,sessions:prev.governance.sessions?.map(x=>x.id===s.id?{...x,comments:v}:x)}})),"multiline")}</td>
                </tr>)}
                {!(record.governance.sessions?.length) && <tr><td colSpan={4}>Sin sesiones anteriores registradas.</td></tr>}
              </tbody></table>
              {editing && !showSessionForm && <button type="button" className="btn btn-secondary btn-sm" onClick={()=>setShowSessionForm(true)}>+ Registrar sesión anterior</button>}
              {editing && showSessionForm && <form className="execution-form" onSubmit={e=>{
                e.preventDefault(); const values=new FormData(e.currentTarget);
                const v=(name:string)=>String(values.get(name)||"").trim();
                if (!v("date") || !v("agenda") || !v("minutes")) return;
                persistUpdate(prev=>({...prev,governance:{...prev.governance,sessions:[...(prev.governance.sessions||[]),{id:crypto.randomUUID(),effectiveDate:v("date"),agenda:v("agenda"),minutes:v("minutes"),comments:v("comments")}]}}),"III. Gobernanza",`Se registró sesión del Comité Directivo del ${v("date")} con agenda y acta.`);
                setShowSessionForm(false);
              }}>
                <label>Fecha efectiva de sesión<input className="execution-field" type="date" name="date" required/></label>
                <label>Agenda / código del documento<input className="execution-field" name="agenda" required/></label>
                <label>Acta / código del documento<input className="execution-field" name="minutes" required/></label>
                <label>Comentarios<textarea className="execution-field" name="comments"/></label>
                <div><button className="btn btn-primary btn-sm" type="submit">Registrar sesión</button><button className="btn btn-secondary btn-sm" type="button" onClick={()=>setShowSessionForm(false)}>Cancelar</button></div>
              </form>}
              <h4 className="execution-subsection">Historial de adendas a convenios</h4>
              {(record.governance.agreementAddendums?.length || 0) > 0 && <table className="apec-cell-table"><thead><tr><th>N° / Fecha</th><th>Convenio</th><th>Adenda</th><th>Comentarios</th></tr></thead><tbody>
                {record.governance.agreementAddendums?.map(a=><tr key={a.id}>
                  <td>{a.number} · {a.approvalDate}</td><td>{a.agreement}</td>
                  <td>{documentLink(a.documentCode,`III. Gobernanza|adenda-convenio|${a.id}`)}</td><td>{a.comments}</td>
                </tr>)}
              </tbody></table>}
              {!record.governance.agreementAddendums?.length && <p>Sin adendas de convenios registradas.</p>}
              {editing && !showAgreementAddendumForm && <button type="button" className="btn btn-secondary btn-sm" onClick={()=>setShowAgreementAddendumForm(true)}>+ Registrar adenda de convenio</button>}
              {editing && showAgreementAddendumForm && <form className="execution-form" onSubmit={e=>{
                e.preventDefault();const data=new FormData(e.currentTarget);const v=(key:string)=>String(data.get(key)||"").trim();
                if (!v("date")||!v("agreement")||!v("document")) return;
                persistUpdate(prev=>({...prev,governance:{...prev.governance,agreementAddendums:[...(prev.governance.agreementAddendums||[]),{id:crypto.randomUUID(),number:(prev.governance.agreementAddendums?.length||0)+1,approvalDate:v("date"),agreement:v("agreement"),documentCode:v("document"),comments:v("comments")}]}}),"III. Gobernanza",`Se registró adenda del convenio ${v("agreement")}: ${v("document")}.`);
                setShowAgreementAddendumForm(false);
              }}>
                <label>Fecha de aprobación<input className="execution-field" name="date" type="date" required/></label>
                <label>Convenio<input className="execution-field" name="agreement" required/></label>
                <label>Código de adenda<input className="execution-field" name="document" required/></label>
                <label>Comentarios<textarea className="execution-field" name="comments"/></label>
                <div><button type="submit" className="btn btn-primary btn-sm">Registrar adenda</button><button type="button" className="btn btn-secondary btn-sm" onClick={()=>setShowAgreementAddendumForm(false)}>Cancelar</button></div>
              </form>}
            </td>
          </tr>

          {/* IV. INSTRUMENTOS DE PLANIFICACIÓN Y GESTIÓN */}
          <tr>
            <td className="apec-form-label">
              IV. Instrumentos de planificación y gestión
            </td>
            <td className="apec-form-val">
              <table className="apec-cell-table">
                <thead>
                  <tr>
                    <th style={{ width: "44%" }}>Instrumento</th>
                    <th style={{ width: "130px" }}>Fecha de aprobación</th>
                    <th>Comentarios</th>
                  </tr>
                </thead>
                <tbody>
                  {record.planningInstruments.map((inst, idx) => (
                    <tr key={idx}>
                      <td>{documentLink(inst.instrument, `IV. Planificación|${idx}`)}</td>
                      <td
                        style={{
                          fontFamily: "var(--font-mono)",
                          fontSize: "11.5px",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {inst.approvalDate}
                        {editRecord("instrumento de planificación","IV. Planificación",inst,[{key:"instrument",label:"Instrumento"},{key:"approvalDate",label:"Fecha de aprobación",kind:"date"},{key:"comments",label:"Comentarios",kind:"multiline"}],v=>persistUpdate(prev=>({...prev,planningInstruments:prev.planningInstruments.map((x,i)=>i===idx?{...x,...v}:x)}),"IV. Planificación",`Se actualizó ${inst.instrument}.`))}
                      </td>
                      <td>{inst.comments}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </td>
          </tr>

          {/* V. CONTROL INTEGRADO DE CAMBIOS */}
          <tr>
            <td className="apec-form-label">
              V. Control integrado de cambios
              <div
                style={{
                  fontSize: "11px",
                  fontWeight: 400,
                  color: "var(--ink-secondary)",
                  marginTop: "6px",
                  lineHeight: 1.4,
                }}
              >
                Formulario independiente por cada solicitud. Se conserva el historial
                cronológico.
              </div>
            </td>
            <td className="apec-form-val">
              {record.changeControls.length === 0 ? (
                <div style={{ color: "var(--ink-muted)", marginBottom: "10px" }}>
                  No se han registrado solicitudes de control de cambio para este proyecto.
                </div>
              ) : (
                record.changeControls.map((cc) => (
                  <table
                    key={cc.id}
                    className="apec-cell-table"
                    style={{ marginBottom: "12px" }}
                  >
                    <thead>
                      <tr>
                        <th colSpan={2}>
                          Control de cambio {cc.number} — Estado actual: {cc.currentStatus} (
                          <span style={{ fontFamily: "var(--font-mono)" }}>
                            {cc.statusDate}
                          </span>
                          ) {cc.currentStatus!=="Implementado"&&cc.currentStatus!=="Rechazado"&&editRecord(`control de cambio N.° ${cc.number}`,"V. Control integrado de cambios",cc,[{key:"descriptionAndJustification",label:"Descripción y justificación",kind:"multiline"},{key:"impact",label:"Impacto del cambio",kind:"multiline"},{key:"requesterName",label:"Solicitante"},{key:"requesterRole",label:"Cargo del solicitante"},{key:"requestDate",label:"Fecha de solicitud",kind:"date"},{key:"requestDoc",label:"Documento de solicitud"},{key:"approverName",label:"Aprobado por"},{key:"approverRole",label:"Cargo de quien aprueba"},{key:"approvalDate",label:"Fecha de aprobación",kind:"date"},{key:"approvalDoc",label:"Documento de aprobación"},{key:"verifiedBy",label:"Verificado por"},{key:"verifierRole",label:"Cargo del verificador"},{key:"verificationDoc",label:"Documento de verificación"}],v=>persistUpdate(prev=>({...prev,changeControls:prev.changeControls.map(x=>x.id===cc.id?{...x,...v}:x)}),"V. Control integrado de cambios",`Control de cambio N° ${cc.number}: se actualizaron los datos de la solicitud.`))}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td style={{ width: "50%" }}>
                          <strong>Descripción y justificación:</strong>
                          <div style={{ marginTop: "3px" }}>
                            {cc.descriptionAndJustification}
                          </div>
                        </td>
                        <td style={{ width: "50%" }}>
                          <strong>
                            Impacto del cambio (documentos, actividades, metas, cronograma,
                            presupuesto, duración):
                          </strong>
                          <div style={{ marginTop: "3px" }}>{cc.impact}</div>
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <strong>Solicitud de cambio</strong>
                          <div>Solicitante: {cc.requesterName}</div>
                          <div>Cargo: {cc.requesterRole}</div>
                          <div>
                            Fecha:{" "}
                            <span style={{ fontFamily: "var(--font-mono)" }}>
                              {cc.requestDate}
                            </span>{" "}
                            · Doc.:{" "}
                            <span style={{ fontFamily: "var(--font-mono)" }}>
                              {documentLink(cc.requestDoc, `V. Control integrado de cambios|${cc.id}|solicitud`)}
                            </span>
                          </div>
                        </td>
                        <td>
                          <strong>Aprobación del cambio</strong>
                          <div>Aprobado por: {cc.approverName}</div>
                          <div>Cargo: {cc.approverRole}</div>
                          <div>
                            Fecha:{" "}
                            <span style={{ fontFamily: "var(--font-mono)" }}>
                              {cc.approvalDate}
                            </span>{" "}
                            · Doc. aprobación:{" "}
                            <span style={{ fontFamily: "var(--font-mono)" }}>
                              {documentLink(cc.approvalDoc, `V. Control integrado de cambios|${cc.id}|aprobacion`)}
                            </span>
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <strong>Estado de la solicitud:</strong>{" "}
                          {editing ? <select className="execution-field" aria-label={`Estado del cambio ${cc.number}`} value={cc.currentStatus} onChange={e => updateChangeStatus(cc, e.target.value as ChangeStatus)}>
                            {[cc.currentStatus, ...nextStatuses[cc.currentStatus]].map(status => <option key={status}>{status}</option>)}
                          </select> : cc.currentStatus}
                        </td>
                        <td>
                          {editing && cc.currentStatus !== "Implementado" && cc.currentStatus !== "Rechazado" ? <div>
                            <label>Verificado por <input className="execution-field" key={`${cc.id}-name`} defaultValue={cc.verifiedBy} onBlur={e => { if (e.target.value !== cc.verifiedBy) updateVerification(cc, "verifiedBy", e.target.value); }}/></label>
                            <label>Cargo <input className="execution-field" key={`${cc.id}-role`} defaultValue={cc.verifierRole} onBlur={e => { if (e.target.value !== cc.verifierRole) updateVerification(cc, "verifierRole", e.target.value); }}/></label>
                            <label>Documento de verificación <input className="execution-field" key={`${cc.id}-doc`} defaultValue={cc.verificationDoc} onBlur={e => { if (e.target.value !== cc.verificationDoc) updateVerification(cc, "verificationDoc", e.target.value); }}/></label>
                          </div> : <><strong>Verificado por:</strong> {cc.verifiedBy} ({cc.verifierRole}) ·
                          Doc.:{" "}
                          <span style={{ fontFamily: "var(--font-mono)" }}>
                            {documentLink(cc.verificationDoc, `V. Control integrado de cambios|${cc.id}|verificacion`)}
                          </span></>}
                        </td>
                      </tr>
                      <tr><td colSpan={2}>
                        <strong>Trazabilidad individual — Control de cambio N° {cc.number}</strong>
                        <table className="apec-cell-table"><thead><tr><th>Fecha y hora</th><th>Responsable</th><th>Acción registrada</th></tr></thead><tbody>
                          {record.validation.auditTrail.filter(entry=>entry.section.includes("Control") && entry.action.includes(`Control de cambio N° ${cc.number}:`)).map((entry,index)=><tr key={`${entry.timestamp}-${index}`}>
                            <td className="execution-mono">{entry.timestamp}</td><td>{entry.user} · {entry.role}</td><td>{entry.action}</td>
                          </tr>)}
                          {!record.validation.auditTrail.some(entry=>entry.section.includes("Control") && entry.action.includes(`Control de cambio N° ${cc.number}:`)) && <tr><td colSpan={3}>Sin movimientos individuales registrados en la bitácora.</td></tr>}
                        </tbody></table>
                      </td></tr>
                    </tbody>
                  </table>
                ))
              )}

              {editing && (!showNewChangeForm ? (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setShowNewChangeForm(true)}
                >
                  <Plus size={13} />
                  <span>Registrar Control de Cambio</span>
                </button>
              ) : (
                <form
                  onSubmit={handleAddChangeControl}
                  style={{
                    border: "1px solid #9bc2b1",
                    background: "#f8fbf9",
                    padding: "12px",
                    marginTop: "6px",
                  }}
                >
                  <div
                    style={{
                      fontWeight: 700,
                      fontSize: "12px",
                      color: "var(--primary)",
                      marginBottom: "8px",
                    }}
                  >
                    Nuevo Control de Cambio N° {record.changeControls.length + 1}
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: "10px",
                      marginBottom: "8px",
                    }}
                  >
                    <div>
                      <label style={{ fontSize: "11.5px", fontWeight: 600 }}>
                        Descripción de la modificación y justificación *
                      </label>
                      <textarea
                        required
                        rows={2}
                        value={newChangeDesc}
                        onChange={(e) => setNewChangeDesc(e.target.value)}
                        style={{
                          width: "100%",
                          padding: "6px",
                          border: "1px solid var(--border-strong)",
                          fontSize: "12px",
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: "11.5px", fontWeight: 600 }}>
                        Impacto del cambio
                      </label>
                      <textarea
                        rows={2}
                        value={newChangeImpact}
                        onChange={(e) => setNewChangeImpact(e.target.value)}
                        style={{
                          width: "100%",
                          padding: "6px",
                          border: "1px solid var(--border-strong)",
                          fontSize: "12px",
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: "11.5px", fontWeight: 600 }}>
                        Solicitante y Cargo
                      </label>
                      <input
                        type="text"
                        placeholder="Ej: Lic. Miguel Vásquez — Coordinador UGP"
                        value={newChangeReqName}
                        onChange={(e) => setNewChangeReqName(e.target.value)}
                        style={{
                          width: "100%",
                          padding: "6px",
                          border: "1px solid var(--border-strong)",
                          fontSize: "12px",
                        }}
                      />
                    </div>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <div style={{ flex: 1 }}>
                        <label style={{ fontSize: "11.5px", fontWeight: 600 }}>
                          Documento solicitud
                        </label>
                        <input
                          type="text"
                          placeholder="Ej: INF-UGP-022"
                          value={newChangeReqDoc}
                          onChange={(e) => setNewChangeReqDoc(e.target.value)}
                          style={{
                            width: "100%",
                            padding: "6px",
                            border: "1px solid var(--border-strong)",
                            fontSize: "12px",
                          }}
                        />
                      </div>
                      <div style={{ flex: 1 }}>
                        <label style={{ fontSize: "11.5px", fontWeight: 600 }}>
                          Estado inicial
                        </label>
                        <select
                          value={newChangeStatus}
                          onChange={(e) =>
                            setNewChangeStatus(
                              e.target.value as ExecutionChangeControl["currentStatus"]
                            )
                          }
                          style={{
                            width: "100%",
                            padding: "6px",
                            border: "1px solid var(--border-strong)",
                            fontSize: "12px",
                            background: "#fff",
                          }}
                        >
                          <option value="Solicitado">Solicitado</option>
                        </select>
                      </div>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button type="submit" className="btn btn-primary btn-sm">
                      Guardar en historial
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setShowNewChangeForm(false)}
                    >
                      Cancelar
                    </button>
                  </div>
                </form>
              ))}
            </td>
          </tr>

          {/* VI. CONTRATACIÓN DEL PERSONAL DE LA UGP */}
          <tr>
            <td className="apec-form-label">
              VI. Contratación del personal de la Unidad de Gestión del Proyecto (UGP)
              <div
                style={{
                  fontSize: "11px",
                  fontWeight: 400,
                  color: "var(--ink-secondary)",
                  marginTop: "6px",
                  lineHeight: 1.4,
                }}
              >
                Formulario independiente por persona contratada.
              </div>
            </td>
            <td className="apec-form-val">
              {record.ugpStaff.length === 0 ? (
                <div style={{ color: "var(--ink-muted)", marginBottom: "10px" }}>
                  No hay contrataciones de personal UGP registradas.
                </div>
              ) : (
                record.ugpStaff.map((staff, idx) => (
                  <table
                    key={staff.id}
                    className="apec-cell-table"
                    style={{ marginBottom: "12px" }}
                  >
                    <thead>
                      <tr>
                        <th style={{ width: "44%" }}>
                          Etapa — Personal UGP N° {idx + 1}: {staff.positionTitle}
                          {editRecord("contrato de personal UGP","VI. Personal UGP",staff,[{key:"positionTitle",label:"Cargo"},{key:"contractingEntity",label:"Entidad contratante"},{key:"contractedPerson",label:"Persona contratada"},{key:"contractNumberAndDate",label:"Número y fecha del contrato"},{key:"contractStartDate",label:"Inicio del contrato",kind:"date"},{key:"contractEndDate",label:"Término del contrato",kind:"date"},{key:"tdrDnpDate",label:"Fecha TDR DNP",kind:"date"},{key:"tdrDnpComments",label:"Comentarios TDR DNP",kind:"multiline"},{key:"tdrPfoValidationDate",label:"Fecha validación PFO",kind:"date"},{key:"tdrPfoComments",label:"Comentarios PFO",kind:"multiline"},{key:"evalCommitteeDate",label:"Fecha comité evaluador",kind:"date"},{key:"evalCommitteeComments",label:"Comentarios comité",kind:"multiline"},{key:"basesApprovedDate",label:"Fecha aprobación de bases",kind:"date"},{key:"basesApprovedComments",label:"Comentarios bases",kind:"multiline"},{key:"callPublishedDate",label:"Fecha convocatoria",kind:"date"},{key:"callPublishedComments",label:"Comentarios convocatoria",kind:"multiline"},{key:"evalReportDate",label:"Fecha informe de evaluación",kind:"date"},{key:"evalReportComments",label:"Comentarios evaluación",kind:"multiline"},{key:"resultsPublishedDate",label:"Fecha publicación de resultados",kind:"date"},{key:"resultsPublishedComments",label:"Comentarios resultados",kind:"multiline"},{key:"comments",label:"Comentarios del contrato",kind:"multiline"}],v=>persistUpdate(prev=>({...prev,ugpStaff:prev.ugpStaff.map(x=>x.id===staff.id?{...x,...v}:x)}),"VI. Personal UGP",`Se actualizó el contrato ${staff.positionTitle}.`))}
                        </th>
                        <th style={{ width: "16%" }}>Fecha</th>
                        <th>Comentarios</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>{documentLink("TDR aprobados por Director Nacional del Proyecto (DNP)", `VI. Personal UGP|${staff.id}|tdr`)}</td>
                        <td style={{ fontFamily: "var(--font-mono)" }}>
                          {staff.tdrDnpDate}
                        </td>
                        <td>{staff.tdrDnpComments}</td>
                      </tr>
                      <tr>
                        <td>{documentLink("TDR validado por Punto Focal Operativo GEF (PFO GEF)", `VI. Personal UGP|${staff.id}|tdr-pfo`)}</td>
                        <td style={{ fontFamily: "var(--font-mono)" }}>
                          {staff.tdrPfoValidationDate}
                        </td>
                        <td>{staff.tdrPfoComments}</td>
                      </tr>
                      <tr>
                        <td>{documentLink("Designación del Comité evaluador", `VI. Personal UGP|${staff.id}|comite`)}</td>
                        <td style={{ fontFamily: "var(--font-mono)" }}>
                          {staff.evalCommitteeDate}
                        </td>
                        <td>{staff.evalCommitteeComments}</td>
                      </tr>
                      <tr>
                        <td>{documentLink("Bases aprobadas", `VI. Personal UGP|${staff.id}|bases`)}</td>
                        <td style={{ fontFamily: "var(--font-mono)" }}>
                          {staff.basesApprovedDate}
                        </td>
                        <td>{staff.basesApprovedComments}</td>
                      </tr>
                      <tr>
                        <td>{documentLink("Publicación de la convocatoria", `VI. Personal UGP|${staff.id}|convocatoria`)}</td>
                        <td style={{ fontFamily: "var(--font-mono)" }}>
                          {staff.callPublishedDate}
                        </td>
                        <td>{staff.callPublishedComments}</td>
                      </tr>
                      <tr>
                        <td>{documentLink("Evaluación y resultado final (Informe)", `VI. Personal UGP|${staff.id}|informe`)}</td>
                        <td style={{ fontFamily: "var(--font-mono)" }}>
                          {staff.evalReportDate}
                        </td>
                        <td>{staff.evalReportComments}</td>
                      </tr>
                      <tr>
                        <td>{documentLink("Publicación de resultados", `VI. Personal UGP|${staff.id}|resultados`)}</td>
                        <td style={{ fontFamily: "var(--font-mono)" }}>
                          {staff.resultsPublishedDate}
                        </td>
                        <td>{staff.resultsPublishedComments}</td>
                      </tr>
                      <tr>
                        <td>Contratante</td>
                        <td colSpan={2}>{staff.contractingEntity}</td>
                      </tr>
                      <tr>
                        <td>Contrato</td>
                        <td colSpan={2} style={{ fontFamily: "var(--font-mono)" }}>
                          {documentLink(staff.contractNumberAndDate, `VI. Personal UGP|${staff.id}|contrato`)}
                        </td>
                      </tr>
                      <tr>
                        <td>Contratado</td>
                        <td colSpan={2}>
                          <strong>{staff.contractedPerson}</strong>
                        </td>
                      </tr>
                      <tr>
                        <td>Vigencia del contrato (Inicio / Terminación)</td>
                        <td
                          colSpan={2}
                          style={{ fontFamily: "var(--font-mono)" }}
                        >
                          Inicio: {staff.contractStartDate} — Término:{" "}
                          {staff.contractEndDate}
                        </td>
                      </tr>
                      {(editing || Boolean(staff.addendums?.length)) && <tr><td colSpan={3}><ExecutionAddendumForm items={staff.addendums || []} editing={editing} onAdd={a => addContractAddendum("ugpStaff", staff.id, a)} renderLink={(label, url) => documentLink(label, `VI. Personal UGP|${staff.id}|adenda|${label}`, url)}/></td></tr>}
                    </tbody>
                  </table>
                ))
              )}

              {editing && (!showNewUgpForm ? (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setShowNewUgpForm(true)}
                >
                  <Plus size={13} />
                  <span>Registrar Personal UGP</span>
                </button>
              ) : (
                <form
                  onSubmit={handleAddUgpStaff}
                  style={{
                    border: "1px solid #9bc2b1",
                    background: "#f8fbf9",
                    padding: "12px",
                    marginTop: "6px",
                  }}
                >
                  <div
                    style={{
                      fontWeight: 700,
                      fontSize: "12px",
                      color: "var(--primary)",
                      marginBottom: "8px",
                    }}
                  >
                    Registrar Nuevo Puesto UGP
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: "10px",
                      marginBottom: "8px",
                    }}
                  >
                    <div>
                      <label style={{ fontSize: "11.5px", fontWeight: 600 }}>
                        Nombre del cargo o puesto *
                      </label>
                      <input
                        required
                        type="text"
                        placeholder="Ej: Especialista en Monitoreo y Evaluación"
                        value={newUgpPosition}
                        onChange={(e) => setNewUgpPosition(e.target.value)}
                        style={{
                          width: "100%",
                          padding: "6px",
                          border: "1px solid var(--border-strong)",
                          fontSize: "12px",
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: "11.5px", fontWeight: 600 }}>
                        Nombre de contratado
                      </label>
                      <input
                        type="text"
                        placeholder="Ej: Ing. Diana Flores P."
                        value={newUgpPerson}
                        onChange={(e) => setNewUgpPerson(e.target.value)}
                        style={{
                          width: "100%",
                          padding: "6px",
                          border: "1px solid var(--border-strong)",
                          fontSize: "12px",
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: "11.5px", fontWeight: 600 }}>
                        N° de contrato
                      </label>
                      <input
                        type="text"
                        placeholder="Ej: CTR-UGP-003-2026"
                        value={newUgpContract}
                        onChange={(e) => setNewUgpContract(e.target.value)}
                        style={{
                          width: "100%",
                          padding: "6px",
                          border: "1px solid var(--border-strong)",
                          fontSize: "12px",
                        }}
                      />
                    </div>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <div style={{ flex: 1 }}>
                        <label style={{ fontSize: "11.5px", fontWeight: 600 }}>
                          Inicio vigencia
                        </label>
                        <input
                          type="date"
                          value={newUgpStart}
                          onChange={(e) => setNewUgpStart(e.target.value)}
                          style={{
                            width: "100%",
                            padding: "5px",
                            border: "1px solid var(--border-strong)",
                            fontSize: "12px",
                          }}
                        />
                      </div>
                      <div style={{ flex: 1 }}>
                        <label style={{ fontSize: "11.5px", fontWeight: 600 }}>
                          Fin vigencia
                        </label>
                        <input
                          type="date"
                          value={newUgpEnd}
                          onChange={(e) => setNewUgpEnd(e.target.value)}
                          style={{
                            width: "100%",
                            padding: "5px",
                            border: "1px solid var(--border-strong)",
                            fontSize: "12px",
                          }}
                        />
                      </div>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button type="submit" className="btn btn-primary btn-sm">
                      Guardar contratación UGP
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setShowNewUgpForm(false)}
                    >
                      Cancelar
                    </button>
                  </div>
                </form>
              ))}
            </td>
          </tr>

          {/* VII. CONTRATACIÓN DE BIENES Y SERVICIOS */}
          <tr>
            <td className="apec-form-label">
              VII. Contratación de bienes y servicios (consultorías, servicios generales)
            </td>
            <td className="apec-form-val">
              {record.goodsAndServices.length === 0 ? (
                <div style={{ color: "var(--ink-muted)", marginBottom: "10px" }}>
                  No hay contrataciones de bienes y servicios registradas.
                </div>
              ) : (
                record.goodsAndServices.map((gs, idx) => (
                  <table
                    key={gs.id}
                    className="apec-cell-table"
                    style={{ marginBottom: "12px" }}
                  >
                    <thead>
                      <tr>
                        <th colSpan={3}>
                          Proceso N° {idx + 1} · {gs.serviceType}: {gs.serviceName}
                          {editRecord("contratación","VII. Bienes y servicios",gs,[{key:"serviceName",label:"Nombre de la contratación"},{key:"serviceType",label:"Tipo",options:["Consultoría","Alimentación","Alojamiento","Pasajes, transporte","Producción de evento","Contratación de bienes","Equipos informáticos","Materiales comunicacionales (Merchandising)"]},{key:"contractingEntity",label:"Entidad contratante"},{key:"contractDoc",label:"Contrato / orden de servicio"},{key:"contractedSupplier",label:"Proveedor"},{key:"contractStartDate",label:"Inicio",kind:"date"},{key:"contractEndDate",label:"Término",kind:"date"},{key:"serviceLocation",label:"Lugar"},{key:"modality",label:"Modalidad",options:["Presencial","Virtual","Híbrido"]},{key:"tdrDnpDate",label:"Fecha TDR DNP",kind:"date"},{key:"tdrViceministry",label:"Viceministerio",options:["VMDERN","VMGA","N/A"]},{key:"tdrViceministryDate",label:"Fecha validación VM",kind:"date"},{key:"tdrOgcaiDate",label:"Fecha registro OGCAI",kind:"date"},{key:"supervisionUnit",label:"Unidad de supervisión"},{key:"supervisorName",label:"Supervisor"},{key:"supervisorRole",label:"Cargo"},{key:"evalCommitteeDate",label:"Fecha comité",kind:"date"},{key:"basesApprovedDate",label:"Fecha bases",kind:"date"},{key:"callPublishedDate",label:"Fecha convocatoria",kind:"date"},{key:"evalReportDate",label:"Fecha informe",kind:"date"},{key:"resultsPublishedDate",label:"Fecha resultados",kind:"date"},{key:"receiptType",label:"Comprobante",options:["Recibo por honorarios","Factura","N/A"]},{key:"sunatValidation",label:"Validación SUNAT"},{key:"custodyUnit",label:"Unidad de custodia"},{key:"comments",label:"Comentarios",kind:"multiline"}],v=>persistUpdate(prev=>({...prev,goodsAndServices:prev.goodsAndServices.map(x=>x.id===gs.id?{...x,...v}:x)}),"VII. Bienes y servicios",`Se actualizó la contratación ${gs.serviceName}.`))}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td style={{ width: "36%" }}>
                          <strong>{documentLink("TDR / Especificación aprobada DNP", `VII. Bienes y servicios|${gs.id}|tdr`)}:</strong>{" "}
                          <span style={{ fontFamily: "var(--font-mono)" }}>
                            {gs.tdrDnpDate}
                          </span>
                        </td>
                        <td style={{ width: "34%" }}>
                          <strong>Validado por {gs.tdrViceministry}:</strong>{" "}
                          <span style={{ fontFamily: "var(--font-mono)" }}>
                            {gs.tdrViceministryDate}
                          </span>
                        </td>
                        <td>
                          <strong>Registro TDR OGCAI:</strong>{" "}
                          <span style={{ fontFamily: "var(--font-mono)" }}>
                            {gs.tdrOgcaiDate}
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <strong>Supervisión:</strong> {gs.supervisionUnit}
                          <div>
                            {gs.supervisorName} ({gs.supervisorRole})
                          </div>
                        </td>
                        <td>
                          <strong>Convocatoria / Evaluación:</strong>
                          <div>
                            Comité:{" "}
                            <span style={{ fontFamily: "var(--font-mono)" }}>
                              {gs.evalCommitteeDate}
                            </span>{" "}
                            · Bases:{" "}
                            <span style={{ fontFamily: "var(--font-mono)" }}>
                              {gs.basesApprovedDate}
                            </span>
                          </div>
                          <div>
                            Publicación:{" "}
                            <span style={{ fontFamily: "var(--font-mono)" }}>
                              {gs.callPublishedDate}
                            </span>{" "}
                            · Informe:{" "}
                            <span style={{ fontFamily: "var(--font-mono)" }}>
                              {gs.evalReportDate}
                            </span>
                          </div>
                        </td>
                        <td>
                          <strong>Contratante:</strong> {gs.contractingEntity}
                          <div>
                            Contrato:{" "}
                            <span style={{ fontFamily: "var(--font-mono)" }}>
                              {documentLink(gs.contractDoc, `VII. Bienes y servicios|${gs.id}|contrato`)}
                            </span>
                          </div>
                          <div>
                            Contratado: <strong>{gs.contractedSupplier}</strong>
                          </div>
                          <div style={{ fontFamily: "var(--font-mono)", fontSize: "11px" }}>
                            {gs.contractStartDate} al {gs.contractEndDate}
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <strong>Lugar y Modalidad:</strong> {gs.serviceLocation} (
                          {gs.modality})
                        </td>
                        <td>
                          <strong>Comprobantes SUNAT:</strong> {gs.receiptType} —{" "}
                          {gs.sunatValidation}
                        </td>
                        <td>
                          <strong>Custodia de entregables:</strong> {gs.custodyUnit}
                        </td>
                      </tr>
                      <tr>
                        <td colSpan={3} style={{ padding: "6px" }}>
                          <div
                            style={{
                              fontWeight: 700,
                              marginBottom: "4px",
                              color: "var(--primary)",
                            }}
                          >
                            Entregables aprobados, verificación de firma digital y
                            conformidad de pago:
                          </div>
                          {gs.deliverables.length === 0 ? (
                            <div style={{ color: "var(--ink-muted)" }}>
                              Sin entregables cargados todavía.
                            </div>
                          ) : (
                            <table className="apec-cell-table">
                              <thead>
                                <tr>
                                  <th style={{ width: "32px" }}>#</th>
                                  <th>Entregable y plazo</th>
                                  <th>Aprobación y firma digital (nombre, fecha, h:m:s)</th>
                                  <th>Conformidad de pago</th>
                                  <th style={{ width: "85px" }}>Situación</th>
                                </tr>
                              </thead>
                              <tbody>
                                {gs.deliverables.map((del) => (
                                  <tr key={del.number}>
                                    <td style={{ fontFamily: "var(--font-mono)" }}>
                                      {del.number}
                                    </td>
                                    <td>
                                      <div>{documentLink(del.description, `VII. Bienes y servicios|${gs.id}|${del.number}|entregable`)}</div>
                                      <div
                                        style={{
                                          fontFamily: "var(--font-mono)",
                                          fontSize: "11px",
                                          color: "var(--ink-secondary)",
                                        }}
                                      >
                                        Plazo: {del.deadline}
                                      </div>
                                    </td>
                                    <td>
                                      <div>
                                        {del.approvedBy} (
                                        <span style={{ fontFamily: "var(--font-mono)" }}>
                                          {documentLink(del.approvalDoc, `VII. Bienes y servicios|${gs.id}|${del.number}|aprobacion`)}
                                        </span>
                                        )
                                      </div>
                                      <div
                                        style={{
                                          fontFamily: "var(--font-mono)",
                                          fontSize: "11px",
                                          color: "var(--primary)",
                                        }}
                                      >
                                        Firma: {del.digitalSignatureVerification}
                                      </div>
                                    </td>
                                    <td>
                                      <div>
                                        Solicitó: {del.paymentRequestedBy} (
                                        <span style={{ fontFamily: "var(--font-mono)" }}>
                                          {documentLink(del.paymentRequestDoc, `VII. Bienes y servicios|${gs.id}|${del.number}|pago`)}
                                        </span>
                                        )
                                      </div>
                                      <div>
                                        Monto:{" "}
                                        <strong style={{ fontFamily: "var(--font-mono)" }}>
                                          {del.amount}
                                        </strong>{" "}
                                        · Firma:{" "}
                                        <span
                                          style={{
                                            fontFamily: "var(--font-mono)",
                                            fontSize: "11px",
                                          }}
                                        >
                                          {del.paymentSignatureVerification}
                                        </span>
                                      </div>
                                    </td>
                                    <td>{del.paymentStatus}{editRecord(`entregable ${del.number}`,"VII. Bienes y servicios",del,[{key:"description",label:"Descripción",kind:"multiline"},{key:"deadline",label:"Plazo",kind:"date"},{key:"approvedBy",label:"Aprobado por"},{key:"approvalDate",label:"Fecha aprobación",kind:"date"},{key:"approvalDoc",label:"Documento de aprobación"},{key:"digitalSignatureVerification",label:"Verificación de firma"},{key:"paymentRequestedBy",label:"Solicitante del pago"},{key:"paymentRequestDate",label:"Fecha solicitud de pago",kind:"date"},{key:"paymentRequestDoc",label:"Documento de pago"},{key:"amount",label:"Monto"},{key:"paymentSignatureVerification",label:"Verificación de firma de pago"},{key:"paymentStatus",label:"Situación",options:["Pagado","Pendiente","N/A"]}],v=>persistUpdate(prev=>({...prev,goodsAndServices:prev.goodsAndServices.map(x=>x.id===gs.id?{...x,deliverables:x.deliverables.map(d=>d.number===del.number?{...d,...v}:d)}:x)}),"VII. Bienes y servicios",`Se actualizó el entregable ${del.number} de ${gs.serviceName}.`))}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          )}
                        </td>
                      </tr>
                      {(editing || Boolean(gs.addendums?.length)) && <tr><td colSpan={3}><ExecutionAddendumForm items={gs.addendums || []} editing={editing} onAdd={a => addContractAddendum("goodsAndServices", gs.id, a)} renderLink={(label, url) => documentLink(label, `VII. Bienes y servicios|${gs.id}|adenda|${label}`, url)}/></td></tr>}
                    </tbody>
                  </table>
                ))
              )}

              {editing && (!showNewServiceForm ? (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setShowNewServiceForm(true)}
                >
                  <Plus size={13} />
                  <span>Registrar Bien o Servicio</span>
                </button>
              ) : (
                <form
                  onSubmit={handleAddGoodsService}
                  style={{
                    border: "1px solid #9bc2b1",
                    background: "#f8fbf9",
                    padding: "12px",
                    marginTop: "6px",
                  }}
                >
                  <div
                    style={{
                      fontWeight: 700,
                      fontSize: "12px",
                      color: "var(--primary)",
                      marginBottom: "8px",
                    }}
                  >
                    Registrar Nueva Contratación de Bien o Servicio
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: "10px",
                      marginBottom: "8px",
                    }}
                  >
                    <div>
                      <label style={{ fontSize: "11.5px", fontWeight: 600 }}>
                        Tipo de servicio
                      </label>
                      <select
                        value={newServiceType}
                        onChange={(e) =>
                          setNewServiceType(
                            e.target.value as ExecutionGoodsServiceContract["serviceType"]
                          )
                        }
                        style={{
                          width: "100%",
                          padding: "6px",
                          border: "1px solid var(--border-strong)",
                          fontSize: "12px",
                          background: "#fff",
                        }}
                      >
                        <option value="Consultoría">Consultoría</option>
                        <option value="Contratación de bienes">Contratación de bienes</option>
                        <option value="Equipos informáticos">Equipos informáticos</option>
                        <option value="Alimentación">Alimentación</option>
                        <option value="Alojamiento">Alojamiento</option>
                        <option value="Pasajes, transporte">Pasajes, transporte</option>
                        <option value="Producción de evento">Producción de evento</option>
                        <option value="Materiales comunicacionales (Merchandising)">
                          Materiales comunicacionales (Merchandising)
                        </option>
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: "11.5px", fontWeight: 600 }}>
                        Nombre del servicio *
                      </label>
                      <input
                        required
                        type="text"
                        placeholder="Ej: Consultoría de evaluación de salvaguardas"
                        value={newServiceName}
                        onChange={(e) => setNewServiceName(e.target.value)}
                        style={{
                          width: "100%",
                          padding: "6px",
                          border: "1px solid var(--border-strong)",
                          fontSize: "12px",
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: "11.5px", fontWeight: 600 }}>
                        Proveedor / Contratado
                      </label>
                      <input
                        type="text"
                        placeholder="Razón social o consultor"
                        value={newServiceSupplier}
                        onChange={(e) => setNewServiceSupplier(e.target.value)}
                        style={{
                          width: "100%",
                          padding: "6px",
                          border: "1px solid var(--border-strong)",
                          fontSize: "12px",
                        }}
                      />
                    </div>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <div style={{ flex: 1 }}>
                        <label style={{ fontSize: "11.5px", fontWeight: 600 }}>
                          N° Contrato / OS
                        </label>
                        <input
                          type="text"
                          placeholder="Ej: OS-015-2026"
                          value={newServiceContractDoc}
                          onChange={(e) => setNewServiceContractDoc(e.target.value)}
                          style={{
                            width: "100%",
                            padding: "6px",
                            border: "1px solid var(--border-strong)",
                            fontSize: "12px",
                          }}
                        />
                      </div>
                      <div style={{ flex: 1 }}>
                        <label style={{ fontSize: "11.5px", fontWeight: 600 }}>
                          Modalidad
                        </label>
                        <select
                          value={newServiceModality}
                          onChange={(e) =>
                            setNewServiceModality(
                              e.target.value as ExecutionGoodsServiceContract["modality"]
                            )
                          }
                          style={{
                            width: "100%",
                            padding: "6px",
                            border: "1px solid var(--border-strong)",
                            fontSize: "12px",
                            background: "#fff",
                          }}
                        >
                          <option value="Presencial">Presencial</option>
                          <option value="Virtual">Virtual</option>
                          <option value="Híbrido">Híbrido</option>
                        </select>
                      </div>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button type="submit" className="btn btn-primary btn-sm">
                      Guardar contratación
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setShowNewServiceForm(false)}
                    >
                      Cancelar
                    </button>
                  </div>
                </form>
              ))}
            </td>
          </tr>

          {/* VIII. TALLER DE INICIO O DE INCEPCIÓN */}
          <tr>
            <td className="apec-form-label">
              VIII. Taller de inicio o de incepción (Inception Workshop)
            </td>
            <td className="apec-form-val">
              <table className="apec-cell-table">
                <thead>
                  <tr>
                    <th style={{ width: "44%" }}>Documento / Aspecto</th>
                    <th style={{ width: "115px" }}>Fecha</th>
                    <th>Comentario</th>
                  </tr>
                </thead>
                <tbody>
                  {record.inceptionWorkshop.map((row, idx) => (
                    <tr key={idx}>
                      <td>{documentLink(row.aspect, `VIII. Taller de inicio|${idx}`)}</td>
                      <td style={{ fontFamily: "var(--font-mono)", fontSize: "11.5px" }}>
                        {row.date}
                        {editRecord("registro del taller","VIII. Taller de inicio",row,[{key:"aspect",label:"Documento o aspecto"},{key:"date",label:"Fecha",kind:"date"},{key:"comment",label:"Comentario",kind:"multiline"}],v=>persistUpdate(prev=>({...prev,inceptionWorkshop:prev.inceptionWorkshop.map((x,i)=>i===idx?{...x,...v}:x)}),"VIII. Taller de inicio",`Se actualizó ${row.aspect}.`))}
                      </td>
                      <td>{row.comment}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </td>
          </tr>

          {/* IX. MONITOREO, REPORTES Y EVALUACIONES */}
          <tr>
            <td className="apec-form-label">IX. Monitoreo, reportes y evaluaciones</td>
            <td className="apec-form-val">
              <div style={{ fontWeight: 700, color: "var(--primary)", marginBottom: "4px" }}>
                A. Reportes anuales de ejecución (PIR)
              </div>
              <label className="execution-subsection" style={{display:"block",marginBottom:"8px"}}>Duración del proyecto (años):{" "}
                <select className="execution-field" disabled={!editing} value={record.monitoring.pir.durationYears || record.monitoring.pir.pirDocuments.length || 5} onChange={e=>updatePirDuration(Number(e.target.value))}>
                  {Array.from({length:30},(_,i)=>i+1).map(n=><option key={n} value={n}>{n} {n===1?"año":"años"}</option>)}
                </select>
                <small> {Math.max(0,(record.monitoring.pir.durationYears || record.monitoring.pir.pirDocuments.length || 5)-1)} PIR y un informe final</small>
              </label>
              <table className="apec-cell-table" style={{ marginBottom: "10px" }}>
                <tbody>
                  <tr>
                    <td style={{ width: "50%" }}>
                      <strong>Periodo del PIR:</strong> {record.monitoring.pir.pirPeriod}
                    </td>
                    <td style={{ width: "50%" }}>
                      <strong>Fecha real de inicio de ejecución:</strong>{" "}
                      <span style={{ fontFamily: "var(--font-mono)" }}>
                        {record.monitoring.pir.actualExecutionStart}
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <strong>Primer desembolso:</strong>{" "}
                      {record.monitoring.pir.firstDisbursement}
                    </td>
                    <td>
                      <strong>Revisión de Medio Término (MTR):</strong> Prevista{" "}
                      <span style={{ fontFamily: "var(--font-mono)" }}>
                        {record.monitoring.pir.mtrPlannedDate}
                      </span>{" "}
                      · {documentLink(record.monitoring.pir.mtrActualDateAndReport, "IX. Monitoreo|mtr-informe")}
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <strong>Finalización operativa:</strong> Prevista{" "}
                      <span style={{ fontFamily: "var(--font-mono)" }}>
                        {record.monitoring.pir.operationalCompletionPlanned}
                      </span>{" "}
                      ({record.monitoring.pir.operationalCompletionActual})
                    </td>
                    <td>
                      <strong>Cierre / Evaluación final (TE):</strong>{" "}
                      <span style={{ fontFamily: "var(--font-mono)" }}>
                        {record.monitoring.pir.closurePlanned}
                      </span>{" "}
                      · {documentLink(record.monitoring.pir.terminalEvaluation, "IX. Monitoreo|evaluacion-final")}
                    </td>
                  </tr>
                </tbody>
              </table>

              <table className="apec-cell-table" style={{ marginBottom: "14px" }}>
                <thead>
                  <tr>
                    <th style={{ width: "120px" }}>PIR (documento)</th>
                    <th style={{ width: "115px" }}>Fecha</th>
                    <th>Observaciones / Calificación</th>
                  </tr>
                </thead>
                <tbody>
                  {record.monitoring.pir.pirDocuments.map((p, idx) => (
                    <tr key={idx}>
                      <td style={{ fontWeight: 600 }}>{documentLink(p.label, `IX. Monitoreo|pir|${idx}`)}</td>
                      <td style={{ fontFamily: "var(--font-mono)", fontSize: "11.5px" }}>
                        {p.date}
                        {editRecord(p.label,"IX. Monitoreo",p,[{key:"date",label:"Fecha",kind:"date"},{key:"summary",label:"Observaciones / calificación",kind:"multiline"}],v=>persistUpdate(prev=>({...prev,monitoring:{...prev.monitoring,pir:{...prev.monitoring.pir,pirDocuments:prev.monitoring.pir.pirDocuments.map((x,i)=>i===idx?{...x,...v}:x)}}}),"IX. Monitoreo",`Se actualizó ${p.label}.`))}
                      </td>
                      <td>{p.summary}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div style={{ fontWeight: 700, color: "var(--primary)", marginBottom: "4px" }}>
                B. Reportes financieros trimestrales
              </div>
              <table className="apec-cell-table" style={{ marginBottom: "14px" }}>
                <thead>
                  <tr>
                    <th>Reporte financiero</th>
                    <th style={{ width: "130px" }}>Período reportado</th>
                    <th style={{ width: "130px" }}>Fecha remisión GEF</th>
                    <th>Documento de remisión</th>
                  </tr>
                </thead>
                <tbody>
                  {record.monitoring.quarterlyFinancial.map((qf, idx) => (
                    <tr key={idx}>
                      <td>{documentLink(qf.reportLabel, `IX. Monitoreo|financiero|${idx}`)}</td>
                      <td style={{ fontFamily: "var(--font-mono)", fontSize: "11.5px" }}>
                        {qf.periodReported}{editRecord("reporte financiero","IX. Monitoreo",qf,[{key:"reportLabel",label:"Reporte"},{key:"periodReported",label:"Periodo"},{key:"agencySubmissionDate",label:"Fecha de remisión",kind:"date"},{key:"submissionDoc",label:"Documento de remisión"}],v=>persistUpdate(prev=>({...prev,monitoring:{...prev.monitoring,quarterlyFinancial:prev.monitoring.quarterlyFinancial.map((x,i)=>i===idx?{...x,...v}:x)}}),"IX. Monitoreo",`Se actualizó ${qf.reportLabel}.`))}
                      </td>
                      <td style={{ fontFamily: "var(--font-mono)", fontSize: "11.5px" }}>
                        {qf.agencySubmissionDate}
                      </td>
                      <td style={{ fontFamily: "var(--font-mono)", fontSize: "11.5px" }}>
                        {documentLink(qf.submissionDoc, `IX. Monitoreo|remision|${idx}`)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div style={{ fontWeight: 700, color: "var(--primary)", marginBottom: "4px" }}>
                C. Reporte trimestral de ejecución física y financiera (UO y OGCAI)
              </div>
              <table className="apec-cell-table" style={{ marginBottom: "14px" }}>
                <thead>
                  <tr>
                    <th style={{ width: "26%" }}>Información</th>
                    <th style={{ width: "14%" }}>Período</th>
                    <th>Problemas identificados y acciones adoptadas</th>
                    <th style={{ width: "26%" }}>Alertas que requieren atención</th>
                  </tr>
                </thead>
                <tbody>
                  {record.monitoring.quarterlyPhysicalFinancial.map((qpf, idx) => (
                    <tr key={idx}>
                      <td>{documentLink(qpf.reportLabel, `IX. Monitoreo|fisico|${idx}`)}</td>
                      <td style={{ fontFamily: "var(--font-mono)", fontSize: "11.5px" }}>
                        {qpf.periodReported}{editRecord("reporte físico y financiero","IX. Monitoreo",qpf,[{key:"reportLabel",label:"Reporte"},{key:"periodReported",label:"Periodo"},{key:"source",label:"Origen",options:["UO","OGCAI"]},{key:"issuesAndActions",label:"Asuntos y acciones",kind:"multiline"},{key:"alertsRequiringAttention",label:"Alertas",kind:"multiline"}],v=>persistUpdate(prev=>({...prev,monitoring:{...prev.monitoring,quarterlyPhysicalFinancial:prev.monitoring.quarterlyPhysicalFinancial.map((x,i)=>i===idx?{...x,...v}:x)}}),"IX. Monitoreo",`Se actualizó ${qpf.reportLabel}.`))}
                      </td>
                      <td>{qpf.issuesAndActions}</td>
                      <td>{qpf.alertsRequiringAttention}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <h4 className="execution-subsection">Checklist de reportes trimestrales por VM, DG y proyectos</h4>
              {(["VM", "DG", "Proyecto"] as const).map(level => <div key={level}>
                <strong>{level === "VM" ? "Viceministerios (VM)" : level === "DG" ? "Direcciones Generales (DG)" : "Proyectos"}</strong>
                <table className="apec-cell-table"><thead><tr><th>Unidad responsable</th><th>Trimestre</th><th>Reporte / evidencia</th><th>Recepción</th></tr></thead><tbody>
                  {(record.monitoring.quarterlyChecklist||[]).filter(item=>item.level===level).map(item=><tr key={item.id}>
                    <td>{item.unit}</td><td className="execution-mono">{item.period}</td>
                    <td>{documentLink(item.report,`IX. Monitoreo|checklist|${item.id}`)}</td>
                    <td><label><input type="checkbox" checked={item.received} disabled={!editing} onChange={e=>{
                      const received=e.target.checked;
                      persistUpdate(prev=>({...prev,monitoring:{...prev.monitoring,quarterlyChecklist:(prev.monitoring.quarterlyChecklist||[]).map(r=>r.id===item.id?{...r,received,receivedDate:received?todayISO():undefined}:r)}}),"IX. Monitoreo",`Reporte ${item.report} (${item.unit}, ${item.period}): ${received?"recibido":"pendiente"}.`);
                    }}/>{item.received?` Recibido ${item.receivedDate||""}`:" Pendiente"}</label></td>
                  </tr>)}
                  {!(record.monitoring.quarterlyChecklist||[]).some(item=>item.level===level) && <tr><td colSpan={4}>Sin reportes cargados.</td></tr>}
                </tbody></table>
              </div>)}
              {editing && !showQuarterlyForm && <button type="button" className="btn btn-secondary btn-sm" onClick={()=>setShowQuarterlyForm(true)}>+ Añadir reporte al checklist</button>}
              {editing && showQuarterlyForm && <form className="execution-form" onSubmit={e=>{
                e.preventDefault();const data=new FormData(e.currentTarget);const v=(name:string)=>String(data.get(name)||"").trim();
                if (!v("unit")||!v("period")||!v("report")) return;
                persistUpdate(prev=>({...prev,monitoring:{...prev.monitoring,quarterlyChecklist:[...(prev.monitoring.quarterlyChecklist||[]),{id:crypto.randomUUID(),level:v("level") as "VM"|"DG"|"Proyecto",unit:v("unit"),period:v("period"),report:v("report"),received:false}]}}),"IX. Monitoreo",`Se incorporó al checklist el reporte de ${v("level")} ${v("unit")}, periodo ${v("period")}.`);
                setShowQuarterlyForm(false);
              }}>
                <label>Organización<select name="level" className="execution-field"><option>VM</option><option>DG</option><option>Proyecto</option></select></label>
                <label>Unidad responsable<input className="execution-field" name="unit" required/></label>
                <label>Trimestre / año<input className="execution-field" name="period" placeholder="Ej. T3 2026" required/></label>
                <label>Nombre del reporte<input className="execution-field" name="report" required/></label>
                <div><button className="btn btn-primary btn-sm" type="submit">Añadir reporte</button><button className="btn btn-secondary btn-sm" type="button" onClick={()=>setShowQuarterlyForm(false)}>Cancelar</button></div>
              </form>}

              <div style={{ fontWeight: 700, color: "var(--primary)", marginBottom: "4px" }}>
                D. Revisión de Medio Término (MTR)
              </div>
              <table className="apec-cell-table" style={{ marginBottom: "14px" }}>
                <thead>
                  <tr>
                    <th style={{ width: "44%" }}>Hito / actividad</th>
                    <th style={{ width: "115px" }}>Fecha</th>
                    <th>Comentarios</th>
                  </tr>
                </thead>
                <tbody>
                  {record.monitoring.mtr.map((m, idx) => (
                    <tr key={idx}>
                      <td>{documentLink(m.milestone, `IX. Monitoreo|mtr|${idx}`)}</td>
                      <td style={{ fontFamily: "var(--font-mono)", fontSize: "11.5px" }}>
                        {m.dateOrStatus}
                      </td>
                      <td>{m.comments}{editRecord("hito de medio término","IX. Monitoreo",m,[{key:"milestone",label:"Hito"},{key:"dateOrStatus",label:"Fecha o estado"},{key:"comments",label:"Comentarios",kind:"multiline"}],v=>persistUpdate(prev=>({...prev,monitoring:{...prev.monitoring,mtr:prev.monitoring.mtr.map((x,i)=>i===idx?{...x,...v}:x)}}),"IX. Monitoreo",`Se actualizó ${m.milestone}.`))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div style={{ fontWeight: 700, color: "var(--primary)", marginBottom: "4px" }}>
                E. Evaluación final (Terminal Evaluation)
              </div>
              <table className="apec-cell-table">
                <thead>
                  <tr>
                    <th style={{ width: "44%" }}>Hito / actividad</th>
                    <th style={{ width: "115px" }}>Estado / fecha</th>
                    <th>Comentarios</th>
                  </tr>
                </thead>
                <tbody>
                  {record.monitoring.terminalEvaluation.map((te, idx) => (
                    <tr key={idx}>
                      <td>{documentLink(te.milestone, `IX. Monitoreo|te|${idx}`)}</td>
                      <td style={{ fontFamily: "var(--font-mono)", fontSize: "11.5px" }}>
                        {te.dateOrStatus}
                      </td>
                      <td>{te.comments}{editRecord("hito de evaluación final","IX. Monitoreo",te,[{key:"milestone",label:"Hito"},{key:"dateOrStatus",label:"Fecha o estado"},{key:"comments",label:"Comentarios",kind:"multiline"}],v=>persistUpdate(prev=>({...prev,monitoring:{...prev.monitoring,terminalEvaluation:prev.monitoring.terminalEvaluation.map((x,i)=>i===idx?{...x,...v}:x)}}),"IX. Monitoreo",`Se actualizó ${te.milestone}.`))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </td>
          </tr>

          {/* X. COMUNICACIONES E IDENTIDAD VISUAL */}
          <tr>
            <td className="apec-form-label">X. Comunicaciones e identidad visual</td>
            <td className="apec-form-val">
              <table className="apec-cell-table">
                <thead>
                  <tr>
                    <th style={{ width: "48%" }}>Documento</th>
                    <th>Comentarios</th>
                  </tr>
                </thead>
                <tbody>
                  {record.communications.map((c, idx) => (
                    <tr key={idx}>
                      <td>{documentLink(c.document, `X. Comunicaciones|${idx}`)}</td>
                      <td>{c.comments}{editRecord("registro de comunicaciones","X. Comunicaciones",c,[{key:"document",label:"Documento"},{key:"comments",label:"Comentarios",kind:"multiline"}],v=>persistUpdate(prev=>({...prev,communications:prev.communications.map((x,i)=>i===idx?{...x,...v}:x)}),"X. Comunicaciones",`Se actualizó ${c.document}.`))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </td>
          </tr>

          {/* XI. GESTIÓN DE RIESGOS */}
          <tr>
            <td className="apec-form-label">XI. Gestión de riesgos</td>
            <td className="apec-form-val">
              <table className="apec-cell-table">
                <tbody>
                  <tr>
                    <td style={{ width: "36%", fontWeight: 600 }}>
                      Plan de gestión de riesgos (Fecha aprobación)
                    </td>
                    <td style={{ fontFamily: "var(--font-mono)" }}>{editableValue(record.riskManagement.planApprovalDate,"XI. Gestión de riesgos","fecha de plan",v=>setRecord(prev=>({...prev,riskManagement:{...prev.riskManagement,planApprovalDate:v}})),"date")}</td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 600 }}>
                      Sumilla de principales riesgos o alertas
                    </td>
                    <td>{editableValue(record.riskManagement.mainRisksSummary,"XI. Gestión de riesgos","sumilla de riesgos",v=>setRecord(prev=>({...prev,riskManagement:{...prev.riskManagement,mainRisksSummary:v}})),"multiline")}</td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 600 }}>
                      Sumilla de principales respuestas a los riesgos o alertas
                    </td>
                    <td>{editableValue(record.riskManagement.riskResponsesSummary,"XI. Gestión de riesgos","respuesta a riesgos",v=>setRecord(prev=>({...prev,riskManagement:{...prev.riskManagement,riskResponsesSummary:v}})),"multiline")}</td>
                  </tr>
                </tbody>
              </table>
              <h4 className="execution-subsection">Historial de riesgos y alertas</h4>
              <table className="apec-cell-table"><thead><tr><th>Fecha</th><th>Riesgo o alerta</th><th>Respuesta y seguimiento</th><th>Estado</th></tr></thead><tbody>
                {(record.riskManagement.alertHistory||[]).map(entry=><tr key={entry.id}><td className="execution-mono">{entry.date}</td><td>{entry.riskOrAlert}</td><td>{entry.response}</td><td>{entry.status}</td></tr>)}
                {!(record.riskManagement.alertHistory?.length) && <tr><td colSpan={4}>No se registran alertas históricas.</td></tr>}
              </tbody></table>
              {editing && !showRiskHistoryForm && <button type="button" className="btn btn-secondary btn-sm" onClick={()=>setShowRiskHistoryForm(true)}>+ Registrar alerta histórica</button>}
              {editing && showRiskHistoryForm && <form className="execution-form" onSubmit={e=>{
                e.preventDefault();const form=new FormData(e.currentTarget);const v=(name:string)=>String(form.get(name)||"").trim();
                if (!v("date")||!v("risk")) return;
                persistUpdate(prev=>({...prev,riskManagement:{...prev.riskManagement,alertHistory:[...(prev.riskManagement.alertHistory||[]),{id:crypto.randomUUID(),date:v("date"),riskOrAlert:v("risk"),response:v("response"),status:v("status")}]}}),"XI. Gestión de riesgos",`Se registró alerta histórica de fecha ${v("date")}: ${v("risk")}.`);
                setShowRiskHistoryForm(false);
              }}>
                <label>Fecha del evento<input className="execution-field" type="date" name="date" required/></label>
                <label>Riesgo o alerta<textarea className="execution-field" name="risk" required/></label>
                <label>Respuesta adoptada<textarea className="execution-field" name="response"/></label>
                <label>Estado<select className="execution-field" name="status"><option>Pendiente</option><option>En proceso</option><option>Atendido</option></select></label>
                <div><button type="submit" className="btn btn-primary btn-sm">Registrar alerta</button><button type="button" className="btn btn-secondary btn-sm" onClick={()=>setShowRiskHistoryForm(false)}>Cancelar</button></div>
              </form>}
            </td>
          </tr>

          {/* XII. GESTIÓN DEL CONOCIMIENTO */}
          <tr>
            <td className="apec-form-label">XII. Gestión del conocimiento</td>
            <td className="apec-form-val">
              <table className="apec-cell-table">
                <tbody>
                  <tr>
                    <td style={{ width: "38%", fontWeight: 600 }}>
                      Plan de gestión de conocimiento (Fecha aprobación)
                    </td>
                    <td style={{ fontFamily: "var(--font-mono)" }}>
                      {record.knowledgeManagement.planApprovalDate}
                      {editRecord("gestión del conocimiento","XII. Gestión del conocimiento",record.knowledgeManagement,[{key:"planApprovalDate",label:"Fecha de aprobación",kind:"date"},{key:"lessonsLearnedSummary",label:"Lecciones aprendidas",kind:"multiline"},{key:"systematizationDoc",label:"Documento de sistematización"},{key:"exitStrategy",label:"Estrategia de salida",kind:"multiline"},{key:"minamSustainabilityCommitments",label:"Compromisos MINAM",kind:"multiline"},{key:"siniaLink",label:"Enlace SINIA"}],v=>persistUpdate(prev=>({...prev,knowledgeManagement:{...prev.knowledgeManagement,...v}}),"XII. Gestión del conocimiento","Se actualizaron los datos de gestión del conocimiento."))}
                    </td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 600 }}>
                      Sumilla de principales lecciones aprendidas y capacidades generadas
                    </td>
                    <td>{record.knowledgeManagement.lessonsLearnedSummary}</td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 600 }}>Documento de sistematización</td>
                    <td>{documentLink(record.knowledgeManagement.systematizationDoc, "XII. Gestión del conocimiento|sistematizacion")}</td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 600 }}>
                      Estrategia de salida a la finalización del proyecto
                    </td>
                    <td>{documentLink(record.knowledgeManagement.exitStrategy, "XII. Gestión del conocimiento|salida")}</td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 600 }}>
                      Compromisos del MINAM para aseguramiento de resultados / sostenibilidad
                    </td>
                    <td>{record.knowledgeManagement.minamSustainabilityCommitments}</td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 600 }}>
                      Enlace con Sistema Nacional de Información Ambiental (SINIA)
                    </td>
                    <td style={{ fontFamily: "var(--font-mono)", fontSize: "11.5px" }}>
                      {documentLink(record.knowledgeManagement.siniaLink, "XII. Gestión del conocimiento|sinia", record.knowledgeManagement.siniaLink)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </td>
          </tr>

          {/* XIII. CIERRE DEL PROYECTO */}
          <tr>
            <td className="apec-form-label">XIII. Cierre del proyecto</td>
            <td className="apec-form-val">
              <div
                style={{
                  fontSize: "11.5px",
                  color: "var(--ink-secondary)",
                  marginBottom: "6px",
                }}
              >
                Completar al finalizar la ejecución operativa y cuando el Comité Directivo
                apruebe el inicio del cierre administrativo y financiero.
              </div>
              <table className="apec-cell-table" style={{ marginBottom: "8px" }}>
                <thead>
                  <tr>
                    <th style={{ width: "54%" }}>Documento / aspecto</th>
                    <th>Comentarios</th>
                  </tr>
                </thead>
                <tbody>
                  {record.closure.items.map((item, idx) => (
                    <tr key={idx}>
                      <td>{documentLink(item.aspect, `XIII. Cierre|${idx}`)}</td>
                      <td>{item.comments}{editRecord("registro de cierre","XIII. Cierre",item,[{key:"aspect",label:"Documento o aspecto"},{key:"comments",label:"Comentarios",kind:"multiline"}],v=>persistUpdate(prev=>({...prev,closure:{...prev.closure,items:prev.closure.items.map((x,i)=>i===idx?{...x,...v}:x)}}),"XIII. Cierre",`Se actualizó ${item.aspect}.`))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </td>
          </tr>

          {/* ALERTAS O ASUNTOS PENDIENTES */}
          <tr>
            <td className="apec-form-label">Alertas o asuntos pendientes</td>
            <td className="apec-form-val">
              <table className="apec-cell-table" style={{ marginBottom: "8px" }}>
                <thead>
                  <tr>
                    <th style={{ width: "36px" }}>N.°</th>
                    <th>Alerta / Asunto pendiente</th>
                    <th>Decisión o acción requerida</th>
                    <th style={{ width: "16%" }}>Responsable</th>
                    <th style={{ width: "95px" }}>Plazo</th>
                    <th style={{ width: "90px" }}>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {record.alerts.map((al) => (
                    <tr key={al.id}>
                      <td style={{ fontFamily: "var(--font-mono)", fontWeight: 700 }}>
                        {al.number}
                      </td>
                      <td>{al.alertDescription}</td>
                      <td>{al.requiredAction}</td>
                      <td>{al.responsible}</td>
                      <td style={{ fontFamily: "var(--font-mono)", fontSize: "11.5px" }}>
                        {al.deadline}
                      </td>
                      <td>{al.status}{editRecord(`alerta N.° ${al.number}`,"Alertas",al,[{key:"alertDescription",label:"Alerta",kind:"multiline"},{key:"requiredAction",label:"Acción requerida",kind:"multiline"},{key:"responsible",label:"Responsable"},{key:"deadline",label:"Plazo",kind:"date"},{key:"status",label:"Estado",options:["Pendiente","En proceso","Atendido","N/A"]}],v=>persistUpdate(prev=>({...prev,alerts:prev.alerts.map(x=>x.id===al.id?{...x,...v}:x)}),"Alertas",`Se actualizó la alerta N.° ${al.number}.`))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {editing && (!showNewAlertForm ? (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setShowNewAlertForm(true)}
                >
                  <Plus size={13} />
                  <span>Agregar Alerta</span>
                </button>
              ) : (
                <form
                  onSubmit={handleAddAlert}
                  style={{
                    border: "1px solid #9bc2b1",
                    background: "#f8fbf9",
                    padding: "10px",
                  }}
                >
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: "8px",
                      marginBottom: "8px",
                    }}
                  >
                    <input
                      required
                      type="text"
                      placeholder="Alerta / asunto pendiente *"
                      value={newAlertDesc}
                      onChange={(e) => setNewAlertDesc(e.target.value)}
                      style={{
                        padding: "6px",
                        border: "1px solid var(--border-strong)",
                        fontSize: "12px",
                      }}
                    />
                    <input
                      type="text"
                      placeholder="Decisión o acción requerida"
                      value={newAlertAction}
                      onChange={(e) => setNewAlertAction(e.target.value)}
                      style={{
                        padding: "6px",
                        border: "1px solid var(--border-strong)",
                        fontSize: "12px",
                      }}
                    />
                    <input
                      type="text"
                      placeholder="Responsable"
                      value={newAlertResp}
                      onChange={(e) => setNewAlertResp(e.target.value)}
                      style={{
                        padding: "6px",
                        border: "1px solid var(--border-strong)",
                        fontSize: "12px",
                      }}
                    />
                    <input
                      type="date"
                      value={newAlertDeadline}
                      onChange={(e) => setNewAlertDeadline(e.target.value)}
                      style={{
                        padding: "6px",
                        border: "1px solid var(--border-strong)",
                        fontSize: "12px",
                      }}
                    />
                  </div>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button type="submit" className="btn btn-primary btn-sm">
                      Guardar alerta
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setShowNewAlertForm(false)}
                    >
                      Cancelar
                    </button>
                  </div>
                </form>
              ))}
            </td>
          </tr>

          {/* XIV. REGISTRO Y VALIDACIÓN DE LA FICHA + TRAZABILIDAD */}
          <tr>
            <td className="apec-form-label">XIV. Registro y validación de la ficha</td>
            <td className="apec-form-val">
              <table className="apec-cell-table" style={{ marginBottom: "10px" }}>
                <tbody>
                  <tr>
                    <td style={{ width: "55%" }}>
                      <strong>Elaborado por / cargo:</strong> {record.validation.preparedBy}{" "}
                      — {record.validation.preparedRole}
                    </td>
                    <td>
                      <strong>Fecha de elaboración:</strong>{" "}
                      <span style={{ fontFamily: "var(--font-mono)" }}>
                        {record.validation.preparedDate}
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <strong>Revisado por / cargo:</strong> {record.validation.reviewedBy} —{" "}
                      {record.validation.reviewedRole}
                    </td>
                    <td>
                      <strong>Fecha de revisión:</strong>{" "}
                      <span style={{ fontFamily: "var(--font-mono)" }}>
                        {record.validation.reviewedDate}
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={2}>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "12px",
                        }}
                      >
                        <div>
                          <strong>Firma / visto bueno:</strong>{" "}
                          {record.validation.approvalSignature}
                        </div>
                        {editing && <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() =>
                            persistUpdate(
                              (prev) => ({
                                ...prev,
                                validation: {
                                  ...prev.validation,
                                  reviewedDate: todayISO(),
                                  approvalSignature: `V°B° Digital: ${
                                    currentUser?.name || "OGCAI"
                                  } (${nowTimestamp()})`,
                                },
                              }),
                              "XIV. Registro y validación",
                              "Se otorgó V°B° institucional a la ficha de seguimiento."
                            )
                          }
                        >
                          <CheckCircle2 size={13} />
                          <span>Registrar V°B° Institucional</span>
                        </button>}
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>

              <div
                style={{
                  fontWeight: 700,
                  fontSize: "11.5px",
                  color: "var(--primary)",
                  marginBottom: "4px",
                }}
              >
                Bitácora cronológica de trazabilidad (historial inmutable):
              </div>
              <table className="apec-cell-table" style={{ marginBottom: "8px" }}>
                <thead>
                  <tr>
                    <th style={{ width: "145px" }}>Fecha y hora</th>
                    <th style={{ width: "24%" }}>Responsable y cargo</th>
                    <th style={{ width: "22%" }}>Sección</th>
                    <th>Registro de actualización</th>
                  </tr>
                </thead>
                <tbody>
                  {record.validation.auditTrail.map((entry, idx) => (
                    <tr key={idx}>
                      <td style={{ fontFamily: "var(--font-mono)", fontSize: "11px" }}>
                        {entry.timestamp}
                      </td>
                      <td>
                        {entry.user} ({entry.role})
                      </td>
                      <td>{entry.section}</td>
                      <td>{entry.action}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <p
                style={{
                  fontSize: "11.5px",
                  color: "var(--ink-secondary)",
                  margin: 0,
                  lineHeight: 1.45,
                  background: "var(--surface-alt)",
                  padding: "8px 10px",
                  border: "1px solid var(--border)",
                }}
              >
                <strong>Nota:</strong> La ficha organiza los aspectos previstos en el
                documento de referencia. Los campos “N/A” se utilizan cuando el aspecto no
                corresponde al proyecto. La ficha debe actualizarse conforme avance la
                ejecución. La información llenada no debe eliminarse; se conserva como
                historial cronológico, incluidos los controles integrados de cambios, con
                trazabilidad de responsable, cargo, fecha y evidencia documental.
              </p>
            </td>
          </tr>
        </tbody>
      </table>
      </fieldset>
      {fileEditor && <div className="modal-overlay"><div className="modal-content execution-context-dialog" role="dialog" aria-modal="true" aria-label="Gestionar archivo"><div className="modal-header"><h3>Gestionar archivo</h3></div><form className="execution-context-body" onSubmit={async e=>{
        e.preventDefault();const data=new FormData(e.currentTarget);const file=data.get("file");const url=String(data.get("url")||"").trim();const target=fileEditor;
        let attachment=target.attachment;
        if(file instanceof File&&file.size){if(file.type!=="application/pdf"||file.size>1024*1024){showToast("Seleccione un PDF de hasta 1 MB.",false);return;}
          try{const content=await new Promise<string>((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=reject;reader.readAsDataURL(file);});attachment={name:file.name,data:content};}catch{showToast("No se pudo leer el PDF.",false);return;}}
        if(url&&!/^https?:\/\//i.test(url)){showToast("Ingrese un enlace HTTP o HTTPS.",false);return;}
        if(!attachment&&!url){showToast("Adjunte un PDF o indique un enlace.",false);return;}
        persistUpdate(prev=>({...prev,documentAttachments:attachment?{...prev.documentAttachments,[target.key]:attachment}:prev.documentAttachments,documentLinks:{...prev.documentLinks,[target.key]:url},baseDocuments:target.baseIndex===undefined?prev.baseDocuments:prev.baseDocuments.map((d,i)=>i===target.baseIndex?{...d,attachment,documentUrl:url}:d)}),target.key.split("|")[0],`Se actualizó el archivo de ${target.label}.`);
        setFileEditor(null);
      }}><p><strong>{fileEditor.label}</strong></p>{fileEditor.attachment&&<p className="execution-file-current"><a href={fileEditor.attachment.data} download={fileEditor.attachment.name}>{fileEditor.attachment.name}</a></p>}<div className="execution-context-fields"><label className="execution-context-wide">{fileEditor.attachment?"Reemplazar PDF":"Adjuntar PDF"}<input className="execution-field" name="file" type="file" accept="application/pdf" aria-label={`Adjuntar PDF: ${fileEditor.label}`}/><small>PDF de hasta 1 MB</small></label><label className="execution-context-wide">Enlace al documento<input className="execution-field" name="url" type="url" defaultValue={fileEditor.url||""} placeholder="https://"/></label></div><div className="execution-context-footer"><small>Los cambios se guardan desde la ficha.</small><button type="button" className="btn btn-secondary" onClick={()=>setFileEditor(null)}>Cancelar</button><button type="submit" className="btn btn-primary">Aceptar archivo</button></div></form></div></div>}
      {documentPreview && <div className="modal-overlay" onClick={()=>setDocumentPreview(null)}><div className="modal-content" style={{width:"min(900px, 95vw)",maxWidth:"900px"}} onClick={e=>e.stopPropagation()}><div className="modal-header"><h3>{documentPreview.label}</h3><button type="button" className="btn btn-secondary btn-sm" onClick={()=>setDocumentPreview(null)}>Cerrar</button></div><div style={{padding:"16px"}}><p>{documentPreview.name}</p>{documentPreview.code && <p>Registro: {documentPreview.code}</p>}{documentPreview.data ? <><iframe title="Vista previa PDF" src={documentPreview.data} style={{width:"100%",height:"55vh",border:"1px solid var(--border)"}}/><a href={documentPreview.data} download={documentPreview.name}>Descargar PDF</a></> : <p>El expediente está registrado, pero todavía no dispone de un archivo digital vinculado.</p>}</div></div></div>}
    </div>
  );
};
