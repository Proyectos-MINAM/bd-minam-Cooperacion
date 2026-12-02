import React, { useState, useEffect } from "react";
import { ArrowLeft, Printer, Pencil } from "lucide-react";
import type { Project } from "../../projects/domain/Project";
import { useProjects } from "../../projects/application/ProjectsContext";
import { useAuth } from "../../auth/application/AuthContext";
import {
  loadExecutionRecord,
  saveExecutionRecord,
} from "../application/mockExecutionData";
import type { ProjectExecutionRecord } from "../domain/ExecutionRecord";
import { printExecutionTrackingSheet, executionReportSections, type ExecutionReportSection } from "./ExecutionPrintSheet";
import { ExecutionAddendumList } from "./ExecutionAddendumList";
import { ExecutionSectionEditor, sectionTitles, type SectionId } from "./ExecutionSectionEditor";
import { pirDocumentKey, addendumDocumentKey } from "../application/executionDocumentKeys";
interface ExecutionTrackingSheetProps {
  project: Project;
}
export const ExecutionTrackingSheet: React.FC<ExecutionTrackingSheetProps> = ({
  project,
}) => {
  const { selectProject, showToast } = useProjects();
  const { currentUser } = useAuth();
  const [record, setRecord] = useState<ProjectExecutionRecord>(() =>
    loadExecutionRecord(project)
  );
  const [activeSection, setActiveSection] = useState<SectionId | null>(null);
  const [reportSections, setReportSections] = useState<ExecutionReportSection[]>([...executionReportSections]);
  const [showPrintDialog, setShowPrintDialog] = useState(false);
  const [documentPreview, setDocumentPreview] = useState<{ label: string; name: string; data?: string; code?: string } | null>(null);

  useEffect(() => {
    setRecord(loadExecutionRecord(project));
    setActiveSection(null);
  }, [project]);
  const nowTimestamp = () => {
    const d = new Date();
    return new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Lima", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).format(d);
  };
  const todayISO = () => nowTimestamp().slice(0, 10);
  const documentLink = (label: string, key: string, explicitUrl?: string) => {
    const matchingDoc = project.docs.find(doc => typeof doc !== "string" && (doc.name === label || doc.codeSGD === label || doc.type.toLowerCase() === label.toLowerCase()));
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

  const saveSection = (next: ProjectExecutionRecord, actions: string[]) => {
    if (!currentUser || !activeSection || next.projectId !== project.id) return false;
    const timestamp = nowTimestamp();
    const section = activeSection === "Alertas" ? sectionTitles[activeSection] : activeSection + ". " + sectionTitles[activeSection];
    const updated = { ...next, validation: { ...next.validation, auditTrail: [...record.validation.auditTrail, ...actions.map(action => ({ timestamp, user: currentUser.name, role: currentUser.department || currentUser.role, section, action }))] } };
    try { saveExecutionRecord(updated); setRecord(updated); showToast("Sección guardada correctamente", true); return true; }
    catch { showToast("No se pudo guardar la sección. Revise el espacio disponible.", false); return false; }
  };

  const sectionEdit = (id: SectionId) => currentUser ? <button type="button" className="execution-section-pencil" aria-label={"Editar sección " + id + ": " + sectionTitles[id]} title={"Editar " + sectionTitles[id]} onClick={() => setActiveSection(id)}><Pencil size={15}/></button> : null;
  return (
    <div>
      {/* Barra de Herramientas idéntica a Ficha Técnica */}
      <div className="apec-toolbar">
        <span>Ficha de seguimiento</span>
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
      <fieldset className="execution-edit-scope">
      <table className="apec-form-table">
        <tbody>
          {/* I. ELEMENTOS PARA EL SEGUIMIENTO */}
          <tr>
            <td className="apec-form-label">{sectionEdit("I")}I. Elementos para el seguimiento</td>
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
                  {record.coreIndicators.map((item) => (
                    <tr key={item.code}>
                      <td>
                        <strong style={{ color: "var(--primary)" }}>{item.code}.</strong>{" "}
                        {item.componentOrIndicator}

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
            <td className="apec-form-label">{sectionEdit("II")}II. Documentos base</td>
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
                      <td>{doc.comments}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </td>
          </tr>
          {/* III. GOBERNANZA Y ORGANIZACIÓN */}
          <tr>
            <td className="apec-form-label">{sectionEdit("III")}III. Gobernanza y organización</td>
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
                    <td>{record.governance.steeringCommitteeMembers}<div>{documentLink("Comunicaciones de designación institucional", "III. Gobernanza|designacion")}</div></td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 600 }}>Presidente/a del Comité Directivo</td>
                    <td>{record.governance.committeeChair}</td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 600 }}>Fecha de última sesión</td>
                    <td style={{ fontFamily: "var(--font-mono)", fontSize: "11.5px" }}>
                      {record.governance.lastSessionDate}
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
                        {doc.date}
                      </td>
                      <td>{doc.comments}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <h4 className="execution-subsection">Historial de sesiones del Comité Directivo</h4>
              <table className="apec-cell-table"><thead><tr><th>Fecha efectiva de sesión</th><th>Agenda</th><th>Acta</th><th>Comentarios</th></tr></thead><tbody>
                {(record.governance.sessions || []).map(s=><tr key={s.id}>
                  <td className="execution-mono">{s.effectiveDate}</td>
                  <td>{documentLink(s.agenda,`III. Gobernanza|sesion|${s.id}|agenda`)}</td>
                  <td>{documentLink(s.minutes,`III. Gobernanza|sesion|${s.id}|acta`)}</td>
                  <td>{s.comments}</td>
                </tr>)}
                {!(record.governance.sessions?.length) && <tr><td colSpan={4}>Sin sesiones anteriores registradas.</td></tr>}
              </tbody></table>
              <h4 className="execution-subsection">Historial de adendas a convenios</h4>
              {(record.governance.agreementAddendums?.length || 0) > 0 && <table className="apec-cell-table"><thead><tr><th>N° / Fecha</th><th>Convenio</th><th>Adenda</th><th>Comentarios</th></tr></thead><tbody>
                {record.governance.agreementAddendums?.map(a=><tr key={a.id}>
                  <td>{a.number} · {a.approvalDate}</td><td>{a.agreement}</td>
                  <td>{documentLink(a.documentCode,`III. Gobernanza|adenda-convenio|${a.id}`)}</td><td>{a.comments}</td>
                </tr>)}
              </tbody></table>}
              {!record.governance.agreementAddendums?.length && <p>Sin adendas de convenios registradas.</p>}
            </td>
          </tr>
          {/* IV. INSTRUMENTOS DE PLANIFICACIÓN Y GESTIÓN */}
          <tr>
            <td className="apec-form-label">{sectionEdit("IV")}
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
            <td className="apec-form-label">{sectionEdit("V")}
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
                          )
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
                          {cc.currentStatus}
                        </td>
                        <td>
                          <><strong>Verificado por:</strong> {cc.verifiedBy} ({cc.verifierRole}) ·
                          Doc.:{" "}
                          <span style={{ fontFamily: "var(--font-mono)" }}>
                            {documentLink(cc.verificationDoc, `V. Control integrado de cambios|${cc.id}|verificacion`)}
                          </span></>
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
            </td>
          </tr>
          {/* VI. CONTRATACIÓN DEL PERSONAL DE LA UGP */}
          <tr>
            <td className="apec-form-label">{sectionEdit("VI")}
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
                      {(Boolean(staff.addendums?.length)) && <tr><td colSpan={3}><ExecutionAddendumList items={staff.addendums || []} renderLink={(label, url, id) => documentLink(label, addendumDocumentKey(`VI. Personal UGP|${staff.id}`, id), url)}/></td></tr>}
                    </tbody>
                  </table>
                ))
              )}
            </td>
          </tr>
          {/* VII. CONTRATACIÓN DE BIENES Y SERVICIOS */}
          <tr>
            <td className="apec-form-label">{sectionEdit("VII")}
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
                                    <td>{del.paymentStatus}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          )}
                        </td>
                      </tr>
                      {(Boolean(gs.addendums?.length)) && <tr><td colSpan={3}><ExecutionAddendumList items={gs.addendums || []} renderLink={(label, url, id) => documentLink(label, addendumDocumentKey(`VII. Bienes y servicios|${gs.id}`, id), url)}/></td></tr>}
                    </tbody>
                  </table>
                ))
              )}
            </td>
          </tr>
          {/* VIII. TALLER DE INICIO O DE INCEPCIÓN */}
          <tr>
            <td className="apec-form-label">{sectionEdit("VIII")}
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
            <td className="apec-form-label">{sectionEdit("IX")}IX. Monitoreo, reportes y evaluaciones</td>
            <td className="apec-form-val">
              <div style={{ fontWeight: 700, color: "var(--primary)", marginBottom: "4px" }}>
                A. Reportes anuales de ejecución (PIR)
              </div>
              <label className="execution-subsection" style={{display:"block",marginBottom:"8px"}}>Duración del proyecto (años):{" "}
                <strong>{record.monitoring.pir.durationYears || record.monitoring.pir.pirDocuments.length || 5} años</strong>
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
                  {record.monitoring.pir.pirDocuments.map(p => (
                    <tr key={p.label}>
                      <td style={{ fontWeight: 600 }}>{documentLink(p.label, pirDocumentKey(p.label))}</td>
                      <td style={{ fontFamily: "var(--font-mono)", fontSize: "11.5px" }}>
                        {p.date}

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
                        {qf.periodReported}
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
                        {qpf.periodReported}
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
                    <td><input type="checkbox" checked={item.received} disabled aria-label="Reporte recibido"/>{item.received ? " Recibido " + (item.receivedDate || "") : " Pendiente"}</td>
                  </tr>)}
                  {!(record.monitoring.quarterlyChecklist||[]).some(item=>item.level===level) && <tr><td colSpan={4}>Sin reportes cargados.</td></tr>}
                </tbody></table>
              </div>)}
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
                      <td>{m.comments}</td>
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
                    <th style={{ width: "115px" }}>Estado</th>
                    <th style={{ width: "115px" }}>Fecha</th>
                    <th>Comentarios</th>
                  </tr>
                </thead>
                <tbody>
                  {record.monitoring.terminalEvaluation.map((te, idx) => (
                    <tr key={idx}>
                      <td>{documentLink(te.milestone, `IX. Monitoreo|te|${idx}`)}</td>
                      <td>{te.status || "Pendiente"}</td>
                      <td style={{ fontFamily: "var(--font-mono)", fontSize: "11.5px" }}>
                        {te.dateOrStatus}
                      </td>
                      <td>{te.comments}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </td>
          </tr>
          {/* X. COMUNICACIONES E IDENTIDAD VISUAL */}
          <tr>
            <td className="apec-form-label">{sectionEdit("X")}X. Comunicaciones e identidad visual</td>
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
                      <td>{c.comments}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </td>
          </tr>
          {/* XI. GESTIÓN DE RIESGOS */}
          <tr>
            <td className="apec-form-label">{sectionEdit("XI")}XI. Gestión de riesgos</td>
            <td className="apec-form-val">
              <table className="apec-cell-table">
                <tbody>
                  <tr>
                    <td style={{ width: "36%", fontWeight: 600 }}>
                      Plan de gestión de riesgos (Fecha aprobación)
                    </td>
                    <td style={{ fontFamily: "var(--font-mono)" }}>{record.riskManagement.planApprovalDate}</td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 600 }}>
                      Sumilla de principales riesgos o alertas
                    </td>
                    <td>{record.riskManagement.mainRisksSummary}</td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 600 }}>
                      Sumilla de principales respuestas a los riesgos o alertas
                    </td>
                    <td>{record.riskManagement.riskResponsesSummary}</td>
                  </tr>
                </tbody>
              </table>
              <h4 className="execution-subsection">Historial de riesgos y alertas</h4>
              <table className="apec-cell-table"><thead><tr><th>Fecha</th><th>Riesgo o alerta</th><th>Respuesta y seguimiento</th><th>Estado</th></tr></thead><tbody>
                {(record.riskManagement.alertHistory||[]).map(entry=><tr key={entry.id}><td className="execution-mono">{entry.date}</td><td>{entry.riskOrAlert}</td><td>{entry.response}</td><td>{entry.status}</td></tr>)}
                {!(record.riskManagement.alertHistory?.length) && <tr><td colSpan={4}>No se registran alertas históricas.</td></tr>}
              </tbody></table>
            </td>
          </tr>
          {/* XII. GESTIÓN DEL CONOCIMIENTO */}
          <tr>
            <td className="apec-form-label">{sectionEdit("XII")}XII. Gestión del conocimiento</td>
            <td className="apec-form-val">
              <table className="apec-cell-table">
                <tbody>
                  <tr>
                    <td style={{ width: "38%", fontWeight: 600 }}>
                      Plan de gestión de conocimiento (Fecha aprobación)
                    </td>
                    <td style={{ fontFamily: "var(--font-mono)" }}>
                      {record.knowledgeManagement.planApprovalDate}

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
            <td className="apec-form-label">{sectionEdit("XIII")}XIII. Cierre del proyecto</td>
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
                      <td>{item.comments}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </td>
          </tr>
          {/* ALERTAS O ASUNTOS PENDIENTES */}
          <tr>
            <td className="apec-form-label">{sectionEdit("Alertas")}Alertas o asuntos pendientes</td>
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
                      <td>{al.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </td>
          </tr>
          {/* XIV. REGISTRO Y VALIDACIÓN DE LA FICHA + TRAZABILIDAD */}
          <tr>
            <td className="apec-form-label">{sectionEdit("XIV")}XIV. Registro y validación de la ficha</td>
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
      {activeSection && currentUser && <ExecutionSectionEditor key={activeSection} section={activeSection} record={record} startYear={Number((project.start || "2024").slice(0,4)) || 2024} actor={currentUser.name} today={todayISO()} onClose={() => setActiveSection(null)} onSave={saveSection}/>}
      {documentPreview && <div className="modal-overlay" onClick={()=>setDocumentPreview(null)}><div className="modal-content" style={{width:"min(900px, 95vw)",maxWidth:"900px"}} onClick={e=>e.stopPropagation()}><div className="modal-header"><h3>{documentPreview.label}</h3><button type="button" className="btn btn-secondary btn-sm" onClick={()=>setDocumentPreview(null)}>Cerrar</button></div><div style={{padding:"16px"}}><p>{documentPreview.name}</p>{documentPreview.code && <p>Registro: {documentPreview.code}</p>}{documentPreview.data ? <><iframe title="Vista previa PDF" src={documentPreview.data} style={{width:"100%",height:"55vh",border:"1px solid var(--border)"}}/><a href={documentPreview.data} download={documentPreview.name}>Descargar PDF</a></> : <p>El expediente está registrado, pero todavía no dispone de un archivo digital vinculado.</p>}</div></div></div>}
    </div>
  );
};
