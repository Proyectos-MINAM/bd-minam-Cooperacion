import {FormattedText} from "./FormattedText";
import {BulkEvidenceModal} from "./BulkEvidenceModal";
import {PrivatePdf} from "../../documents/presentation/PrivatePdf";
import React, { useState, useEffect } from "react";
import { ArrowLeft, Printer, Pencil } from "lucide-react";
import type { Project } from "../../projects/domain/Project";
import { useProjects } from "../../projects/application/ProjectsContext";
import { useAuth } from "../../auth/application/AuthContext";
import {readExecution,writeExecution} from "../application/remoteExecution";
import {buildDefaultExecutionRecord} from "../application/mockExecutionData";
import type { ProjectExecutionRecord } from "../domain/ExecutionRecord";
import { printExecutionTrackingSheet, executionReportSections, type ExecutionReportSection } from "./ExecutionPrintSheet";
import { ExecutionSectionEditor, sectionTitles, type SectionId } from "./ExecutionSectionEditor";
import { pirDocumentKey } from "../application/executionDocumentKeys";
import { visibleSectionLabel } from "../application/visibleSections";
import { closureCatalog, trackingCatalog, trackingValue } from "../application/ogcaiSheet";
import { ExecutionGovernanceView } from "./ExecutionGovernanceView";
import {FinancialExecutionTables} from "./FinancialExecutionTables";
interface ExecutionTrackingSheetProps {
  project: Project;
}
export const ExecutionTrackingSheet: React.FC<ExecutionTrackingSheetProps> = ({
  project,
}) => {
  const { selectProject, showToast } = useProjects();
  const { currentUser } = useAuth();
  const [record, setRecord] = useState<ProjectExecutionRecord>(() =>
    buildDefaultExecutionRecord(project)
  );
  const [bulkOpen,setBulkOpen]=useState(false);
  const [activeSection, setActiveSection] = useState<SectionId | null>(null);
  const [editFocus,setEditFocus]=useState<{key:string;label:string}|undefined>();
  const [reportSections, setReportSections] = useState<ExecutionReportSection[]>([...executionReportSections]);
  const [showPrintDialog, setShowPrintDialog] = useState(false);
  const [documentPreview, setDocumentPreview] = useState<{ label: string; name: string; data?: string; code?: string } | null>(null);

  const [revision,setRevision]=useState<number|null>(null);
  const [ready,setReady]=useState(false);
  const [loadError,setLoadError]=useState(false);
  useEffect(()=>{
    let live=true;setReady(false);setLoadError(false);setActiveSection(null);setBulkOpen(false);setDocumentPreview(null);setShowPrintDialog(false);setRevision(null);
    if(currentUser)readExecution(project).then(result=>{if(live){setRecord(result.record);setRevision(result.revision);setReady(true);}}).catch(()=>{if(live)setLoadError(true);});
    return()=>{live=false;};
  },[project.id,currentUser?.id,currentUser?.role]);
  const nowTimestamp = () => {
    const d = new Date();
    return new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Lima", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).format(d);
  };
  const todayISO = () => nowTimestamp().slice(0, 10);
  const projectDocument = (labels: string[]) => project.docs.find(doc => typeof doc !== "string" && labels.some(label=>!!label && (doc.name === label || doc.codeSGD === label || doc.type.toLowerCase() === label.toLowerCase())));
  const documentLink = (label: string, key: string, explicitUrl?: string, aliases: string[] = []) => {
    const matchingDoc = projectDocument([label,...aliases]);
    const candidate = record.documentLinks?.[key] || explicitUrl || (typeof matchingDoc === "object" ? matchingDoc.downloadUrl : undefined);
    const url = candidate && /^https?:\/\//i.test(candidate) ? candidate : undefined;
    const baseIndex = key.startsWith("II. Documentos base|") ? Number(key.split("|")[1]) : undefined;
    const attachment = (baseIndex !== undefined ? record.baseDocuments[baseIndex]?.attachment : undefined) || record.documentAttachments?.[key];
    return <span className="execution-document-link">
      {attachment ? <a href="#" onClick={e => { e.preventDefault(); setDocumentPreview({label, ...attachment}); }}>{label} · {attachment.name}</a> : url ? <a href={url} target="_blank" rel="noopener noreferrer">{label}</a> : typeof matchingDoc === "object" ? <a href="#" onClick={e => { e.preventDefault(); setDocumentPreview({ label, name: matchingDoc.name, code: matchingDoc.codeSGD }); }}>{label}</a> : <span>{label} <small>(sin archivo)</small></span>}
    </span>;
  };
  const printReport = (sections: ExecutionReportSection[]) => {
    if (!sections.length) return;
    if (!printExecutionTrackingSheet(project, record, sections)) { showToast("Permita las ventanas emergentes para generar el reporte.", false); return; }
    setShowPrintDialog(false);
  };

  const saveSection = async (next: ProjectExecutionRecord, actions: string[]) => {
    if (!ready || !currentUser || currentUser.role==="viewer" || !activeSection || next.projectId !== project.id) return false;
    const timestamp = nowTimestamp();
    const section = visibleSectionLabel(activeSection)+(editFocus?" · "+editFocus.label:"");
    const updated = { ...next, validation: { ...next.validation, auditTrail: [...record.validation.auditTrail, ...actions.map(action => ({ timestamp, user: currentUser.name, role: currentUser.department || currentUser.role, section, action }))] } };
    try { const saved=await writeExecution(updated,revision);setRevision(saved.revision); setRecord(saved.record); showToast("Sección guardada correctamente", true); return true; }
    catch { showToast("No se pudo guardar la sección. Verifique conexión, permisos o cambios simultáneos.", false); return false; }
  };

  const sectionEdit = (id: SectionId,focus?:string,label?:string) => currentUser && currentUser.role!=="viewer" && ready ? <button type="button" className="execution-section-pencil" aria-label={"Editar " + (label||visibleSectionLabel(id))} title={"Editar " + sectionTitles[id]} onClick={() => {setEditFocus(focus?{key:focus,label:label||focus}:undefined);setActiveSection(id);}}><Pencil size={15}/><span>{focus?"Editar":"Editar sección"}</span></button> : null;
  if(!currentUser)return null;
  if(!ready)return <div role="status">{loadError?"No se pudo cargar el seguimiento. Vuelva a abrir la ficha.":"Cargando seguimiento…"}</div>;
  return (
    <div>
      {/* Barra de Herramientas idéntica a Ficha Técnica */}
      <div className="apec-toolbar">
        <span>Ficha de seguimiento</span>{currentUser.role==="admin_ogcai"&&<><span className="apec-toolbar-sep">|</span><button type="button" className="apec-toolbar-link" onClick={()=>setBulkOpen(true)}>Carga masiva de evidencias</button></>}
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
          onClick={() => selectProject(null)}
        >
          <ArrowLeft size={13} />
          <span>Volver</span>
        </button>
      </div>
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
              {executionReportSections.map(section => <label key={section}><input type="checkbox" value={section} checked={reportSections.includes(section)} onChange={e => { const checked = e.target.checked; setReportSections(prev => checked ? [...prev, section] : prev.filter(s => s !== section)); }}/>{visibleSectionLabel(section)}</label>)}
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
      <fieldset className="execution-edit-scope">
      <table className="apec-form-table">
        <tbody>
          {/* I. ELEMENTOS PARA EL SEGUIMIENTO */}
          <tr>
            <td colSpan={2} className="apec-form-val execution-full-section">
              <div className="execution-horizontal-heading"><h3>{visibleSectionLabel("I")}</h3>{sectionEdit("I")}</div>
              <table className="apec-cell-table">
                <thead>
                  <tr>
                    <th style={{ width: "21%" }}>Componente / Core Indicators FMAM</th>
                    <th style={{ width: "29%" }}>Indicadores y metas</th>
                    <th style={{ width: "35%" }}>Resultados</th>
                    <th style={{ width: "15%" }}>Evidencia (archivo o enlace)</th>
                  </tr>
                </thead>
                <tbody>
                  {record.coreIndicators.map((item,i) => (
                    <tr key={item.code}>
                      <td>
                        <strong style={{ color: "var(--primary)" }}>{item.code}.</strong>{" "}
                        {item.componentOrIndicator}<div>{sectionEdit("I","row:"+i,item.componentOrIndicator)}</div>

                      </td>
                      <td style={{whiteSpace:"pre-wrap",verticalAlign:"top"}}>{<FormattedText value={item.targets}/>}</td>
                      <td style={{whiteSpace:"pre-wrap",verticalAlign:"top"}}>{<FormattedText value={item.results}/>}</td>
                      <td style={{overflowWrap:"anywhere",verticalAlign:"top"}}>{documentLink(`Evidencia ${item.code}`,`I. Indicadores|${item.code}|evidencia`)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </td>
          </tr>
          {/* III. GOBERNANZA Y ORGANIZACIÓN */}
          <tr><td colSpan={2} className="apec-form-val execution-full-section">
            <ExecutionGovernanceView governance={record.governance} edit={sectionEdit("III")} editCommittee={(kind,label)=>sectionEdit("III",kind,label)} document={documentLink}/>
          </td></tr>
          {/* II. DOCUMENTOS BASE */}
          <tr>
            <td colSpan={2} className="apec-form-val execution-full-section">
              <table className="apec-cell-table execution-base-documents">
                <thead>
                  <tr>
                    <th style={{ width: "48%" }}>{visibleSectionLabel("II")}</th>
                    <th style={{ width: "115px" }}>Fecha</th>
                    <th><div className="execution-base-heading">Comentarios{sectionEdit("II")}</div></th>
                  </tr>
                </thead>
                <tbody>
                  {record.baseDocuments.map((doc, idx) => (
                    <tr key={idx}>
                      <td><strong>{idx + 1}. </strong>{documentLink(doc.document, `II. Documentos base|${idx}`, doc.documentUrl, [doc.legacyTitle || ""])}<div>{sectionEdit("II","row:"+idx,doc.document)}</div></td>
                      <td
                        style={{
                          fontFamily: "var(--font-mono)",
                          fontSize: "11.5px",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {doc.date}
                      </td>
                      <td>{<FormattedText value={doc.comments}/>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </td>
          </tr>
          {/* IV. DOCUMENTOS DE PLANIFICACIÓN Y GESTIÓN */}
          <tr>
            <td colSpan={2} className="apec-form-val execution-full-section">
              <table className="apec-cell-table execution-planning-documents">
                <thead>
                  <tr>
                    <th style={{ width: "37%" }} rowSpan={2}>{visibleSectionLabel("IV")}</th>
                    <th colSpan={2}>Fecha de aprobación</th>
                    <th rowSpan={2}><div className="execution-base-heading">Sumilla{sectionEdit("IV")}</div></th>
                  </tr>
                  <tr>
                    <th style={{width:"18%"}}>Por Director Nacional del Proyecto</th>
                    <th style={{width:"18%"}}>Por Comité Directivo</th>
                  </tr>
                </thead>
                <tbody>
                  {record.planningInstruments.map((inst, idx) => (
                    <tr key={idx}>
                      <td><strong>{idx + 1}. </strong>{inst.instrument}<div>{sectionEdit("IV","row:"+idx,inst.instrument)}</div></td>
                      <td className="execution-mono">{inst.directorApprovalDate || "Pendiente"}</td>
                      <td className="execution-mono">{inst.committeeApprovalDate || "Pendiente"}</td>
                      <td>{idx===11&&<strong>Alertas: </strong>}{<FormattedText value={inst.comments || "—"}/>}{(record.documentLinks?.[`IV. Planificación|${idx}`] || record.documentAttachments?.[`IV. Planificación|${idx}`] || projectDocument([inst.instrument,inst.legacyTitle || ""])) && <div>{documentLink("Documento de respaldo", `IV. Planificación|${idx}`, undefined, [inst.instrument,inst.legacyTitle || ""])}</div>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </td>
          </tr>
          {/* V. TALLER DE INCEPCIÓN */}
          <tr><td colSpan={2} className="apec-form-val execution-full-section">
            <table className="apec-cell-table execution-project-milestones"><thead><tr>
              <th>{visibleSectionLabel("VIII")}</th><th style={{width:"115px"}}>Fecha</th><th><div className="execution-base-heading">Sumilla{sectionEdit("VIII")}</div></th>
            </tr></thead><tbody>{record.inceptionWorkshop.map((row,i)=><tr key={i}>
              <td><strong>{i+1}. </strong>{documentLink(row.aspect,row.evidenceKey||"VIII. Taller de inicio|"+i)}<div>{sectionEdit("VIII","row:"+i,row.aspect)}</div></td><td>{row.date}</td><td>{<FormattedText value={row.comment}/>}</td>
            </tr>)}</tbody></table>
          </td></tr>
          <tr><td colSpan={2} className="apec-form-val execution-full-section">
            <div className="execution-horizontal-heading"><h3>{visibleSectionLabel("IX")}</h3>{sectionEdit("IX")}</div>
            <div className="execution-subheading"><h4>A. Reportes anuales de ejecución (PIR) y Evaluaciones externas</h4>{sectionEdit("IX","pir","A. Reportes anuales de ejecución (PIR) y Evaluaciones externas")}</div>
            <table className="apec-cell-table execution-tracking-catalog"><thead><tr><th>Información</th><th>Dato / evidencia</th><th>Comentarios</th></tr></thead><tbody>
              {trackingCatalog.map(row=><tr key={row.id}><td>{row.id}. {row.label}</td><td>{"key" in row?documentLink(trackingValue(record.monitoring.pir,row.field),row.key):trackingValue(record.monitoring.pir,row.field)}</td><td>{<FormattedText value={record.monitoring.pir.trackingComments?.[row.id]||""}/>}</td></tr>)}
            </tbody></table>
            <p>Duración del proyecto: {record.monitoring.pir.durationYears ? record.monitoring.pir.durationYears+" años" : "Pendiente"}{record.monitoring.pir.pirDocuments.length>0 ? " · "+Math.max(0,record.monitoring.pir.pirDocuments.length-1)+" PIR y un informe final" : " · Períodos pendientes de definición"}</p>
            <table className="apec-cell-table"><thead><tr><th>PIR (documento)</th><th>Fecha</th><th>Observaciones / Calificación</th></tr></thead><tbody>
              {!record.monitoring.pir.pirDocuments.length&&<tr><td colSpan={3}>Pendiente de definir año y duración</td></tr>}{record.monitoring.pir.pirDocuments.map(p=><tr key={p.label}><td>{documentLink(p.label,pirDocumentKey(p.label))}</td><td>{p.date}</td><td>{<FormattedText value={p.summary}/>}</td></tr>)}
            </tbody></table>
            <div className="execution-subheading"><h4>B. Ejecución financiera trimestral</h4>{sectionEdit("IX","financial","B. Ejecución financiera trimestral")}</div>
            <FinancialExecutionTables kind="financial" years={record.monitoring.financialExecution||[]} document={(key,label)=>documentLink(label,key)}/>
            <div className="execution-subheading"><h4>C. Ejecución física y logros obtenidos</h4>{sectionEdit("IX","physical","C. Ejecución física y logros obtenidos")}</div>
            <FinancialExecutionTables kind="physical" years={record.monitoring.financialExecution||[]} document={(key,label)=>documentLink(label,key)}/>
            <details><summary>Reportes financieros y físicos históricos</summary>
            <h4>Reportes financieros anteriores</h4>
            <table className="apec-cell-table execution-financial-reports"><thead><tr><th>Información</th><th>Período reportado</th><th>Fecha de remisión del reporte a la Agencia implementadora FMAM</th></tr></thead><tbody>
              {record.monitoring.quarterlyFinancial.map((q,i)=><tr key={i}><td>{documentLink(q.reportLabel,"IX. Monitoreo|financiero|"+i)}</td><td>{q.periodReported}</td><td>{q.agencySubmissionDate}<div>{documentLink(q.submissionDoc||"Documento de remisión","IX. Monitoreo|remision|"+i)}</div></td></tr>)}
            </tbody></table>
            <h4>Reportes físicos y financieros anteriores</h4>
            {(["UO","OGCAI"] as const).map(source=><div key={source}><h4>{source==="UO"?"Reportes de ejecución":"Informe consolidado OGCAI"}</h4>
              <table className="apec-cell-table execution-physical-reports"><thead><tr><th>Documento</th><th>Período reportado</th><th>Problemas identificados y Alertas</th></tr></thead><tbody>
                {record.monitoring.quarterlyPhysicalFinancial.filter(q=>q.source===source).map(q=><tr key={q.evidenceKey}><td>{documentLink(q.reportLabel,q.evidenceKey||"")}</td><td>{q.periodReported}</td><td>{<FormattedText value={q.issuesAndActions}/>}<div>{<FormattedText value={q.alertsRequiringAttention}/>}</div></td></tr>)}
              </tbody></table></div>)}
            </details>
            <details><summary>Alertas y seguimiento histórico</summary>{sectionEdit("IX","alerts","Alertas y seguimiento")}<FormattedText value={record.riskManagement.mainRisksSummary}/><FormattedText value={record.riskManagement.riskResponsesSummary}/>
              <table className="apec-cell-table"><thead><tr><th>Alerta</th><th>Acción</th><th>Responsable</th><th>Plazo</th><th>Estado</th></tr></thead><tbody>{record.alerts.map(a=><tr key={a.id}><td>{<FormattedText value={a.alertDescription}/>}</td><td>{<FormattedText value={a.requiredAction}/>}</td><td>{a.responsible}</td><td>{a.deadline}</td><td>{a.status}</td></tr>)}</tbody></table>
              {(record.riskManagement.alertHistory||[]).map(a=><p key={a.id}>{a.date} · {a.riskOrAlert} · {a.response} · {a.status}</p>)}
            </details>
          </td></tr>
          <tr><td colSpan={2} className="apec-form-val execution-full-section">
            <table className="apec-cell-table execution-closure-catalog"><thead><tr><th>{visibleSectionLabel("XIII")}</th><th><div className="execution-base-heading">Sumilla{sectionEdit("XIII")}</div></th></tr></thead><tbody>
              {record.closure.items.map((item,i)=><tr key={i}><td>{closureCatalog[i]?.[0]}. {documentLink(item.aspect,item.evidenceKey||"XIII. Cierre|"+i)}<div>{sectionEdit("XIII","row:"+i,item.aspect)}</div></td><td>{["2","3"].includes(closureCatalog[i]?.[0])&&<div>{item.date||"Pendiente"}</div>}{<FormattedText value={item.comments}/>}</td></tr>)}
            </tbody></table>
          </td></tr>
          <tr><td colSpan={2} className="apec-form-val execution-full-section">
            <div className="execution-horizontal-heading"><h3>{visibleSectionLabel("XIV")}</h3>{sectionEdit("XIV")}</div>
            <table className="apec-cell-table execution-validation-catalog"><thead><tr><th>Dato</th><th>Información</th><th>Comentarios</th></tr></thead><tbody>
              <tr><td>Elaborado por<div>{sectionEdit("XIV","prepared","Elaboración")}</div></td><td>{record.validation.preparedBy}</td><td rowSpan={4}>{<FormattedText value={record.validation.preparedComments}/>}</td></tr>
              <tr><td>Cargo</td><td>{record.validation.preparedRole}</td></tr><tr><td>Fecha</td><td>{record.validation.preparedDate}</td></tr>
              <tr><td>Firma digital</td><td>{documentLink("Documento firmado — elaboración","XIV. Validación|firma-elaboracion")}</td></tr>
              <tr><td>Revisado por<div>{sectionEdit("XIV","reviewed","Revisión")}</div></td><td>{record.validation.reviewedBy}</td><td rowSpan={4}>{<FormattedText value={record.validation.reviewedComments}/>}</td></tr>
              <tr><td>Cargo</td><td>{record.validation.reviewedRole}</td></tr><tr><td>Fecha</td><td>{record.validation.reviewedDate}</td></tr>
              <tr><td>Firma digital</td><td>{documentLink("Documento firmado — revisión","XIV. Validación|firma-revision")}</td></tr>
            </tbody></table>
              <div
                style={{
                  fontWeight: 700,
                  fontSize: "11.5px",
                  color: "var(--primary)",
                  marginBottom: "4px",
                }}
              >
                Bitácora de seguimiento:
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
      {bulkOpen&&currentUser.role==="admin_ogcai"&&<BulkEvidenceModal record={record} revision={revision} onClose={()=>setBulkOpen(false)} onSaved={(r,v)=>{setRecord(r);setRevision(v);}}/>}
      {activeSection && currentUser && currentUser.role!=="viewer" && <ExecutionSectionEditor key={activeSection+":"+(editFocus?.key||"all")} section={activeSection} focus={editFocus?.key} focusLabel={editFocus?.label} record={record} startYear={Number((project.start || "").slice(0,4)) || 0} actor={currentUser.name} today={todayISO()} onClose={() => setActiveSection(null)} onSave={saveSection}/>}
      {documentPreview && <div className="modal-overlay pdf-viewer-overlay" onClick={()=>setDocumentPreview(null)}><div className="modal-content pdf-viewer-dialog" role="dialog" aria-modal="true" aria-label={documentPreview.label} onClick={e=>e.stopPropagation()}><div className="modal-header"><h3>{documentPreview.label}</h3><button type="button" className="btn btn-secondary btn-sm" onClick={()=>setDocumentPreview(null)}>Cerrar</button></div><div className="pdf-viewer-body"><p className="pdf-viewer-filename">{documentPreview.name}</p>{documentPreview.code && <p>Registro: {documentPreview.code}</p>}{documentPreview.data ? <PrivatePdf data={documentPreview.data} name={documentPreview.name} preview/> : <p>El expediente está registrado, pero todavía no dispone de un archivo digital vinculado.</p>}</div></div></div>}
    </div>
  );
};
