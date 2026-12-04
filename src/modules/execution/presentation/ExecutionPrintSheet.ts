import type { Project } from "../../projects/domain/Project";
import { formatGefCycleWithPeriod } from "../../projects/domain/GefPhases";
import type { ProjectExecutionRecord, ContractAddendum } from "../domain/ExecutionRecord";
import { addendumDocumentKey } from "../application/executionDocumentKeys";

export const executionReportSections = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "Alertas", "XIV"] as const;
export type ExecutionReportSection = typeof executionReportSections[number];

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, c => ({"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"}[c] || c));
function escapeValues<T>(value: T): T {
  if (typeof value === "string") return escapeHtml(value) as T;
  if (Array.isArray(value)) return value.map(escapeValues) as T;
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k,v]) => [k, escapeValues(v)])) as T;
  return value;
}
const addendumRows = (items: ContractAddendum[] | undefined, links: Record<string,string> | undefined, prefix: string) => (items || []).map(a => `<tr><td colspan="3"><strong>Adenda N° ${a.number} — ${a.type}</strong> · ${a.approvalDate}<br>Documento: ${a.documentCode}<br>${a.description}${a.newEndDate ? `<br>Nueva fecha de término: ${a.newEndDate}` : ""}${a.additionalAmount ? `<br>Monto adicional: ${a.additionalAmount}` : ""}${links?.[addendumDocumentKey(prefix,a.id)] || a.documentUrl ? `<br>Enlace: ${links?.[addendumDocumentKey(prefix,a.id)] || a.documentUrl}` : ""}</td></tr>`).join("");

