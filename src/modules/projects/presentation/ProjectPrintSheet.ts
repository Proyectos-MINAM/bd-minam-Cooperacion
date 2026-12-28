import type { Project, StaffContact, FinancialDetails } from "../domain/Project";
import { formatGefCycleWithPeriod } from "../domain/GefPhases";
import { componentResultParts, technicalIndicators, technicalIndicatorNote, technicalFinanceNote, technicalList, technicalLocationRows, formatTreatyWithFullName, formatProjectType } from "../domain/technicalSheetFormatting";

import { escapePrintData } from "../../../core/escapePrintData";

export function printProjectTechSheet(project: Project): void {
  const p = escapePrintData(project);
  const today = new Date().toLocaleDateString("es-PE", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const official = p.officialData;
  const isNational = (p.scope || "").toLowerCase() === "nacional";

  // Formato monetario idéntico a la web
  const formatUSD = (n?: number) => {
    if (n === undefined || n === null) return "—";
    return "US$ " + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const finance: Partial<FinancialDetails> = p.finance ?? {};
  const governance = p.governance ?? { minamDirection: "" };
  const director: StaffContact = typeof governance.nationalDirector === "object" && governance.nationalDirector !== null
    ? governance.nationalDirector : { name: String(governance.nationalDirector || "Pendiente") };
  const agencyContact: StaffContact = governance.implementingAgencyContact ?? { name: "Pendiente" };
  const team = governance.projectTeam ?? [];
  const components = p.components ?? [];
  const donationUSD = finance.donationUSD;
  const ppgUSD = finance.ppgUSD ?? finance.national?.ppgUSD;
  const feeUSD = finance.feeUSD ?? finance.national?.executionFeeUSD;
  const cofinancingUSD = finance.cofinancingUSD ?? finance.national?.cofinancingCountryUSD;
  const otherCofinancingUSD = finance.otherCofinancingUSD ?? 0;
  const totalCofinancingUSD = (cofinancingUSD !== undefined && cofinancingUSD !== null) || finance.otherCofinancingUSD !== undefined
    ? (cofinancingUSD ?? 0) + otherCofinancingUSD
    : undefined;
  const totalGefResourcesUSD = [donationUSD, ppgUSD, feeUSD].some((n) => n !== undefined && n !== null)
    ? (donationUSD ?? 0) + (ppgUSD ?? 0) + (feeUSD ?? 0)
    : undefined;
  const projectTypeLabel = escapePrintData(formatProjectType(project.type, project.id));

  // Filas del equipo MINAM de apoyo al DNP
  const teamRowsHtml = team
    .map(
      (m) => `
      <tr>
        <td style="width: 21%; font-weight: 600;">${m.name}</td>
        <td style="width: 55%;">${m.role}</td>
        <td style="width: 24%;">${m.email || "—"}</td>
      </tr>`
    )
    .join("");

  // Alcance
  const focalAreas = escapePrintData(technicalList(project.focal, project.officialData?.focalAreas));
  const treaties = escapePrintData(technicalList(project.treaty, project.officialData?.treaties).map(formatTreatyWithFullName));
  const scopeRows = technicalLocationRows(official?.locations?.length ? official.locations : isNational ? [{region: p.region || "", province: p.province || "", district: p.district || ""}] : []);
  const scopeHtml = scopeRows.length
    ? `<div class="tech-scope"><div>Ámbito: ${p.scope || "—"}</div><table class="apec-cell-table tech-scope-table"><thead><tr><th style="width:24%">Región / Departamento</th><th style="width:24%">Provincia</th><th>Distritos</th></tr></thead><tbody>${scopeRows.map(row => `<tr><td>${row.region || "—"}</td><td>${row.province || "—"}</td><td>${row.districts.join(", ") || "—"}</td></tr>`).join("")}</tbody></table></div>`
    : `<div>Ámbito: ${p.scope || "—"}</div><div>Países participantes: ${p.participatingCountries?.join(", ") || p.country || "—"}</div><div>Región Transfronteriza / Cuenca: ${p.transboundaryRegion || "—"}</div>`;

  const logoUrl = `${window.location.origin}/assets/logo-minam.png`;

  let printWindow: Window | null = null;
  try {
    printWindow = window.open("", "_blank", "width=920,height=950");
  } catch (e) {
    console.warn("Ventana emergente bloqueada, imprimiendo directamente", e);
  }

  if (!printWindow) {
    // Si el navegador bloqueó la ventana emergente, imprimir directamente la vista actual
    window.print();
    return;
  }

  const printHtml = `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="utf-8">
      <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self'; base-uri 'none'; form-action 'none'">
      <title>Ficha Técnica Oficial - ${p.id}</title>
      <link rel="preconnect" href="https://fonts.googleapis.com">
      <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
      <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
      <style>
        @page {
          size: A4 portrait;
          margin: 10mm 12mm 12mm 12mm;
        }
        * {
          box-sizing: border-box;
        }
        body {
          font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
          color: #0f172a;
          line-height: 1.45;
          margin: 0;
          padding: 16px 20px;
          font-size: 11.5px;
          background: #ffffff;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }

        /* Barra de control en pantalla para el usuario (se oculta al imprimir/PDF) */
        .print-control-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: #005a36;
          color: #ffffff;
          padding: 8px 16px;
          border-radius: 6px;
          margin-bottom: 16px;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
        }
        .print-control-bar span {
          font-size: 13px;
          font-weight: 700;
        }
        .print-control-btns {
          display: flex;
          gap: 8px;
        }
        .print-btn {
          background: #ffffff;
          color: #005a36;
          border: none;
          padding: 6px 14px;
          border-radius: 4px;
          font-weight: 700;
          font-size: 12px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        .print-btn:hover {
          background: #e8f5ee;
        }
        .close-btn {
          background: transparent;
          color: #ffffff;
          border: 1px solid rgba(255, 255, 255, 0.4);
          padding: 6px 12px;
          border-radius: 4px;
          font-size: 12px;
          cursor: pointer;
        }
        .close-btn:hover {
          background: rgba(255, 255, 255, 0.15);
        }

        @media print {
          .no-print {
            display: none !important;
          }
          body {
            padding: 0;
          }
          tr {
            page-break-inside: avoid;
          }
        }

        /* Top red flag line */
        .peru-topbar {
          height: 3px;
          background: #c8102e;
          width: 100%;
          margin-bottom: 12px;
        }

        /* Header oficial MINAM */
        .app-header-print {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 2px solid #005a36;
          padding-bottom: 10px;
          margin-bottom: 12px;
        }
        .header-brand-print {
          display: flex;
          align-items: center;
          gap: 14px;
        }
        .header-brand-print img {
          height: 38px;
          width: auto;
          object-fit: contain;
        }
        .brand-text-print h1 {
          font-size: 14px;
          font-weight: 800;
          color: #005a36;
          margin: 0;
          line-height: 1.25;
        }
        .brand-text-print span {
          font-size: 11px;
          color: #475569;
          font-weight: 600;
        }
        .header-stamp-print {
          text-align: right;
          font-size: 9.5px;
          color: #475569;
          line-height: 1.35;
        }
        .header-stamp-print strong {
          color: #005a36;
          font-size: 10.5px;
        }

        /* Pestaña estilo APEC */
        .apec-tab-active-print {
          display: inline-block;
          background: #005a36;
          color: #ffffff;
          font-weight: 800;
          font-size: 11px;
          padding: 6px 14px;
          border-radius: 4px 4px 0 0;
          letter-spacing: 0.3px;
          margin-bottom: 0;
          border: 1px solid #005a36;
          border-bottom: none;
        }

        /* Tabla de Resumen Superior APEC (4 columnas) */
        .apec-summary-table {
          width: 100%;
          border-collapse: collapse;
          border: 1px solid #9bc2b1;
          margin-bottom: 10px;
          background: #f0f7f3;
          font-size: 11.5px;
        }
        .apec-summary-table th,
        .apec-summary-table td {
          border: 1px solid #9bc2b1;
          padding: 6px 10px;
          vertical-align: middle;
        }
        .apec-summary-table .apec-label {
          background: #f0f7f3;
          font-weight: 700;
          color: #143e37;
          width: 18%;
          white-space: nowrap;
        }
        .apec-summary-table .apec-value {
          background: #f0f7f3;
          color: #0f172a;
          width: 32%;
        }
        .apec-badge-cycle {
          display: inline-block;
          padding: 2px 7px;
          border-radius: 4px;
          font-size: 11px;
          font-weight: 700;
          background: #e8f5ee;
          color: #005a36;
          border: 1px solid #c2e2d0;
        }

        /* Tabla Formulario Continuo APEC (2 columnas) */
        .apec-form-table {
          width: 100%;
          border-collapse: collapse;
          border: 1px solid #9bc2b1;
          margin-bottom: 14px;
          font-size: 11.5px;
        }
        .apec-form-table td.apec-form-label {
          background: #f2f8f5;
          font-weight: 600;
          color: #143e37;
          width: 27%;
          border: 1px solid #bcdacb;
          padding: 6px 10px;
          font-size: 11.5px;
          vertical-align: top;
        }
        .apec-form-table td.apec-form-val {
          background: #ffffff;
          color: #0f172a;
          width: 73%;
          border: 1px solid #bcdacb;
          padding: 6px 10px;
          font-size: 11.5px;
          line-height: 1.45;
          vertical-align: top;
        }
        .apec-req-star {
          color: #dc2626;
          margin-left: 2px;
          font-weight: bold;
        }

        /* Subtablas integradas */
        .apec-cell-table {
          width: 100%;
          border-collapse: collapse;
          border: 1px solid #bcdacb;
          font-size: 11px;
          margin-top: 4px;
          margin-bottom: 4px;
        }
        .apec-cell-table th {
          background: #e8f4ed;
          color: #005a36;
          font-weight: 700;
          border: 1px solid #bcdacb;
          padding: 5px 8px;
          text-align: left;
        }
        .apec-cell-table td {
          border: 1px solid #bcdacb;
          padding: 5px 8px;
          vertical-align: top;
          color: #0f172a;
        }

        .apec-summary-table .apec-value,
        .apec-form-table .apec-form-val,
        .apec-form-table .apec-form-val td,
        .apec-form-table .apec-form-val strong,
        .apec-form-table .apec-form-val b,
        .apec-form-table .apec-form-val span { font-weight: 400 !important; color: #0f172a !important; }

        /* Inline sub-table for divided rows without headers */
        .apec-cell-row-table {
          width: 100%;
          border-collapse: collapse;
          border: none;
          margin: 0;
          font-size: 11px;
        }
        .apec-cell-row-table td {
          border-top: none !important;
          border-bottom: none !important;
          border-left: none !important;
          border-right: 1px solid #bcdacb !important;
          padding: 5px 8px;
          vertical-align: middle;
          color: #0f172a;
        }
        .apec-cell-row-table td:last-child {
          border-right: none !important;
        }
        .apec-form-table .apec-form-val .tech-result-label,
        .apec-form-table .tech-financing .apec-cell-table tbody td:last-child {
          font-weight: 700 !important;
        }
        .apec-form-table .tech-financing .apec-cell-table tbody td:last-child { text-align: right; }
        .tech-agency-table tbody tr + tr td { border-top: 1px solid #bcdacb !important; }

        /* Same institutional hierarchy as the screen, at print-friendly sizes. */
        .tech-sheet-summary th, .tech-sheet-summary td { border-color: #c5dcd0; }
        .tech-sheet-summary .apec-label { background: #e8f4ed; color: #005a36; }
        .tech-sheet-summary .apec-value {
          background: #fff;
          font-family: inherit !important;
          font-weight: 600 !important;
        }
        .tech-sheet > tbody > tr > .apec-form-label {
          width: 21%;
          background: #eef6f1; color: #005a36; font-weight: 700;
          border-color: #c5dcd0; padding: 7px 9px; line-height: 1.45;
        }
        .tech-sheet > tbody > tr > .apec-form-val {
          width: 79%;
          border-color: #c5dcd0; padding: 7px 9px; line-height: 1.6;
          overflow-wrap: anywhere;
        }
        .tech-sheet > tbody > tr > .tech-identity-name { color: #005a36 !important; font-weight: 700 !important; font-size: 13px; }
        .tech-sheet .tech-identity-english { color: #475569 !important; font-style: italic; }
        .tech-finance-pmc-note { font-style: italic; font-size: 10.5px; color: #475569 !important; margin-top: 2px; }
        .tech-finance-section-head > th { border-top: 1.5px solid #9bc2b1 !important; font-variant-numeric: tabular-nums; }
        .tech-dnp-team-table th { background: #f5f9f7 !important; color: #005a36 !important; font-weight: 700; text-align: left; padding: 5px 8px; border-top: 1px solid #c5dcd0; border-bottom: 1px solid #c5dcd0; }
        .tech-sheet .tech-dnp-team-table tbody tr > td { background: #ffffff !important; }
        .tech-dnp-team-table tbody tr + tr td { border-top: 1px solid #bcdacb !important; }
        .tech-sheet .apec-cell-table th, .tech-sheet .apec-cell-table td {
          border-color: #c5dcd0; line-height: 1.5; overflow-wrap: anywhere;
        }
        .tech-sheet td.apec-form-val:not(:has(table, div)), .tech-sheet .apec-cell-table td, .tech-sheet .apec-cell-row-table td, .tech-sheet .tech-focal-list > div, .tech-sheet .tech-treaty-list > div, .tech-sheet .tech-financing p, .tech-sheet .tech-scope > div, .tech-sheet .apec-form-val > div > div { white-space:pre-wrap; overflow-wrap:anywhere; tab-size:4; }
        .tech-sheet .apec-cell-table tbody tr:nth-child(even) > td,
        .tech-sheet .apec-cell-row-table tbody tr:nth-child(even) > td { background: #f5f9f7; }
        .tech-sheet .tech-focal-list, .tech-sheet .tech-treaty-list { display: grid; gap: 2px; }
        .tech-sheet .tech-scope > div { margin-bottom: 4px; }
        .tech-sheet .tech-indicators-table tbody td:nth-child(2) {
          font-weight: 700 !important; text-align: right; font-variant-numeric: tabular-nums;
        }
        .tech-sheet .tech-components-table tbody td:first-child { color: #005a36 !important; font-weight: 700 !important; }
        .tech-sheet .tech-components-table tbody td:nth-child(2) { font-weight: 600 !important; }
        .tech-sheet .tech-components-table tbody td:nth-child(3) { line-height: 1.65; }
        .tech-sheet .apec-form-val .tech-result-label { color: #005a36 !important; }
        .tech-sheet .tech-finance-subtitle { color: #005a36; font-weight: 700; font-size: 11.5px; margin: 4px 0 6px; }
        .tech-sheet .tech-financing .apec-cell-table tbody td:last-child { font-variant-numeric: tabular-nums; }
        .tech-sheet .tech-financing .apec-cell-table .tech-finance-total > td {
          background: #e2f0e7;
          color: #005a36 !important;
          font-weight: 700 !important;
          border-top: 2px solid #9bc2b1;
        }

        /* Nota de pie oficial */
        .footer-note-print {
          margin-top: 18px;
          padding-top: 10px;
          border-top: 1px solid #cbd5e1;
          font-size: 9px;
          color: #64748b;
          text-align: center;
          line-height: 1.4;
        }
      </style>
    </head>
    <body>
      <div class="print-control-bar no-print">
        <span>Vista de Impresión Oficial — Ficha Técnica ANEXO 2</span>
        <div class="print-control-btns">
          <button class="print-btn" onclick="window.print()">
            🖨️ Imprimir / Guardar como PDF
          </button>
          <button class="close-btn" onclick="window.close()">
            ✕ Cerrar ventana
          </button>
        </div>
      </div>

      <div class="peru-topbar"></div>

      <header class="app-header-print">
        <div class="header-brand-print">
          <img src="${logoUrl}" alt="República del Perú - Ministerio del Ambiente">
          <div class="brand-text-print">
            <h1>Base de Datos de Cooperación Internacional en el sector Ambiente</h1>
            <span>Oficina General de Cooperación y Asuntos Internacionales</span>
          </div>
        </div>
        <div class="header-stamp-print">
          <strong>FICHA TÉCNICA INSTITUCIONAL</strong><br>
          Fecha de emisión: ${today}<br>
          ID: <strong>${p.id}</strong>
        </div>
      </header>

      <div class="apec-tab-active-print">
        FICHA TÉCNICA
      </div>

      <!-- Tabla de Resumen Superior APEC: ID - REPOSICIÓN GEF - ACRÓNIMO - TIPO -->
      <table class="apec-summary-table tech-sheet-summary">
        <tbody>
          <tr>
            <th class="apec-label" style="width: 7%;">ID:</th>
            <td class="apec-value" style="width: 13%; font-family: 'JetBrains Mono', monospace; font-weight: 700; color: #005a36;">${p.id}</td>
            <th class="apec-label" style="width: 14%;">Reposición GEF:</th>
            <td class="apec-value" style="width: 19%;">${formatGefCycleWithPeriod(p.gefPhase) || "—"}</td>
            <th class="apec-label" style="width: 10%;">Acrónimo:</th>
            <td class="apec-value" style="width: 11%; font-weight: 600;">${p.acronym || "—"}</td>
            <th class="apec-label" style="width: 8%;">Tipo:</th>
            <td class="apec-value" style="width: 18%;">${projectTypeLabel || "—"}</td>
          </tr>
        </tbody>
      </table>

      <!-- Formulario Principal Continuo APEC: Orden Oficial ANEXO 2 -->
      <table class="apec-form-table tech-sheet">
        <tbody>
          <!-- 1. Nombre -->
          <tr>
            <td class="apec-form-label">
              Nombre
            </td>
            <td class="apec-form-val tech-identity-name" style="font-weight: 700;">${p.name}</td>
          </tr>

          <!-- 2. Nombre en ingles -->
          <tr>
            <td class="apec-form-label">Nombre en inglés</td>
            <td class="apec-form-val tech-identity-english" style="color: #475569;">${p.nameEn || "—"}</td>
          </tr>

          <!-- 3. Objetivo -->
          <tr>
            <td class="apec-form-label">
              Objetivo
            </td>
            <td class="apec-form-val">${(p.objective ?? p.description) || "—"}</td>
          </tr>

          <!-- 4. Indicadores -->
          <tr>
            <td class="apec-form-label">Indicadores</td>
            <td class="apec-form-val">
              <table class="apec-cell-table tech-indicators-table">
                <thead>
                  <tr>
                    <th>Indicadores</th>
                    <th style="text-align: right;">Meta</th>
                  </tr>
                </thead>
                <tbody>
                  ${official ? technicalIndicators(official.indicators).map(r=>`<tr><td>${r.label}</td><td>${r.target}</td></tr>`).join("") + (technicalIndicatorNote(official.indicatorNote) ? `<tr><td colspan="2">${technicalIndicatorNote(official.indicatorNote)}</td></tr>` : "") : `
                  <tr>
                    <td>Hectáreas de ecosistemas bajo conservación y manejo sostenible</td>
                    <td style="text-align: right; font-weight: 700;">${p.impact?.targetHectares || "—"}</td>
                  </tr>
                  <tr>
                    <td>Beneficiarios directos (con enfoque de género e intercultural)</td>
                    <td style="text-align: right; font-weight: 700;">${p.impact?.directBeneficiaries || "—"}</td>
                  </tr>
                  <tr>
                    <td>Comunidades nativas y campesinas fortalecidas</td>
                    <td style="text-align: right; font-weight: 700;">${p.impact?.communitiesCount || "—"}</td>
                  </tr>
                  <tr>
                    <td>Reducción o captura directa de gases de efecto invernadero (GEI)</td>
                    <td style="text-align: right; font-weight: 700;">${p.impact?.co2Reduction || "—"}</td>
                  </tr>
`}
                </tbody>
              </table>
            </td>
          </tr>

          <!-- 5. Componentes -->
          <tr>
            <td class="apec-form-label">
              Componentes
            </td>
            <td class="apec-form-val">
              <table class="apec-cell-table tech-components-table">
                <thead>
                  <tr>
                    <th style="width: 40px; text-align: center;">#</th>
                    <th style="width: 24%;">Título</th>
                    <th>Descripción Técnica y Metas</th>
                  </tr>
                </thead>
                <tbody>
                  ${components.map((comp, idx) => `
                    <tr>
                      <td style="text-align: center; font-weight: 700;">C${comp.number || idx + 1}</td>
                      <td style="font-weight: 600;">${comp.title}</td>
                      <td style="white-space: pre-wrap;">${componentResultParts(comp.description || "—").map(({text, emphasis}) => emphasis ? `<strong class="tech-result-label">${text}</strong>` : text).join("")}</td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </td>
          </tr>

          <!-- 6. Resultado esperado -->
          <tr>
            <td class="apec-form-label">Resultado esperado</td>
            <td class="apec-form-val">${p.expectedOutcome || "—"}</td>
          </tr>

          <!-- 7. Area focal -->
          <tr>
            <td class="apec-form-label">
              Área focal
            </td>
            <td class="apec-form-val">
              <div class="tech-focal-list">${focalAreas.length ? focalAreas.map(area => `<div>${area}</div>`).join("") : "—"}</div>
            </td>
          </tr>

          <!-- 8. Tratado relacionado -->
          <tr>
            <td class="apec-form-label">Tratado relacionado</td>
            <td class="apec-form-val">
              <div class="tech-treaty-list">${treaties.length ? treaties.map(treaty => `<div>${treaty}</div>`).join("") : "—"}</div>
            </td>
          </tr>

          <!-- 9. Alcance -->
          <tr>
            <td class="apec-form-label">Alcance</td>
            <td class="apec-form-val">
              ${scopeHtml}
            </td>
          </tr>

          <!-- 10. Financiamiento -->
          <tr>
            <td class="apec-form-label">
              Financiamiento
            </td>
            <td class="apec-form-val tech-financing">
              <table class="apec-cell-table" style="margin-bottom: 10px;">
                <thead>
                  <tr>
                    <th style="width: 36px; text-align: center;">#</th>
                    <th>Componentes con Asignación Presupuestal</th>
                    <th style="width: 195px; text-align: right; white-space: nowrap;">Presupuesto Inicial Aprobado</th>
                  </tr>
                </thead>
                <tbody>
                  ${components.map((comp, idx) => `
                    <tr>
                      <td style="text-align: center; font-weight: 700;">C${comp.number || idx + 1}</td>
                      <td>${comp.title}</td>
                      <td style="text-align: right; font-weight: 700;">${formatUSD(comp.budgetUSD)}</td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>

              <table class="apec-cell-table">
                <thead>
                  <tr>
                    <th>Financiamiento GEF</th>
                    <th style="width: 195px; text-align: right; white-space: nowrap;">${formatUSD(totalGefResourcesUSD)}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      <div>Donación GEF</div>
                      ${official?.pmcUSD !== undefined ? `<div class="tech-finance-pmc-note">* Incluye el costo de gestión del proyecto (${formatUSD(official.pmcUSD)})</div>` : ""}
                    </td>
                    <td style="text-align: right; font-weight: 700; color: #005a36;">${formatUSD(donationUSD)}</td>
                  </tr>
                  <tr>
                    <td>Subvención para la preparación del proyecto (PPG - Project Preparation Grant)</td>
                    <td style="text-align: right;">${formatUSD(ppgUSD)}</td>
                  </tr>
                  <tr>
                    <td>Tarifa de la agencia implementadora (FEE - Implementing Agency Fee)</td>
                    <td style="text-align: right;">${formatUSD(feeUSD)}</td>
                  </tr>
                  <tr class="tech-finance-section-head">
                    <th>Cofinanciamiento</th>
                    <th style="text-align: right; white-space: nowrap;">${formatUSD(totalCofinancingUSD)}</th>
                  </tr>
                  <tr>
                    <td>Contrapartida Perú</td>
                    <td style="text-align: right;">${formatUSD(cofinancingUSD ?? 0)}</td>
                  </tr>
                  <tr>
                    <td>Otras contrapartidas</td>
                    <td style="text-align: right;">${formatUSD(otherCofinancingUSD)}</td>
                  </tr>
                  <tr class="tech-finance-total">
                    <td>TOTAL DEL PROYECTO</td>
                    <td style="text-align: right; color: #005a36;">${formatUSD(finance.totalProjectUSD)}</td>
                  </tr>
                </tbody>
              </table>
              ${technicalFinanceNote(finance.sourceNote) ? `<p>${technicalFinanceNote(finance.sourceNote)}</p>` : ""}
            </td>
          </tr>

          <!-- 11. Agencia implementadora -->
          <tr>
            <td class="apec-form-label">Agencia implementadora</td>
            <td class="apec-form-val" style="padding: 0;">
              <table class="apec-cell-row-table tech-agency-table">
                <tbody>
                  ${(governance.implementingAgencyContacts?.length ? governance.implementingAgencyContacts : [agencyContact]).map(c=>`<tr><td style="width: 30%;">${c.name}</td><td style="width: 16%;">${c.contactPerson||"Pendiente"}</td><td style="width: 33%;">${c.role||"Pendiente"}</td><td style="width: 21%;">${c.email||"Pendiente"}</td></tr>`).join("")}
                </tbody>
              </table>
            </td>
          </tr>

          <tr>
            <td class="apec-form-label">Entidad Ejecutora</td>
            <td class="apec-form-val">${p.governance?.executingEntity || "Pendiente"}</td>
          </tr>
          <tr>
            <td class="apec-form-label">Entidad de Apoyo en la ejecución</td>
            <td class="apec-form-val">${p.governance?.executionSupportEntity || "Pendiente"}</td>
          </tr>

          <!-- 12. Gobernanzas -->
          <tr>
            <td class="apec-form-label">Gobernanzas</td>
            <td class="apec-form-val">
              <div style="display: flex; flex-direction: column; gap: 5px;">
                <div><span style="color: #475569; font-weight: 600;">Agencia Implementadora:</span> ${p.agency || agencyContact.name || "—"}</div>
                <div><span style="color: #475569; font-weight: 600;">Entidad del Sector Ambiente:</span> ${p.entity || governance.leadingEntity || "—"} ${""}</div>
                <div><span style="color: #475569; font-weight: 600;">Beneficiarios:</span> ${governance.beneficiaryRep || "Pendiente"}</div>
                <div><span style="color: #475569; font-weight: 600;">Comité Directivo (Presidencia):</span> ${governance.steeringCommittee ?? "MINAM"}</div>
              </div>
            </td>
          </tr>

          <!-- 13. Dirección General -->
          <tr>
            <td class="apec-form-label">Dirección General</td>
            <td class="apec-form-val">${governance.minamDirection || "—"}</td>
          </tr>

          <!-- 14. Director/a nacional + Equipo MINAM de apoyo al DNP -->
          <tr>
            <td class="apec-form-label">
              Director/a nacional
            </td>
            <td class="apec-form-val" style="padding: 0;">
              <table class="apec-cell-row-table">
                <tbody>
                  <tr>
                    <td style="width: 21%; font-weight: 600;">${director.name}</td>
                    <td style="width: 55%;">${director.role}</td>
                    <td style="width: 24%;">${director.email}</td>
                  </tr>
                </tbody>
              </table>
              ${team.length ? `
              <table class="apec-cell-row-table tech-dnp-team-table">
                <thead>
                  <tr>
                    <th colspan="3">Equipo MINAM de apoyo al DNP</th>
                  </tr>
                </thead>
                <tbody>
                  ${teamRowsHtml}
                </tbody>
              </table>` : ""}
            </td>
          </tr>
        </tbody>
      </table>

      <div class="footer-note-print">
        Documento oficial emitido a través de la Base de Datos de Cooperación Internacional en el sector Ambiente — MINAM.<br>
        OGCAI · Oficina General de Cooperación y Asuntos Internacionales · cooperacion@minam.gob.pe · Sede Central: Av. Antonio Miroquesada 425, Magdalena del Mar, Lima.
      </div>

    </body>
    </html>
  `;

  printWindow.document.write(printHtml);
  printWindow.document.close();
  const target = printWindow;
  if (target.document.readyState === "complete") target.print();
  else target.addEventListener("load", () => target.print(), {once:true});
}
