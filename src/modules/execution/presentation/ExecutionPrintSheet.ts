import type { Project } from "../../projects/domain/Project";
import { formatGefCycleWithPeriod } from "../../projects/domain/GefPhases";
import type { ProjectExecutionRecord } from "../domain/ExecutionRecord";
import { visibleSections, visibleSectionLabel } from "../application/visibleSections";
import { evidenceKinds, governanceSessionKey, governanceDesignationKey } from "../application/governanceDocuments";

export const executionReportSections = visibleSections;
export type ExecutionReportSection = typeof executionReportSections[number];

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, c => ({"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"}[c] || c));
function escapeValues<T>(value: T): T {
  if (typeof value === "string") return escapeHtml(value) as T;
  if (Array.isArray(value)) return value.map(escapeValues) as T;
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k,v]) => [k, escapeValues(v)])) as T;
  return value;
}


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

  const evidence = (key:string) => {
    const link = record.documentLinks?.[key];
    const file = record.documentAttachments?.[key]?.name;
    return [link ? "Enlace: "+link : "", file ? "Archivo: "+file : ""].filter(Boolean).join("<br>");
  };
  const governanceHtml = (["directivo","tecnico","consultivo"] as const).map((kind,i)=>{
    const name = ["Comité Directivo","Comité Técnico","Comité Consultivo"][i];
    const committee = record.governance.committees?.[kind];
    return `<h4>${name}</h4><table class="apec-cell-table"><thead><tr><th>N.°</th><th>Datos generales</th><th>Información</th></tr></thead><tbody>
    <tr><td>1</td><td>Miembros</td><td>${committee?.members || "Pendiente"}</td></tr>
    <tr><td>2</td><td>Documentos de designación</td><td>${committee?.designationDocuments.map(d=>d.title+"<br>"+evidence(governanceDesignationKey(kind,d.id))).join("<br>") || "Pendiente"}</td></tr>
    <tr><td>3</td><td>${kind==="directivo"?"Presidente":"Coordinador"}</td><td>${committee?.leader || "Pendiente"}</td></tr>
    ${kind==="directivo"?'<tr><td>4</td><td>Participación del Punto Focal Operativo</td><td>'+record.governance.pfoParticipation+'</td></tr>':""}
    </tbody></table><h4>Sesiones</h4><table class="apec-cell-table"><thead><tr><th>N.°</th><th>Sesión</th><th>Fecha</th><th>Documentos</th><th>Sumilla</th></tr></thead><tbody>
    ${committee?.sessions.map((session,j)=>`<tr><td>${j+1}</td><td>${session.name}</td><td>${session.date}</td><td>${evidenceKinds.map(e=>e.label+": "+(evidence(governanceSessionKey(kind,session.id,e.key))||"Pendiente")).join("<br>")}${session.legacyAgenda?"<br>"+session.legacyAgenda+" "+evidence("III. Gobernanza|sesion|"+session.id+"|agenda"):""}${session.legacyMinutes?"<br>"+session.legacyMinutes+" "+evidence("III. Gobernanza|sesion|"+session.id+"|acta"):""}${session.id.startsWith("legacy-document-")?"<br>"+evidence("III. Gobernanza|"+session.id.split("-").at(-1)):""}</td><td>${session.summary}</td></tr>`).join("") || '<tr><td colspan="5">Pendiente</td></tr>'}</tbody></table>`;
  }).join("");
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
          <tr data-section="I"><td colspan="2" class="apec-form-val"><h3>I. Elementos para el seguimiento</h3>
              <table class="apec-cell-table">
                <thead><tr><th>Componente / Indicador Core FMAM</th><th>Indicadores y metas</th><th>Resultados</th></tr></thead>
                <tbody>
                  ${record.coreIndicators.map((c) => `<tr><td><strong>${c.code}.</strong> ${c.componentOrIndicator}</td><td>${c.targets}</td><td>${c.results}</td></tr>`).join("")}
                </tbody>
              </table>
            </td>
          </tr>
          <tr data-section="III"><td colspan="2" class="apec-form-val"><h3>II. Gobernanza</h3>${governanceHtml}</td></tr>
          <tr data-section="II"><td colspan="2" class="apec-form-val">
              <table class="apec-cell-table">
                <thead><tr><th>III. Documentos base</th><th style="width:95px;">Fecha</th><th>Comentarios</th></tr></thead>
                <tbody>
                  ${record.baseDocuments.map((d,i) => `<tr><td>${i+1}. ${d.document}${record.documentLinks?.[`II. Documentos base|${i}`] || d.documentUrl ? `<br>Enlace: ${record.documentLinks?.[`II. Documentos base|${i}`] || d.documentUrl}` : ""}${d.attachment ? `<br>Archivo: ${d.attachment.name}` : ""}</td><td class="mono">${d.date}</td><td>${d.comments}</td></tr>`).join("")}
                </tbody>
              </table>
            </td>
          </tr>
          <tr data-section="IV"><td colspan="2" class="apec-form-val">
              <table class="apec-cell-table">
                <thead><tr><th rowspan="2">IV. Documentos de planificación y gestión</th><th colspan="2">Fecha de aprobación</th><th rowspan="2">Sumilla</th></tr><tr><th>Por Director Nacional del Proyecto</th><th>Por Comité Directivo</th></tr></thead>
                <tbody>
                  ${record.planningInstruments.map((p,i) => `<tr><td>${i+1}. ${p.instrument}</td><td class="mono">${p.directorApprovalDate || "Pendiente"}</td><td class="mono">${p.committeeApprovalDate || "Pendiente"}</td><td>${p.comments}${record.documentLinks?.[`IV. Planificación|${i}`] ? `<br>Enlace: ${record.documentLinks[`IV. Planificación|${i}`]}` : ""}${record.documentAttachments?.[`IV. Planificación|${i}`] ? `<br>Archivo: ${record.documentAttachments[`IV. Planificación|${i}`].name}` : ""}</td></tr>`).join("")}
                </tbody>
              </table>
            </td>
          </tr>
          <tr data-section="VIII"><td colspan="2" class="apec-form-val">
              <table class="apec-cell-table">
                <thead><tr><th>V. Hitos del proyecto</th><th style="width:95px;">Fecha</th><th>Comentarios</th></tr></thead>
                <tbody>
                  ${record.inceptionWorkshop.map((w,i) => `<tr><td>${i+1}. ${w.aspect}${evidence("VIII. Taller de inicio|"+i)?"<br>"+evidence("VIII. Taller de inicio|"+i):""}</td><td class="mono">${w.date}</td><td>${w.comment}</td></tr>`).join("")}
                </tbody>
              </table>
            </td>
          </tr>
          <tr data-section="IX">
            <td class="apec-form-label">VI. Monitoreo, reportes y evaluaciones</td>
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
          <tr data-section="X">
            <td class="apec-form-label">VII. Comunicaciones e identidad visual</td>
            <td class="apec-form-val">
              <table class="apec-cell-table">
                <thead><tr><th>Documento</th><th>Comentarios</th></tr></thead>
                <tbody>
                  ${record.communications.map((c) => `<tr><td>${c.document}</td><td>${c.comments}</td></tr>`).join("")}
                </tbody>
              </table>
            </td>
          </tr>
          <tr data-section="XI">
            <td class="apec-form-label">VIII. Gestión de riesgos</td>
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
          <tr data-section="XII">
            <td class="apec-form-label">IX. Gestión del conocimiento</td>
            <td class="apec-form-val">
              <div><strong>Plan de gestión de conocimiento — Fecha aprobación:</strong> <span class="mono">${record.knowledgeManagement.planApprovalDate}</span></div>
              <div style="margin-top:3px;"><strong>Lecciones aprendidas y capacidades:</strong> ${record.knowledgeManagement.lessonsLearnedSummary}</div>
              <div style="margin-top:3px;"><strong>Documento de sistematización:</strong> ${record.knowledgeManagement.systematizationDoc}</div>
              <div style="margin-top:3px;"><strong>Estrategia de salida:</strong> ${record.knowledgeManagement.exitStrategy}</div>
              <div style="margin-top:3px;"><strong>Compromisos MINAM de sostenibilidad:</strong> ${record.knowledgeManagement.minamSustainabilityCommitments}</div>
              <div style="margin-top:3px;"><strong>Enlace SINIA:</strong> <span class="mono">${record.knowledgeManagement.siniaLink}</span></div>
            </td>
          </tr>
          <tr data-section="XIII">
            <td class="apec-form-label">X. Cierre del proyecto</td>
            <td class="apec-form-val">
              <table class="apec-cell-table" style="margin-bottom:6px;">
                <thead><tr><th>Documento / aspecto</th><th>Comentarios</th></tr></thead>
                <tbody>
                  ${record.closure.items.map((i) => `<tr><td>${i.aspect}</td><td>${i.comments}</td></tr>`).join("")}
                </tbody>
              </table>
            </td>
          </tr>
          <tr data-section="Alertas">
            <td class="apec-form-label">XI. Alertas o asuntos pendientes</td>
            <td class="apec-form-val">
              <table class="apec-cell-table">
                <thead><tr><th>N.°</th><th>Alerta / Asunto pendiente</th><th>Decisión o acción requerida</th><th>Responsable</th><th>Plazo</th><th>Estado</th></tr></thead>
                <tbody>
                  ${record.alerts.map((a) => `<tr><td class="mono">${a.number}</td><td>${a.alertDescription}</td><td>${a.requiredAction}</td><td>${a.responsible}</td><td class="mono">${a.deadline}</td><td>${a.status}</td></tr>`).join("")}
                </tbody>
              </table>
            </td>
          </tr>
          <tr data-section="XIV">
            <td class="apec-form-label">XII. Registro y validación de la ficha</td>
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
                  ...Object.entries(record.documentAttachments || {}).filter(([key])=>!/^(V\.|VI\.|VII\.)/.test(key)).map(([key, attachment]) => `<tr><td>${escapeHtml(key)}</td><td>${attachment.name}</td></tr>`),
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
      const id = row.getAttribute("data-section");
      if (!sections.some(section => section === id)) row.remove();
    }
    parsed.title += ` — ${executionReportSections.filter(section => sections.includes(section)).map(visibleSectionLabel).join(", ")}`;
  }
  printWindow.document.write("<!DOCTYPE html>" + parsed.documentElement.outerHTML);
  printWindow.document.close();
  return true;
}