export function printExecutionTrackingSheet(project: Project, record: ProjectExecutionRecord, sections: readonly ExecutionReportSection[] = executionReportSections): boolean {
  if (!sections.length) return false;
  project = escapeValues(project);
  record = escapeValues(record);
  const logoUrl = `${window.location.origin}/assets/logo-minam.png`;
  const today = new Date().toLocaleDateString("es-PE", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });

  let printWindow: Window | null = null;
  try {
    printWindow = window.open("", "_blank", "width=980,height=950");
  } catch (e) {
    console.warn("Ventana emergente bloqueada, imprimiendo directamente", e);
  }

  if (!printWindow) {
    return false;
  }
  printWindow.opener = null;

  const changeControlsHtml =
    record.changeControls.length === 0
      ? `<p style="margin:0; color:#64748b;">Sin solicitudes de control de cambio registradas hasta la fecha.</p>`
      : record.changeControls
          .map(
            (cc) => `
          <table class="apec-cell-table" style="margin-bottom: 8px;">
            <thead>
              <tr>
                <th colspan="2">Control de cambio ${cc.number} — Estado actual: ${cc.currentStatus} (${cc.statusDate})</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style="width:50%;"><strong>Descripción y justificación:</strong><br>${cc.descriptionAndJustification}</td>
                <td style="width:50%;"><strong>Impacto del cambio:</strong><br>${cc.impact}</td>
              </tr>
              <tr>
                <td>
                  <strong>Solicitud de cambio:</strong><br>
                  Solicitante: ${cc.requesterName} (${cc.requesterRole})<br>
                  Fecha: <span class="mono">${cc.requestDate}</span> · Doc.: <span class="mono">${cc.requestDoc}</span>
                </td>
                <td>
                  <strong>Aprobación del cambio:</strong><br>
                  Aprobado por: ${cc.approverName} (${cc.approverRole})<br>
                  Fecha: <span class="mono">${cc.approvalDate}</span> · Doc.: <span class="mono">${cc.approvalDoc}</span>
                </td>
              </tr>
              <tr>
                <td colspan="2">
                  <strong>Verificación:</strong> ${cc.verifiedBy} (${cc.verifierRole}) · Doc.: <span class="mono">${cc.verificationDoc}</span>
                </td>
              </tr>
              <tr><td colspan="2"><strong>Historial individual de cambios</strong><br>
                ${record.validation.auditTrail.filter(entry=>entry.section.includes("Control") && entry.action.includes(`Control de cambio N° ${cc.number}:`)).map(entry=>`<div><span class="mono">${entry.timestamp}</span> · ${entry.user} (${entry.role}) — ${entry.action}</div>`).join("") || "Sin movimientos específicos registrados"}
              </td></tr>
            </tbody>
          </table>`
          )
          .join("");

  const ugpHtml =
    record.ugpStaff.length === 0
      ? `<p style="margin:0; color:#64748b;">Sin contrataciones de personal UGP registradas aún.</p>`
      : record.ugpStaff
          .map(
            (s, i) => `
          <table class="apec-cell-table" style="margin-bottom: 8px;">
            <thead>
              <tr>
                <th style="width:45%;">Personal UGP N° ${i + 1}: ${s.positionTitle}</th>
                <th style="width:18%;">Fecha</th>
                <th>Comentarios</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>TDR aprobados por DNP</td><td class="mono">${s.tdrDnpDate}</td><td>${s.tdrDnpComments}</td></tr>
              <tr><td>TDR validado por PFO GEF</td><td class="mono">${s.tdrPfoValidationDate}</td><td>${s.tdrPfoComments}</td></tr>
              <tr><td>Designación del Comité evaluador</td><td class="mono">${s.evalCommitteeDate}</td><td>${s.evalCommitteeComments}</td></tr>
              <tr><td>Bases aprobadas</td><td class="mono">${s.basesApprovedDate}</td><td>${s.basesApprovedComments}</td></tr>
              <tr><td>Publicación de la convocatoria</td><td class="mono">${s.callPublishedDate}</td><td>${s.callPublishedComments}</td></tr>
              <tr><td>Evaluación y resultado final (Informe)</td><td class="mono">${s.evalReportDate}</td><td>${s.evalReportComments}</td></tr>
              <tr><td>Publicación de resultados</td><td class="mono">${s.resultsPublishedDate}</td><td>${s.resultsPublishedComments}</td></tr>
              <tr><td>Contratante / Contrato</td><td class="mono">${s.contractNumberAndDate}</td><td>${s.contractingEntity}</td></tr>
              <tr><td>Contratado</td><td class="mono">${s.contractStartDate} al ${s.contractEndDate}</td><td><strong>${s.contractedPerson}</strong> — ${s.comments}</td></tr>
              ${addendumRows(s.addendums, record.documentLinks, `VI. Personal UGP|${s.id}`)}
            </tbody>
          </table>`
          )
          .join("");

  const goodsHtml =
    record.goodsAndServices.length === 0
      ? `<p style="margin:0; color:#64748b;">Sin contrataciones de bienes o servicios registradas aún.</p>`
      : record.goodsAndServices
          .map(
            (g, i) => `
          <table class="apec-cell-table" style="margin-bottom: 8px;">
            <thead>
              <tr>
                <th colspan="3">Contratación N° ${i + 1} (${g.serviceType}): ${g.serviceName}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style="width:36%;"><strong>TDR aprobado por DNP:</strong> <span class="mono">${g.tdrDnpDate}</span></td>
                <td style="width:32%;"><strong>Validado por ${g.tdrViceministry}:</strong> <span class="mono">${g.tdrViceministryDate}</span></td>
                <td><strong>Registro OGCAI:</strong> <span class="mono">${g.tdrOgcaiDate}</span></td>
              </tr>
              <tr>
                <td><strong>Supervisión:</strong> ${g.supervisionUnit} (${g.supervisorName} — ${g.supervisorRole})</td>
                <td><strong>Contratante / Contrato:</strong> ${g.contractingEntity} · <span class="mono">${g.contractDoc}</span></td>
                <td><strong>Contratado:</strong> ${g.contractedSupplier} (<span class="mono">${g.contractStartDate}</span> – <span class="mono">${g.contractEndDate}</span>)</td>
              </tr>
              <tr>
                <td><strong>Lugar y Modalidad:</strong> ${g.serviceLocation} — ${g.modality}</td>
                <td><strong>Comprobantes SUNAT:</strong> ${g.receiptType} (${g.sunatValidation})</td>
                <td><strong>Custodia:</strong> ${g.custodyUnit}</td>
              </tr>
              <tr>
                <td colspan="3">
                  <strong>Entregables, Firmas Digitales y Conformidad de Pago:</strong>
                  <table class="apec-cell-table" style="margin-top:4px;">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Entregable y Plazo</th>
                        <th>Aprobación y Firma Digital</th>
                        <th>Conformidad / Pago</th>
                        <th>Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${g.deliverables
                        .map(
                          (d) => `
                        <tr>
                          <td class="mono">${d.number}</td>
                          <td>${d.description}<br><span class="mono">${d.deadline}</span></td>
                          <td>${d.approvedBy} (<span class="mono">${d.approvalDoc}</span>)<br><span class="mono">${d.digitalSignatureVerification}</span></td>
                          <td>${d.paymentRequestedBy} (<span class="mono">${d.paymentRequestDoc}</span>) — <strong class="mono">${d.amount}</strong><br><span class="mono">${d.paymentSignatureVerification}</span></td>
                          <td>${d.paymentStatus}</td>
                        </tr>`
                        )
                        .join("")}
                    </tbody>
                  </table>
                </td>
              </tr>
              ${addendumRows(g.addendums, record.documentLinks, `VII. Bienes y servicios|${g.id}`)}
            </tbody>
          </table>`
          )
          .join("");

  const html = `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="utf-8">
      <title>Seguimiento de Ejecución GEF - ${project.id}</title>
      <style>
        @page { size: A4 portrait; margin: 10mm 12mm; }
        * { box-sizing: border-box; }
        body {
          font-family: 'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif;
          color: #0f172a;
          font-size: 11px;
          line-height: 1.4;
          margin: 0;
          padding: 14px 18px;
          background: #fff;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        .mono { font-family: 'JetBrains Mono', monospace; font-size: 10.5px; }
        .no-print {
          display: flex; justify-content: space-between; align-items: center;
          background: #005a36; color: #fff; padding: 8px 14px; border-radius: 6px; margin-bottom: 12px;
        }
        .no-print button {
          border: none; border-radius: 4px; padding: 6px 12px; font-weight: 700; cursor: pointer; font-size: 11.5px;
        }
        @media print { .no-print { display: none !important; } body { padding: 0; } }
        .peru-topbar { height: 4px; background: linear-gradient(90deg, #b91c1c 33%, #ffffff 33%, #ffffff 66%, #b91c1c 66%); border-bottom: 1px solid #cbd5e1; margin-bottom: 10px; }
        .header-print {
          display: flex; justify-content: space-between; align-items: center;
          border-bottom: 2px solid #005a36; padding-bottom: 8px; margin-bottom: 10px;
        }
        .header-brand { display: flex; align-items: center; gap: 10px; }
        .header-brand img { height: 38px; }
        .header-brand h1 { font-size: 12.5px; margin: 0; color: #005a36; }
        .header-brand span { font-size: 10px; color: #475569; font-weight: 600; }
        .apec-summary-table, .apec-form-table, .apec-cell-table {
          width: 100%; border-collapse: collapse; margin-bottom: 10px;
        }
        .apec-summary-table th, .apec-summary-table td {
          border: 1px solid #9bc2b1; padding: 5px 8px; background: #f0f7f3;
        }
        .apec-summary-table th { color: #143e37; text-align: left; }
        .apec-form-table td.apec-form-label {
          background: #f2f8f5; font-weight: 700; color: #143e37; width: 24%;
          border: 1px solid #bcdacb; padding: 6px 8px; vertical-align: top;
        }
        .apec-form-table td.apec-form-val {
          background: #fff; border: 1px solid #bcdacb; padding: 6px 8px; vertical-align: top;
        }
        .apec-cell-table th {
          background: #e8f4ed; color: #005a36; font-weight: 700; border: 1px solid #bcdacb; padding: 4px 6px; text-align: left;
        }
        .apec-cell-table td {
          border: 1px solid #bcdacb; padding: 4px 6px; vertical-align: top;
        }
      </style>
    </head>
    <body>
      <div class="no-print">
        <span>Vista de Impresión Oficial — Registro y Seguimiento de la Ejecución GEF</span>
        <div style="display:flex; gap:8px;">
          <button style="background:#fff; color:#005a36;" onclick="window.print()">Imprimir / Guardar PDF</button>
          <button style="background:rgba(255,255,255,0.2); color:#fff;" onclick="window.close()">Cerrar</button>
        </div>
      </div>

      <div class="peru-topbar"></div>
      <header class="header-print">
        <div class="header-brand">
          <img src="${logoUrl}" alt="MINAM" onerror="this.style.display='none'">
          <div>
            <h1>MINISTERIO DEL AMBIENTE — OFICINA GENERAL DE COOPERACIÓN Y ASUNTOS INTERNACIONALES</h1>
            <span>REGISTRO Y SEGUIMIENTO DE LA EJECUCIÓN DE PROYECTOS GEF (NIVEL INTERNO)</span>
          </div>
        </div>
        <div style="text-align:right; font-size:9.5px; color:#475569;">
          Emisión: <span class="mono">${today}</span><br>
          ID: <strong class="mono" style="color:#005a36;">${project.id}</strong>
        </div>
      </header>

      <table class="apec-summary-table">
        <tbody>
          <tr>
            <th style="width:10%;">ID:</th>
            <td style="width:20%; font-weight:700; color:#005a36;" class="mono">${project.id}</td>
            <th style="width:16%;">Reposición GEF:</th>
            <td style="width:24%;">${formatGefCycleWithPeriod(project.gefPhase) || "—"}</td>
            <th style="width:12%;">Acrónimo:</th>
            <td style="width:18%; font-weight:600;">${project.acronym || "—"}</td>
          </tr>
          <tr>
            <th>Nombre:</th>
            <td colspan="5"><strong>${project.name}</strong></td>
          </tr>
        </tbody>
      </table>

      <table class="apec-form-table">
        <tbody>
          <tr>
            <td class="apec-form-label">I. Elementos para el seguimiento</td>
            <td class="apec-form-val">
              <table class="apec-cell-table">
                <thead><tr><th>Componente / Indicador Core FMAM</th><th>Indicadores y metas</th><th>Resultados</th></tr></thead>
                <tbody>
                  ${record.coreIndicators.map((c) => `<tr><td><strong>${c.code}.</strong> ${c.componentOrIndicator}</td><td>${c.targets}</td><td>${c.results}</td></tr>`).join("")}
                </tbody>
              </table>
            </td>
          </tr>
          <tr>
            <td class="apec-form-label">II. Documentos base</td>
            <td class="apec-form-val">
              <table class="apec-cell-table">
                <thead><tr><th>Documentos base</th><th style="width:95px;">Fecha</th><th>Comentarios</th></tr></thead>
                <tbody>
                  ${record.baseDocuments.map((d,i) => `<tr><td>${i+1}. ${d.document}${record.documentLinks?.[`II. Documentos base|${i}`] || d.documentUrl ? `<br>Enlace: ${record.documentLinks?.[`II. Documentos base|${i}`] || d.documentUrl}` : ""}${d.attachment ? `<br>Archivo: ${d.attachment.name}` : ""}</td><td class="mono">${d.date}</td><td>${d.comments}</td></tr>`).join("")}
                </tbody>
              </table>
            </td>
          </tr>
          <tr>
            <td class="apec-form-label">III. Gobernanza y organización</td>
            <td class="apec-form-val">
              <table class="apec-cell-table" style="margin-bottom:6px;">
                <tbody>
                  <tr><th style="width:30%;">Miembros del Comité Directivo</th><td>${record.governance.steeringCommitteeMembers}</td></tr>
                  <tr><th>Presidente/a del Comité</th><td>${record.governance.committeeChair}</td></tr>
                  <tr><th>Fecha de última sesión</th><td class="mono">${record.governance.lastSessionDate}</td></tr>
                  <tr><th>Participación del Punto Focal Operativo</th><td>${record.governance.pfoParticipation}</td></tr>
                </tbody>
              </table>
              <table class="apec-cell-table">
                <thead><tr><th>Documento / Sesión</th><th style="width:95px;">Fecha</th><th>Comentarios / Sumilla</th></tr></thead>
                <tbody>
                  ${record.governance.documents.map((g) => `<tr><td>${g.document}</td><td class="mono">${g.date}</td><td>${g.comments}</td></tr>`).join("")}
                </tbody>
              </table>
              <h4>Historial de sesiones del Comité Directivo</h4>
              <table class="apec-cell-table"><thead><tr><th>Fecha efectiva</th><th>Agenda</th><th>Acta</th><th>Comentarios</th></tr></thead><tbody>
                ${(record.governance.sessions || []).map(s=>`<tr><td class="mono">${s.effectiveDate}</td><td>${s.agenda}</td><td>${s.minutes}</td><td>${s.comments}</td></tr>`).join("") || '<tr><td colspan="4">Sin sesiones anteriores registradas.</td></tr>'}
              </tbody></table>
              <h4>Adendas a convenios</h4>
              <table class="apec-cell-table"><thead><tr><th>N°</th><th>Fecha</th><th>Convenio</th><th>Documento</th><th>Comentarios</th></tr></thead><tbody>
                ${(record.governance.agreementAddendums || []).map(a=>`<tr><td>${a.number}</td><td class="mono">${a.approvalDate}</td><td>${a.agreement}</td><td>${a.documentCode}</td><td>${a.comments}</td></tr>`).join("") || '<tr><td colspan="5">Sin adendas de convenio</td></tr>'}
              </tbody></table>
            </td>
          </tr>
          <tr>
            <td class="apec-form-label">IV. Documentos de planificación y gestión</td>
            <td class="apec-form-val">
              <table class="apec-cell-table">
                <thead><tr><th rowspan="2">Documento</th><th colspan="2">Fecha de aprobación</th><th rowspan="2">Sumilla</th></tr><tr><th>Por Director Nacional del Proyecto</th><th>Por Comité Directivo</th></tr></thead>
                <tbody>
                  ${record.planningInstruments.map((p,i) => `<tr><td>${i+1}. ${p.instrument}</td><td class="mono">${p.directorApprovalDate || "Pendiente"}</td><td class="mono">${p.committeeApprovalDate || "Pendiente"}</td><td>${p.comments}${record.documentLinks?.[`IV. Planificación|${i}`] ? `<br>Enlace: ${record.documentLinks[`IV. Planificación|${i}`]}` : ""}${record.documentAttachments?.[`IV. Planificación|${i}`] ? `<br>Archivo: ${record.documentAttachments[`IV. Planificación|${i}`].name}` : ""}</td></tr>`).join("")}
                </tbody>
              </table>
            </td>
          </tr>
          <tr>
            <td class="apec-form-label">V. Control integrado de cambios</td>
            <td class="apec-form-val">${changeControlsHtml}</td>
          </tr>
          <tr>
            <td class="apec-form-label">VI. Contratación del personal de la UGP</td>
            <td class="apec-form-val">${ugpHtml}</td>
          </tr>
          <tr>
            <td class="apec-form-label">VII. Contratación de bienes y servicios</td>
            <td class="apec-form-val">${goodsHtml}</td>
          </tr>
          <tr>
            <td class="apec-form-label">VIII. Taller de inicio o de incepción</td>
            <td class="apec-form-val">
              <table class="apec-cell-table">
                <thead><tr><th>Documento / Aspecto</th><th style="width:95px;">Fecha</th><th>Comentario</th></tr></thead>
                <tbody>
                  ${record.inceptionWorkshop.map((w) => `<tr><td>${w.aspect}</td><td class="mono">${w.date}</td><td>${w.comment}</td></tr>`).join("")}
                </tbody>
              </table>
            </td>
          </tr>
          <tr>
            <td class="apec-form-label">IX. Monitoreo, reportes y evaluaciones</td>
            <td class="apec-form-val">
              <strong>A. Reportes anuales de ejecución (PIR)</strong>
              <table class="apec-cell-table" style="margin-bottom:6px;">
                <tbody>
                  <tr><td><strong>Periodo PIR:</strong> ${record.monitoring.pir.pirPeriod}</td><td><strong>Inicio real ejecución:</strong> <span class="mono">${record.monitoring.pir.actualExecutionStart}</span></td></tr>
                  <tr><td><strong>Primer desembolso:</strong> ${record.monitoring.pir.firstDisbursement}</td><td><strong>MTR prevista / realizada:</strong> <span class="mono">${record.monitoring.pir.mtrPlannedDate}</span> — ${record.monitoring.pir.mtrActualDateAndReport}</td></tr>
                  <tr><td><strong>Finalización operativa:</strong> <span class="mono">${record.monitoring.pir.operationalCompletionPlanned}</span> (${record.monitoring.pir.operationalCompletionActual})</td><td><strong>Cierre / TE:</strong> <span class="mono">${record.monitoring.pir.closurePlanned}</span> — ${record.monitoring.pir.terminalEvaluation}</td></tr>
                </tbody>
              </table>
              <table class="apec-cell-table" style="margin-bottom:6px;">
                <thead><tr><th>PIR</th><th style="width:95px;">Fecha</th><th>Resumen</th></tr></thead>
                <tbody>
                  ${record.monitoring.pir.pirDocuments.map((p) => `<tr><td>${p.label}</td><td class="mono">${p.date}</td><td>${p.summary}</td></tr>`).join("")}
                </tbody>
              </table>
              <strong>B. Reportes financieros trimestrales</strong>
              <table class="apec-cell-table" style="margin-bottom:6px;">
                <thead><tr><th>Reporte</th><th>Período</th><th>Remisión Agencia GEF</th><th>Documento</th></tr></thead>
                <tbody>
                  ${record.monitoring.quarterlyFinancial.map((q) => `<tr><td>${q.reportLabel}</td><td class="mono">${q.periodReported}</td><td class="mono">${q.agencySubmissionDate}</td><td class="mono">${q.submissionDoc}</td></tr>`).join("")}
                </tbody>
              </table>
              <strong>C. Reporte trimestral de ejecución física y financiera (UO / OGCAI)</strong>
              <table class="apec-cell-table" style="margin-bottom:6px;">
                <thead><tr><th>Reporte</th><th>Período</th><th>Problemas y acciones</th><th>Alertas</th></tr></thead>
                <tbody>
                  ${record.monitoring.quarterlyPhysicalFinancial.map((q) => `<tr><td>${q.reportLabel}</td><td class="mono">${q.periodReported}</td><td>${q.issuesAndActions}</td><td>${q.alertsRequiringAttention}</td></tr>`).join("")}
                </tbody>
              </table>
              <strong>Checklist de reportes por VM, DG y proyectos</strong>
              <table class="apec-cell-table" style="margin-bottom:6px;"><thead><tr><th>Nivel</th><th>Unidad</th><th>Periodo</th><th>Reporte</th><th>Recepción</th></tr></thead><tbody>
                ${(record.monitoring.quarterlyChecklist||[]).map(item=>`<tr><td>${item.level}</td><td>${item.unit}</td><td class="mono">${item.period}</td><td>${item.report}</td><td>${item.received ? `Recibido ${item.receivedDate||""}` : "Pendiente"}</td></tr>`).join("") || '<tr><td colspan="5">Sin registros de checklist</td></tr>'}
              </tbody></table>
              <strong>D. Revisión de Medio Término (MTR)</strong>
              <table class="apec-cell-table" style="margin-bottom:6px;">
                <thead><tr><th>Hito / actividad</th><th style="width:95px;">Fecha</th><th>Comentarios</th></tr></thead>
                <tbody>
                  ${record.monitoring.mtr.map((m) => `<tr><td>${m.milestone}</td><td class="mono">${m.dateOrStatus}</td><td>${m.comments}</td></tr>`).join("")}
                </tbody>
              </table>
              <strong>E. Evaluación final (Terminal Evaluation)</strong>
              <table class="apec-cell-table">
                <thead><tr><th>Hito / actividad</th><th style="width:95px;">Estado</th><th style="width:95px;">Fecha</th><th>Comentarios</th></tr></thead>
                <tbody>
                  ${record.monitoring.terminalEvaluation.map((m) => `<tr><td>${m.milestone}</td><td>${m.status || "Pendiente"}</td><td class="mono">${m.dateOrStatus}</td><td>${m.comments}</td></tr>`).join("")}
                </tbody>
              </table>
            </td>
          </tr>
          <tr>
            <td class="apec-form-label">X. Comunicaciones e identidad visual</td>
            <td class="apec-form-val">
              <table class="apec-cell-table">
                <thead><tr><th>Documento</th><th>Comentarios</th></tr></thead>
                <tbody>
                  ${record.communications.map((c) => `<tr><td>${c.document}</td><td>${c.comments}</td></tr>`).join("")}
                </tbody>
              </table>
            </td>
          </tr>
          <tr>
            <td class="apec-form-label">XI. Gestión de riesgos</td>
            <td class="apec-form-val">
              <div><strong>Plan de gestión de riesgos — Fecha de aprobación:</strong> <span class="mono">${record.riskManagement.planApprovalDate}</span></div>
              <div style="margin-top:4px;"><strong>Sumilla de principales riesgos o alertas:</strong> ${record.riskManagement.mainRisksSummary}</div>
              <div style="margin-top:4px;"><strong>Sumilla de principales respuestas:</strong> ${record.riskManagement.riskResponsesSummary}</div>
              <h4>Historial de alertas y riesgos</h4>
              <table class="apec-cell-table"><thead><tr><th>Fecha</th><th>Alerta</th><th>Respuesta</th><th>Estado</th></tr></thead><tbody>
                ${(record.riskManagement.alertHistory||[]).map(item=>`<tr><td class="mono">${item.date}</td><td>${item.riskOrAlert}</td><td>${item.response}</td><td>${item.status}</td></tr>`).join("") || '<tr><td colspan="4">Sin historial de alertas</td></tr>'}
              </tbody></table>
            </td>
          </tr>
          <tr>
            <td class="apec-form-label">XII. Gestión del conocimiento</td>
            <td class="apec-form-val">
              <div><strong>Plan de gestión de conocimiento — Fecha aprobación:</strong> <span class="mono">${record.knowledgeManagement.planApprovalDate}</span></div>
              <div style="margin-top:3px;"><strong>Lecciones aprendidas y capacidades:</strong> ${record.knowledgeManagement.lessonsLearnedSummary}</div>
              <div style="margin-top:3px;"><strong>Documento de sistematización:</strong> ${record.knowledgeManagement.systematizationDoc}</div>
              <div style="margin-top:3px;"><strong>Estrategia de salida:</strong> ${record.knowledgeManagement.exitStrategy}</div>
              <div style="margin-top:3px;"><strong>Compromisos MINAM de sostenibilidad:</strong> ${record.knowledgeManagement.minamSustainabilityCommitments}</div>
              <div style="margin-top:3px;"><strong>Enlace SINIA:</strong> <span class="mono">${record.knowledgeManagement.siniaLink}</span></div>
            </td>
          </tr>
          <tr>
            <td class="apec-form-label">XIII. Cierre del proyecto</td>
            <td class="apec-form-val">
              <table class="apec-cell-table" style="margin-bottom:6px;">
                <thead><tr><th>Documento / aspecto</th><th>Comentarios</th></tr></thead>
                <tbody>
                  ${record.closure.items.map((i) => `<tr><td>${i.aspect}</td><td>${i.comments}</td></tr>`).join("")}
                </tbody>
              </table>
            </td>
          </tr>
          <tr>
            <td class="apec-form-label">Alertas o asuntos pendientes</td>
            <td class="apec-form-val">
              <table class="apec-cell-table">
                <thead><tr><th>N.°</th><th>Alerta / Asunto pendiente</th><th>Decisión o acción requerida</th><th>Responsable</th><th>Plazo</th><th>Estado</th></tr></thead>
                <tbody>
                  ${record.alerts.map((a) => `<tr><td class="mono">${a.number}</td><td>${a.alertDescription}</td><td>${a.requiredAction}</td><td>${a.responsible}</td><td class="mono">${a.deadline}</td><td>${a.status}</td></tr>`).join("")}
                </tbody>
              </table>
            </td>
          </tr>
          <tr>
            <td class="apec-form-label">XIV. Registro y validación de la ficha</td>
            <td class="apec-form-val">
              <table class="apec-cell-table" style="margin-bottom:6px;">
                <tbody>
                  <tr>
                    <td><strong>Elaborado por / cargo:</strong> ${record.validation.preparedBy} — ${record.validation.preparedRole}</td>
                    <td><strong>Fecha elaboración:</strong> <span class="mono">${record.validation.preparedDate}</span></td>
                  </tr>
                  <tr>
                    <td><strong>Revisado por / cargo:</strong> ${record.validation.reviewedBy} — ${record.validation.reviewedRole}</td>
                    <td><strong>Fecha revisión:</strong> <span class="mono">${record.validation.reviewedDate}</span></td>
                  </tr>
                  <tr>
                    <td colspan="2"><strong>Firma / visto bueno:</strong> ${record.validation.approvalSignature}</td>
                  </tr>
                </tbody>
              </table>
              <table class="apec-cell-table"><thead><tr><th>Fecha y hora</th><th>Usuario / cargo</th><th>Sección</th><th>Acción</th></tr></thead><tbody>${record.validation.auditTrail.map(a=>`<tr><td class="mono">${a.timestamp}</td><td>${a.user} — ${a.role}</td><td>${a.section}</td><td>${a.action}</td></tr>`).join("")}</tbody></table>
              <h4>Índice de evidencia documental adjunta (PDF)</h4>
              <table class="apec-cell-table"><thead><tr><th>Referencia</th><th>Archivo</th></tr></thead><tbody>
                ${[
                  ...Object.entries(record.documentAttachments || {}).map(([key, attachment]) => `<tr><td>${escapeHtml(key)}</td><td>${attachment.name}</td></tr>`),
                  ...record.baseDocuments.filter(d=>d.attachment).map(d=>`<tr><td>${d.document}</td><td>${d.attachment?.name || ""}</td></tr>`)
                ].join("") || '<tr><td colspan="2">Sin archivos PDF adjuntos.</td></tr>'}
              </tbody></table>
              <p style="font-size:10px; color:#475569; margin:0;">
                <strong>Nota:</strong> La ficha se actualiza conforme avance la ejecución conservando el historial cronológico sin eliminar registros previos. Cada registro cuenta con trazabilidad de responsable, cargo, fecha y evidencia documental.
              </p>
            </td>
          </tr>
        </tbody>
      </table>
    </body>
    </html>
  `;

  const parsed = new DOMParser().parseFromString(html, "text/html");
  if (sections.length !== executionReportSections.length) {
    for (const row of parsed.querySelectorAll(".apec-form-table > tbody > tr")) {
      const label = row.querySelector(".apec-form-label")?.textContent?.trim() || "";
      if (!sections.some(section => section === "Alertas" ? label.startsWith("Alertas") : label.startsWith(`${section}.`))) row.remove();
    }
    parsed.title += ` — ${executionReportSections.filter(section => sections.includes(section)).join(", ")}`;
  }
  printWindow.document.write("<!DOCTYPE html>" + parsed.documentElement.outerHTML);
  printWindow.document.close();
  return true;
}

