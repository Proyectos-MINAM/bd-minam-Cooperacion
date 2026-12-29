import {formattedLines} from "../application/formattedText";
import type { Project } from "../../projects/domain/Project";
import { formatGefCycleWithPeriod } from "../../projects/domain/GefPhases";
import type { ProjectExecutionRecord } from "../domain/ExecutionRecord";
import { visibleSections, visibleSectionLabel } from "../application/visibleSections";
import { trackingValue, closureCatalog } from "../application/ogcaiSheet";
import { monitoringGroup, historicalReportReferences } from "../application/monitoringPresentation";
import { pirDocumentKey } from "../application/executionDocumentKeys";
import { evidenceKinds, governanceSessionKey, governanceDesignationKey } from "../application/governanceDocuments";
import {quarterlyPrint} from "./quarterlyPrint";
import {indicatorPrint} from "./indicatorPrint";
import {defaultIndicatorExecution,indicatorTitle} from "../application/indicatorExecution";
import {followupRows, followupText, type FollowupKind} from "../application/followupElements";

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
  const formatted = (value?:string) => !value?"":formattedLines(value).map(l=>l.marker?`<div class="execution-text-point"><span>${l.indent}${l.marker}${l.separator}</span><span>${l.text}</span></div>`:`<div class="execution-text-paragraph">${l.text}</div>`).join("");
  const monitorCatalog=(kind:"general"|"evaluations")=>monitoringGroup(kind).map(r=>`<tr><td>${r.id}. ${r.label}</td><td>${trackingValue(record.monitoring.pir,r.field)}${"key" in r?"<br>"+evidence(r.key):""}</td></tr>`).join("");
  const historyRefs=(kind:"financial"|"physical")=>{
    const refs=historicalReportReferences(record,kind,key=>!!evidence(key));
    return refs.length?`<h5>Documentos históricos</h5><ul>${refs.map(r=>`<li>${r.label}${r.period?" · "+r.period:""}${r.detail?" · "+r.detail:""}${evidence(r.key)?"<br>"+evidence(r.key):""}</li>`).join("")}</ul>`:"";
  };
  const followup = (kind:FollowupKind) => {
    const indicator=kind==="indicator";
    const rows=followupRows(record.coreIndicators,kind,(project.components||[]).map(c=>c.title));
    if(indicator){
      return `<table class="apec-cell-table followup-print-table followup-print-indicators"><thead><tr><th style="width:78%;">Indicadores básicos</th><th style="width:22%;">Evidencia (archivo o enlace)</th></tr></thead><tbody>${rows.length?rows.map(({item})=>`<tr><td><strong>${item.componentOrIndicator}</strong>${item.targets?formatted(followupText(item.targets)):""}</td><td>${evidence("I. Indicadores|"+item.code+"|evidencia")}</td></tr>`).join(""):'<tr><td colspan="2">Sin registros.</td></tr>'}</tbody></table>`;
    }
    return `<table class="apec-cell-table followup-print-table"><thead><tr><th>Componentes</th><th>Resultados</th><th>Evidencia (archivo o enlace)</th></tr></thead><tbody>${rows.length?rows.map(({item})=>`<tr><td><strong>${item.componentOrIndicator}</strong></td><td>${formatted(followupText(item.results))}</td><td>${evidence("I. Indicadores|"+item.code+"|evidencia")}</td></tr>`).join(""):'<tr><td colspan="3">Sin registros.</td></tr>'}</tbody></table>`;
  };
  const governanceHtml = (["directivo","tecnico","consultivo"] as const).map((kind,i)=>{
    const name = ["Comité Directivo","Comité Técnico Consultivo","Comité Consultivo"][i];
    const committee = record.governance.committees?.[kind];
    return `<h4>${name}</h4><table class="apec-cell-table"><thead><tr><th style="width:32%;">Datos generales</th><th>Información</th></tr></thead><tbody>
    <tr><td>Miembros</td><td>${formatted(followupText(committee?.members || "Pendiente"))}</td></tr>
    <tr><td>Documentos de designación</td><td>${committee?.designationDocuments.map(d=>d.title+"<br>"+evidence(governanceDesignationKey(kind,d.id))).join("<br>") || "Pendiente"}</td></tr>
    <tr><td>${kind==="directivo"?"Presidente":"Coordinador"}</td><td>${committee?.leader || "Pendiente"}</td></tr>
    ${kind==="directivo"?'<tr><td>Participación del Punto Focal Operativo</td><td>'+record.governance.pfoParticipation+'</td></tr>':""}
    </tbody></table><h4>Sesiones</h4><table class="apec-cell-table"><thead><tr><th style="width:5%;">N.°</th><th style="width:15%;">Sesión</th><th style="width:10%;">Fecha</th><th style="width:22%;">Documentos</th><th style="width:48%;">Sumilla</th></tr></thead><tbody>
    ${committee?.sessions.map((session,j)=>`<tr><td>${j+1}</td><td>${session.name}</td><td>${session.date}</td><td>${evidenceKinds.map(e=>e.label+": "+(evidence(governanceSessionKey(kind,session.id,e.key))||"Pendiente")).join("<br>")}${session.legacyAgenda?"<br>"+session.legacyAgenda+" "+evidence("III. Gobernanza|sesion|"+session.id+"|agenda"):""}${session.legacyMinutes?"<br>"+session.legacyMinutes+" "+evidence("III. Gobernanza|sesion|"+session.id+"|acta"):""}${session.id.startsWith("legacy-document-")?"<br>"+evidence("III. Gobernanza|"+session.id.split("-").at(-1)):""}</td><td>${formatted(followupText(session.summary))}</td></tr>`).join("") || '<tr><td colspan="5">Pendiente</td></tr>'}</tbody></table>`;
  }).join("");
  const html = `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="utf-8">
      <title>Seguimiento de Ejecución GEF - ${project.id}</title>
      <style>
        @page { size: A4 ${sections.includes("IX")?"landscape":"portrait"}; margin: 10mm 12mm; }
        .quarterly-print {table-layout:fixed;width:100%;font-size:8px;overflow-wrap:anywhere}
        .quarterly-print th,.quarterly-print td {padding:3px!important;font-size:8px!important}
        .quarterly-print th {text-align:center;}
        .quarterly-print-total td {font-weight:700;background:#e4eee7!important;}
        .quarterly-print-evidence {margin-top:4px;font-size:7px;overflow-wrap:anywhere;}
        .monitoring-print h3 {color:#005a36;border-bottom:2px solid #005a36;padding-bottom:6px;font-size:13px;}
        .monitoring-print h4,.monitoring-print h5 {color:#005a36;break-after:avoid;}
        .monitoring-print .apec-cell-table th,.monitoring-print .apec-cell-table td {vertical-align:top;overflow-wrap:anywhere;}
        .monitoring-print .apec-cell-table tbody tr:nth-child(even) td {background:#f5f9f7;}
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
        .execution-text-point { display:block; white-space:pre-wrap; min-height:1.4em; margin:0; tab-size:4; }
        .execution-text-point > span:first-child { flex:0 0 1.7em; }
        .execution-text-point > span:last-child { flex:1; min-width:0; white-space:pre-wrap; overflow-wrap:anywhere; }
        .execution-text-paragraph { white-space:pre-wrap; overflow-wrap:anywhere; min-height:1.4em; margin:0; tab-size:4; }
        .execution-text-point > span { white-space:inherit; }
        .apec-cell-table td, .apec-summary-table td, .indicator-print tbody th, .quarterly-print tbody th, .monitoring-print p, .monitoring-print li { white-space:pre-wrap; overflow-wrap:anywhere; tab-size:4; }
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
        .followup-print-heading { color:#005a36; margin:12px 0 6px; font-size:12px; }
        .followup-print-table { table-layout:fixed; }
        .followup-print-table th,.followup-print-table td { vertical-align:top; padding:6px 8px; overflow-wrap:anywhere; }
        .followup-print-table th:first-child { width:30%; }
        .followup-print-table th:last-child { width:19%; }
        .followup-print-table tbody tr:nth-child(even) td {background:#f5f9f7;}
        .followup-print-table td:first-child {color:#143e37;}
        .followup-print-table .execution-text-point,.followup-print-table .execution-text-paragraph { margin:0; }
        .followup-print-table td > .execution-text-point + div,.followup-print-table td > .execution-text-paragraph + div { margin-top:0; }
        .early-print-section h3 { color:#005a36; border-bottom:2px solid #005a36; padding-bottom:6px; margin:4px 0 12px; font-size:13px; break-after:avoid; }
        .early-print-section h4 { color:#005a36; margin:12px 0 6px; break-after:avoid; }
        .early-print-section .apec-cell-table { table-layout:fixed; }
        .early-print-section .apec-cell-table th,.early-print-section .apec-cell-table td { vertical-align:top; padding:6px 8px; overflow-wrap:anywhere; }
        .early-print-section .apec-cell-table th.execution-approval-heading { text-align:center; }
        .early-print-section .apec-cell-table tbody tr:nth-child(even) td { background:#f5f9f7; }
        .early-print-section .apec-cell-table td:first-child { color:#143e37; font-weight:600; }
        .early-print-section .mono { font-family:inherit; font-size:inherit; font-variant-numeric:tabular-nums; }
        .early-print-section .execution-text-point,.early-print-section .execution-text-paragraph { margin:0; }
        .early-print-section td > .execution-text-point + div,.early-print-section td > .execution-text-paragraph + div { margin-top:0; }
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
          <tr data-section="I"><td colspan="2" class="apec-form-val early-print-section"><h3>${visibleSectionLabel("I")}</h3>
              ${followup("indicator")}${followup("component")}
            </td>
          </tr>
          <tr data-section="III"><td colspan="2" class="apec-form-val early-print-section"><h3>${visibleSectionLabel("III")}</h3>${governanceHtml}</td></tr>
          <tr data-section="II"><td colspan="2" class="apec-form-val early-print-section"><h3>${visibleSectionLabel("II")}</h3>
              <table class="apec-cell-table">
                <thead><tr><th style="width:44%;">Documento</th><th style="width:15%;">Fecha</th><th>Comentarios</th></tr></thead>
                <tbody>
                  ${record.baseDocuments.map((d,i) => `<tr><td>${i+1}. ${d.document}${record.documentLinks?.[`II. Documentos base|${i}`] || d.documentUrl ? `<br>Enlace: ${record.documentLinks?.[`II. Documentos base|${i}`] || d.documentUrl}` : ""}${d.attachment ? `<br>Archivo: ${d.attachment.name}` : ""}</td><td class="mono">${d.date}</td><td>${formatted(followupText(d.comments))}</td></tr>`).join("")}
                </tbody>
              </table>
            </td>
          </tr>
          <tr data-section="IV"><td colspan="2" class="apec-form-val early-print-section"><h3>${visibleSectionLabel("IV")}</h3>
              <table class="apec-cell-table">
                <colgroup><col style="width:37%"><col style="width:18%"><col style="width:18%"><col></colgroup>
                <thead><tr><th rowspan="2">Instrumento</th><th colspan="2" class="execution-approval-heading">Fecha de aprobación</th><th rowspan="2">Sumilla</th></tr><tr><th>Por Director Nacional del Proyecto</th><th>Por Comité Directivo</th></tr></thead>
                <tbody>
                  ${record.planningInstruments.map((p,i) => `<tr><td>${i+1}. ${p.instrument}</td><td class="mono">${p.directorApprovalDate || "Pendiente"}</td><td class="mono">${p.committeeApprovalDate || "Pendiente"}</td><td>${i===11?"<strong>Alertas: </strong>":""}${formatted(followupText(p.comments))}${record.documentLinks?.[`IV. Planificación|${i}`] ? `<br>Enlace: ${record.documentLinks[`IV. Planificación|${i}`]}` : ""}${record.documentAttachments?.[`IV. Planificación|${i}`] ? `<br>Archivo: ${record.documentAttachments[`IV. Planificación|${i}`].name}` : ""}</td></tr>`).join("")}
                </tbody>
              </table>
            </td>
          </tr>
          <tr data-section="VIII"><td colspan="2" class="apec-form-val early-print-section"><h3>${visibleSectionLabel("VIII")}</h3>
            <table class="apec-cell-table"><thead><tr><th style="width:40%;">Hito / actividad</th><th style="width:15%;">Fecha</th><th>Sumilla</th></tr></thead><tbody>
              ${record.inceptionWorkshop.map((r,i)=>`<tr><td>${i+1}. ${r.aspect}<br>${evidence(r.evidenceKey||"VIII. Taller de inicio|"+i)}</td><td>${r.date}</td><td>${formatted(followupText(r.comment))}</td></tr>`).join("")}
            </tbody></table></td></tr>
          <tr data-section="IX"><td colspan="2" class="apec-form-val monitoring-print"><h3>VI. Monitoreo, reportes y evaluaciones</h3>
            <h4>A. ${indicatorTitle}</h4>
            ${indicatorPrint(record.monitoring.indicatorExecution??defaultIndicatorExecution(record.projectId))}
            <h4>B. Reportes anuales de ejecución (PIR) y evaluaciones externas</h4>
            <h5>Información general del monitoreo</h5>
            <table class="apec-cell-table"><thead><tr><th>Información</th><th>Dato / evidencia</th></tr></thead><tbody>
              ${monitorCatalog("general")}
              <tr><td>Duración del proyecto</td><td>${record.monitoring.pir.durationYears ? record.monitoring.pir.durationYears+" años" : "Pendiente"}</td></tr>
            </tbody></table>
            <h5>Reportes anuales de ejecución (PIR)</h5>
            <table class="apec-cell-table"><thead><tr><th>PIR</th><th>Fecha</th><th>Observaciones / Calificación</th></tr></thead><tbody>
              ${record.monitoring.pir.pirDocuments.length===0?'<tr><td colspan="3">Pendiente de definir año y duración</td></tr>':""}${record.monitoring.pir.pirDocuments.map(p=>`<tr><td>${p.label}<br>${evidence(pirDocumentKey(p.label))}</td><td>${p.date}</td><td>${formatted(p.summary)}</td></tr>`).join("")}
            </tbody></table>
            <h5>Evaluaciones de medio término y final</h5>
            <table class="apec-cell-table"><thead><tr><th>Información</th><th>Dato / evidencia</th></tr></thead><tbody>${monitorCatalog("evaluations")}</tbody></table>
            <h4>C. Ejecución financiera trimestral</h4>
            ${quarterlyPrint(record.monitoring.financialExecution||[],"financial",evidence)}
            ${historyRefs("financial")}
            <h4>D. Ejecución física y logros obtenidos</h4>
            ${quarterlyPrint(record.monitoring.financialExecution||[],"physical",evidence)}
            ${historyRefs("physical")}
            <h4>E. Alertas y acciones de seguimiento</h4>
            <table class="apec-cell-table"><thead><tr><th>Alerta</th><th>Acción</th><th>Responsable</th><th>Plazo</th><th>Estado</th></tr></thead><tbody>${record.alerts.map(a=>`<tr><td>${formatted(a.alertDescription)}</td><td>${formatted(a.requiredAction)}</td><td>${a.responsible}</td><td>${a.deadline}</td><td>${a.status}</td></tr>`).join("")}</tbody></table>
            ${record.riskManagement.alertHistory?.length?`<table class="apec-cell-table"><thead><tr><th>Fecha</th><th>Riesgo o alerta</th><th>Respuesta</th><th>Estado</th></tr></thead><tbody>${record.riskManagement.alertHistory.map(a=>`<tr><td>${a.date}</td><td>${formatted(a.riskOrAlert)}</td><td>${formatted(a.response)}</td><td>${a.status}</td></tr>`).join("")}</tbody></table>`:""}
            </td></tr>
          <tr data-section="XIII"><td colspan="2" class="apec-form-val">
            <table class="apec-cell-table"><thead><tr><th>VII. Cierre administrativo y financiero</th><th>Sumilla</th></tr></thead><tbody>
              ${record.closure.items.map((r,i)=>`<tr><td>${closureCatalog[i]?.[0]}. ${r.aspect}<br>${evidence(r.evidenceKey||"XIII. Cierre|"+i)}</td><td>${["2","3"].includes(closureCatalog[i]?.[0])?(r.date||"Pendiente")+"<br>":""}${formatted(r.comments)}</td></tr>`).join("")}
            </tbody></table></td></tr>
          <tr data-section="XIV"><td colspan="2" class="apec-form-val"><h3>VIII. Registro y validación de la ficha</h3>
            <table class="apec-cell-table"><thead><tr><th>Dato</th><th>Información</th><th>Comentarios</th></tr></thead><tbody>
              <tr><td>Elaborado por</td><td>${record.validation.preparedBy}</td><td rowspan="4">${formatted(record.validation.preparedComments||"")}</td></tr>
              <tr><td>Cargo</td><td>${record.validation.preparedRole}</td></tr><tr><td>Fecha</td><td>${record.validation.preparedDate}</td></tr><tr><td>Firma digital</td><td>${evidence("XIV. Validación|firma-elaboracion")||"Pendiente"}</td></tr>
              <tr><td>Revisado por</td><td>${record.validation.reviewedBy}</td><td rowspan="4">${formatted(record.validation.reviewedComments||"")}</td></tr>
              <tr><td>Cargo</td><td>${record.validation.reviewedRole}</td></tr><tr><td>Fecha</td><td>${record.validation.reviewedDate}</td></tr><tr><td>Firma digital</td><td>${evidence("XIV. Validación|firma-revision")||"Pendiente"}</td></tr>
            </tbody></table>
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

