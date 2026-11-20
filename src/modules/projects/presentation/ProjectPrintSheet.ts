import type { Project, StaffContact, ProjectTeamMember, ProjectComponent } from "../domain/Project";
import { formatGefCycleWithPeriod } from "../domain/GefPhases";

export function printProjectTechSheet(p: Project): void {
  const today = new Date().toLocaleDateString("es-PE", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const isNational = (p.scope || "").toLowerCase() === "nacional";

  // Formato monetario idéntico a la web
  const formatUSD = (n?: number) => {
    if (n === undefined || n === null) return "—";
    return "US$ " + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  // Estructura financiera según ANEXO 2 MINAM
  const finance = p.finance || {
    donationUSD: p.amountUSD || 4000000,
    totalProjectUSD: (p.amountUSD || 4000000) * 3,
    national: {
      ppgUSD: 150000,
      ppgFeeUSD: 14250,
      executionBudgetUSD: (p.amountUSD || 4000000) - 150000,
      executionFeeUSD: Math.round(((p.amountUSD || 4000000) - 150000) * 0.095),
      adminCostsExecutingEntityUSD: 180000,
      cofinancingCountryUSD: (p.amountUSD || 4000000) * 2.5,
    },
    regionalGlobal: {
      totalExecutionBudgetUSD: (p.amountUSD || 4000000) * 2.5,
      peruExecutionBudgetUSD: p.amountUSD || 4000000,
      adminCostsExecutingEntityUSD: 250000,
      cofinancingCountryUSD: (p.amountUSD || 4000000) * 2,
    },
    ppgUSD: 150000,
    feeUSD: 380000,
    cofinancingUSD: (p.amountUSD || 4000000) * 2.5,
    peruBudgetUSD: p.amountUSD || 4000000,
  };

  // Gobernanza institucional ANEXO 2 MINAM
  const governance = p.governance || {
    leadingEntity: p.entity || "MINAM",
    leadingSector: "",
    minamDirection: "Dirección General de Diversidad Biológica (DGDB)",
    nationalDirector: {
      name: "Biól. José Álvarez Alonso",
      email: "jalvarez@minam.gob.pe",
      role: "Director General de Diversidad Biológica",
    },
    specialist: {
      name: "Ing. Carmen Rosa Benítez",
      email: "cbenitez@minam.gob.pe",
      role: "Especialista en Gestión de Ecosistemas y Biodiversidad",
    },
    implementingAgencyContact: {
      name: p.agency || "PNUD",
      contactPerson: "Mg. Sofía Castro",
      email: "sofia.castro@undp.org",
      role: "Oficial de Programa de Ambiente y Sostenibilidad",
    },
    executingEntity: "Servicio Nacional de Áreas Naturales Protegidas por el Estado (SERNANP)",
    executingEntityContact: {
      name: "SERNANP",
      contactPerson: "Blgo. Pedro Gamboa Moquillaza",
      email: "pgamboa@sernanp.gob.pe",
      role: "Coordinador General de Proyectos",
    },
    minamRep: "Viceministerio de Desarrollo Estratégico de los Recursos Naturales",
    agencyRep: `${p.agency || "PNUD"} - Representación Residente en el Perú`,
    beneficiaryRep: "Gobiernos Regionales, Gobiernos Locales y Organizaciones de la Sociedad Civil",
    steeringCommittee: "Comité Directivo Tripartito MINAM - Agencia - Ejecutora",
    projectTeam: [
      {
        name: "Lic. Miguel Ángel Vásquez",
        role: "Coordinador General de Proyecto (UGP)",
        organization: "Agencia Implementadora",
        isPermanent: true,
      },
      {
        name: "Econ. Patricia Morales Wong",
        role: "Especialista de Administración y Adquisiciones",
        organization: "Agencia Implementadora",
        isPermanent: true,
      },
      {
        name: "Ing. Carlos Mendoza R.",
        role: "Especialista Técnico de Campo y Enlace Regional",
        organization: "Entidad Ejecutora",
        isPermanent: true,
      },
      {
        name: "Lic. Diana Flores P.",
        role: "Especialista en Monitoreo, Evaluación y Salvaguardas",
        organization: "Entidad Ejecutora",
        isPermanent: true,
      },
    ],
  };

  const director: StaffContact = typeof governance.nationalDirector === "object" && governance.nationalDirector !== null
    ? governance.nationalDirector
    : { name: String(governance.nationalDirector || "No designado"), email: "contacto@minam.gob.pe", role: "Director Nacional" };

  const specialist: StaffContact = typeof governance.specialist === "object" && governance.specialist !== null
    ? governance.specialist
    : { name: String(governance.specialist || "No designado"), email: "contacto@minam.gob.pe", role: "Especialista Encargado" };

  const agencyContact: StaffContact = typeof governance.implementingAgencyContact === "object" && governance.implementingAgencyContact !== null
    ? governance.implementingAgencyContact
    : { name: p.agency || "Agencia", contactPerson: "Punto de contacto institucional", email: "contacto@agencia.org", role: "Oficial de Proyecto" };

  const execContact: StaffContact = typeof governance.executingEntityContact === "object" && governance.executingEntityContact !== null
    ? governance.executingEntityContact
    : { name: governance.executingEntity || "Entidad Ejecutora", contactPerson: "Coordinador Institucional", email: "contacto@ejecutora.gob.pe", role: "Enlace Técnico" };

  const team: ProjectTeamMember[] = governance.projectTeam && governance.projectTeam.length > 0
    ? governance.projectTeam
    : [
        {
          name: "Lic. Miguel Ángel Vásquez",
          role: "Coordinador General de Proyecto (UGP)",
          organization: p.agency || "Agencia Implementadora",
          isPermanent: true,
        },
        {
          name: "Econ. Patricia Morales Wong",
          role: "Especialista de Administración y Finanzas",
          organization: p.agency || "Agencia Implementadora",
          isPermanent: true,
        },
        {
          name: "Ing. Carlos Mendoza R.",
          role: "Especialista Técnico de Monitoreo",
          organization: governance.executingEntity || "Entidad Ejecutora",
          isPermanent: true,
        },
      ];

  const components: ProjectComponent[] = p.components && p.components.length > 0
    ? p.components
    : [
        {
          number: 1,
          title: "Fortalecimiento del marco institucional, normativo y gobernanza multinivel",
          description: "Mecanismos de coordinación intersectorial, políticas públicas y capacidades técnicas operativas.",
          budgetUSD: Math.round(finance.donationUSD * 0.35),
        },
        {
          number: 2,
          title: "Gestión sostenible de paisajes, restauración ecológica y cadenas de valor",
          description: "Implementación en campo de prácticas sostenibles, conservación de biodiversidad y bionegocios comunitarios.",
          budgetUSD: Math.round(finance.donationUSD * 0.40),
        },
        {
          number: 3,
          title: "Monitoreo, gestión del conocimiento y lecciones aprendidas",
          description: "Sistemas de información, auditorías independientes y réplica de buenas prácticas a escala nacional.",
          budgetUSD: Math.round(finance.donationUSD * 0.25),
        },
      ];

  // Filas del equipo
  const teamRowsHtml = team
    .map(
      (m) => `
      <tr>
        <td>${m.name}</td>
        <td>${m.role}</td>
        <td>${m.organization || "Unidad de Gestión del Proyecto (UGP)"}</td>
        <td>contacto@proyecto-minam.gob.pe</td>
      </tr>`
    )
    .join("");

  // Filas de componentes
  const componentsRowsHtml = components
    .map(
      (comp, idx) => `
      <tr>
        <td style="text-align: center;">C${comp.number || idx + 1}</td>
        <td>${comp.title}</td>
        <td>${comp.description || "—"}</td>
        <td style="text-align: right;">${formatUSD(comp.budgetUSD)}</td>
      </tr>`
    )
    .join("");

  // Alcance
  const scopeHtml = isNational
    ? `<div style="display: flex; flex-direction: column; gap: 3px;">
        <div><span style="color: #475569;">Ámbito:</span> Nacional</div>
        <div><span style="color: #475569;">Región / Departamento:</span> ${p.region || "Multiregional"}</div>
        <div><span style="color: #475569;">Provincia:</span> ${p.province || p.region || "Multiregional"}</div>
        <div><span style="color: #475569;">Distrito:</span> ${p.district || "Distritos priorizados de la cuenca"}</div>
      </div>`
    : `<div style="display: flex; flex-direction: column; gap: 3px;">
        <div><span style="color: #475569;">Ámbito:</span> ${p.scope} (Regional / Global)</div>
        <div><span style="color: #475569;">Países participantes:</span> ${p.participatingCountries?.join(", ") || `${p.country || "Perú"} y países fronterizos`}</div>
        <div><span style="color: #475569;">Región Transfronteriza / Cuenca:</span> ${p.transboundaryRegion || "Cuenca transfronteriza compartida"}</div>
      </div>`;

  // Financiamiento
  const financeTableHtml = isNational
    ? `<table class="apec-cell-table">
        <thead>
          <tr>
            <th>Si el ámbito es Nacional, precisar el Financiamiento:</th>
            <th style="text-align: right;">Monto Asignado</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>- PPG (Project Preparation Grant)</td>
            <td style="text-align: right;">${formatUSD(finance.national?.ppgUSD)}</td>
          </tr>
          <tr>
            <td>- FEE del PPG (Comisión de la Agencia Implementadora)</td>
            <td style="text-align: right;">${formatUSD(finance.national?.ppgFeeUSD)}</td>
          </tr>
          <tr>
            <td>- Presupuesto de Ejecución</td>
            <td style="text-align: right;">${formatUSD(finance.national?.executionBudgetUSD)}</td>
          </tr>
          <tr>
            <td>- FEE de la Ejecución (Comisión de la Agencia Implementadora)</td>
            <td style="text-align: right;">${formatUSD(finance.national?.executionFeeUSD)}</td>
          </tr>
          <tr>
            <td>- Costos administrativos de Entidad Ejecutora, si corresponde</td>
            <td style="text-align: right;">${formatUSD(finance.national?.adminCostsExecutingEntityUSD)}</td>
          </tr>
          <tr>
            <td>- Cofinanciamiento País</td>
            <td style="text-align: right;">${formatUSD(finance.national?.cofinancingCountryUSD)}</td>
          </tr>
        </tbody>
      </table>`
    : `<table class="apec-cell-table">
        <thead>
          <tr>
            <th>Si el ámbito es Regional o Global, precisar el Financiamiento:</th>
            <th style="text-align: right;">Monto Asignado</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>- Presupuesto de Ejecución total</td>
            <td style="text-align: right;">${formatUSD(finance.regionalGlobal?.totalExecutionBudgetUSD)}</td>
          </tr>
          <tr>
            <td>- Presupuesto de Ejecución Perú</td>
            <td style="text-align: right;">${formatUSD(finance.regionalGlobal?.peruExecutionBudgetUSD)}</td>
          </tr>
          <tr>
            <td>- Costos administrativos de Entidad Ejecutora, si corresponde</td>
            <td style="text-align: right;">${formatUSD(finance.regionalGlobal?.adminCostsExecutingEntityUSD)}</td>
          </tr>
          <tr>
            <td>- Cofinanciamiento País</td>
            <td style="text-align: right;">${formatUSD(finance.regionalGlobal?.cofinancingCountryUSD)}</td>
          </tr>
        </tbody>
      </table>`;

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
          <img src="${logoUrl}" alt="República del Perú - Ministerio del Ambiente" onerror="this.style.display='none'">
          <div class="brand-text-print">
            <h1>Base de Datos de Cooperación Internacional en el sector Ambiente</h1>
            <span>Oficina General de Cooperación y Asuntos Internacionales</span>
          </div>
        </div>
        <div class="header-stamp-print">
          <strong>FICHA TÉCNICA INSTITUCIONAL</strong><br>
          Fecha de emisión: ${today}<br>
          Código Oficial: <strong>${p.id}</strong>
        </div>
      </header>

      <div class="apec-tab-active-print">
        FICHA TÉCNICA
      </div>

      <!-- Tabla de Resumen Superior APEC (4 columnas) -->
      <table class="apec-summary-table">
        <tbody>
          <tr>
            <th class="apec-label">Nombre oficial:</th>
            <td class="apec-value">${p.name}</td>
            <th class="apec-label">Año de Aprobación:</th>
            <td class="apec-value">${p.year}</td>
          </tr>
          <tr>
            <th class="apec-label">Código:</th>
            <td class="apec-value">${p.id} ${p.acronym ? `(${p.acronym})` : ""}</td>
            <th class="apec-label">N° GEF:</th>
            <td class="apec-value">
              <span class="apec-badge-cycle">${formatGefCycleWithPeriod(p.gefPhase)}</span>
            </td>
          </tr>
          <tr>
            <th class="apec-label">Tipo:</th>
            <td class="apec-value">${p.type}</td>
            <th class="apec-label">Estado actual:</th>
            <td class="apec-value">${p.status}</td>
          </tr>
          <tr>
            <th class="apec-label">Área focal:</th>
            <td class="apec-value">${p.focal || "Multitemático"}</td>
            <th class="apec-label">Tratado Relacionado:</th>
            <td class="apec-value">${p.treaty || "—"}</td>
          </tr>
        </tbody>
      </table>

      <!-- Formulario Principal Continuo APEC (2 columnas) con ANEXO 2 MINAM -->
      <table class="apec-form-table">
        <tbody>
          <tr>
            <td class="apec-form-label">Código</td>
            <td class="apec-form-val">${p.id}</td>
          </tr>

          <tr>
            <td class="apec-form-label">
              Nombre oficial<span class="apec-req-star">*</span>
            </td>
            <td class="apec-form-val">
              ${p.name}
            </td>
          </tr>

          <tr>
            <td class="apec-form-label">Acrónimo o siglas</td>
            <td class="apec-form-val">${p.acronym || "—"}</td>
          </tr>

          <tr>
            <td class="apec-form-label">
              Periodo de ejecución<span class="apec-req-star">*</span>
            </td>
            <td class="apec-form-val" style="padding: 0;">
              <table class="apec-cell-row-table">
                <tbody>
                  <tr>
                    <td style="width: 33%;">
                      <span style="color: #475569;">Fecha de aprobación: </span>
                      ${p.approvalDate || "15/05/2021"}
                    </td>
                    <td style="width: 33%;">
                      <span style="color: #475569;">Fecha de inicio: </span>
                      ${p.start || "01/10/2021"}
                    </td>
                    <td style="width: 34%;">
                      <span style="color: #475569;">Fecha de término esperado: </span>
                      ${p.end || "30/09/2026"}
                    </td>
                  </tr>
                </tbody>
              </table>
            </td>
          </tr>

          <tr>
            <td class="apec-form-label">
              Área focal<span class="apec-req-star">*</span>
            </td>
            <td class="apec-form-val">
              ${p.focal}
            </td>
          </tr>

          <tr>
            <td class="apec-form-label">Tratado Relacionado</td>
            <td class="apec-form-val">
              ${p.treaty || "—"}
            </td>
          </tr>

          <tr>
            <td class="apec-form-label">Tipo</td>
            <td class="apec-form-val">
              ${p.type} (Proyecto Individual / Programa Integrado / Actividad Habilitante)
            </td>
          </tr>

          <tr>
            <td class="apec-form-label">Estado actual</td>
            <td class="apec-form-val">
              ${p.status} (Fase de Diseño / Fase de Ejecución / Fase de Cierre)
            </td>
          </tr>

          <tr>
            <td class="apec-form-label">
              Entidad líder<span class="apec-req-star">*</span>
            </td>
            <td class="apec-form-val">
              ${p.entity || governance.leadingEntity || "MINAM"}
              ${
                governance.leadingSector && governance.leadingSector.trim() !== ""
                  ? `<span style="margin-left: 6px; color: #64748b;">(Sector: ${governance.leadingSector})</span>`
                  : `<span style="margin-left: 6px; color: #64748b;">(Sector Ambiental - MINAM)</span>`
              }
            </td>
          </tr>

          <tr>
            <td class="apec-form-label">Dirección General encargada</td>
            <td class="apec-form-val">
              ${governance.minamDirection || "Dirección General de Diversidad Biológica (DGDB)"}
            </td>
          </tr>

          <tr>
            <td class="apec-form-label">
              Director Nacional (Nombre, cargo, correo)<span class="apec-req-star">*</span>
            </td>
            <td class="apec-form-val" style="padding: 0;">
              <table class="apec-cell-row-table">
                <tbody>
                  <tr>
                    <td style="width: 30%;">${director.name}</td>
                    <td style="width: 44%;">${director.role}</td>
                    <td style="width: 26%;">${director.email}</td>
                  </tr>
                </tbody>
              </table>
            </td>
          </tr>

          <tr>
            <td class="apec-form-label">
              Especialista encargado (Nombre, cargo, correo)<span class="apec-req-star">*</span>
            </td>
            <td class="apec-form-val" style="padding: 0;">
              <table class="apec-cell-row-table">
                <tbody>
                  <tr>
                    <td style="width: 30%;">${specialist.name}</td>
                    <td style="width: 44%;">${specialist.role}</td>
                    <td style="width: 26%;">${specialist.email}</td>
                  </tr>
                </tbody>
              </table>
            </td>
          </tr>

          <tr>
            <td class="apec-form-label">Agencia Implementadora y punto de contacto</td>
            <td class="apec-form-val" style="padding: 0;">
              <table class="apec-cell-row-table">
                <tbody>
                  <tr>
                    <td style="width: 16%;">${p.agency || "PNUD"}</td>
                    <td style="width: 27%;">${agencyContact.contactPerson || agencyContact.name}</td>
                    <td style="width: 35%;">${agencyContact.role}</td>
                    <td style="width: 22%;">${agencyContact.email}</td>
                  </tr>
                </tbody>
              </table>
            </td>
          </tr>

          <tr>
            <td class="apec-form-label">Entidad Ejecutora y punto de contacto</td>
            <td class="apec-form-val" style="padding: 0;">
              <table class="apec-cell-row-table">
                <tbody>
                  <tr>
                    <td style="width: 16%;">${governance.executingEntity || "SERNANP"}</td>
                    <td style="width: 27%;">${execContact.contactPerson || execContact.name}</td>
                    <td style="width: 35%;">${execContact.role}</td>
                    <td style="width: 22%;">${execContact.email}</td>
                  </tr>
                </tbody>
              </table>
            </td>
          </tr>

          <tr>
            <td class="apec-form-label">
              Equipo técnico (staff contratado por la Agencia Implementadora o Entidad Ejecutora) [personal permanente]
            </td>
            <td class="apec-form-val">
              <table class="apec-cell-table">
                <thead>
                  <tr>
                    <th>Nombres y Apellidos</th>
                    <th>Cargo / Función</th>
                    <th>Entidad de Contratación</th>
                    <th>Correo Electrónico</th>
                  </tr>
                </thead>
                <tbody>
                  ${teamRowsHtml}
                </tbody>
              </table>
            </td>
          </tr>

          <tr>
            <td class="apec-form-label">Gobernanza</td>
            <td class="apec-form-val">
              <div style="display: flex; flex-direction: column; gap: 4px;">
                <div><span style="color: #475569;">Representante de MINAM o Sector encargado:</span> ${governance.minamRep}</div>
                <div><span style="color: #475569;">Representante de Agencia Implementadora:</span> ${governance.agencyRep}</div>
                <div><span style="color: #475569;">Representante de Beneficiarios:</span> ${governance.beneficiaryRep}</div>
                <div><span style="color: #475569;">Órgano Colegiado:</span> ${governance.steeringCommittee || "Comité Directivo Nacional del Proyecto (CDN)"}</div>
              </div>
            </td>
          </tr>

          <tr>
            <td class="apec-form-label">Alcance</td>
            <td class="apec-form-val">
              ${scopeHtml}
            </td>
          </tr>

          <tr>
            <td class="apec-form-label">
              Financiamiento<span class="apec-req-star">*</span>
            </td>
            <td class="apec-form-val">
              ${financeTableHtml}
              <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 8px; padding-top: 6px; border-top: 1px dashed #bcdacb; font-size: 11.5px; flex-wrap: wrap; gap: 8px;">
                <div>
                  <span style="margin-right: 14px;"><span style="color: #475569;">Total Donación GEF:</span> ${formatUSD(finance.donationUSD)}</span>
                  <span><span style="color: #475569;">Total Financiamiento:</span> ${formatUSD(finance.totalProjectUSD)}</span>
                </div>
              </div>
            </td>
          </tr>

          <tr>
            <td class="apec-form-label">
              Objetivo<span class="apec-req-star">*</span>
            </td>
            <td class="apec-form-val">
              ${p.objective || p.description || "Fortalecer la conservación y gestión sostenible de ecosistemas prioritarios, restaurar paisajes degradados y consolidar la gobernanza ambiental e indígena en el marco de los compromisos climáticos del Perú."}
            </td>
          </tr>

          <tr>
            <td class="apec-form-label">
              Componentes<span class="apec-req-star">*</span>
            </td>
            <td class="apec-form-val">
              <table class="apec-cell-table">
                <thead>
                  <tr>
                    <th style="width: 40px; text-align: center;">#</th>
                    <th style="width: 35%;">Título</th>
                    <th>Descripción Técnica y Desglose de Metas</th>
                    <th style="width: 135px; text-align: right;">Presupuesto Asignado</th>
                  </tr>
                </thead>
                <tbody>
                  ${componentsRowsHtml}
                </tbody>
              </table>
            </td>
          </tr>
        </tbody>
      </table>

      <div class="footer-note-print">
        Documento oficial emitido a través de la Base de Datos de Cooperación Internacional en el sector Ambiente — MINAM.<br>
        OGCAI · Oficina General de Cooperación y Asuntos Internacionales · cooperacion@minam.gob.pe · Sede Central: Av. Antonio Miroquesada 425, Magdalena del Mar, Lima.
      </div>

      <script>
        window.onload = function() {
          setTimeout(function() {
            window.print();
          }, 300);
        };
      </script>
    </body>
    </html>
  `;

  printWindow.document.write(printHtml);
  printWindow.document.close();
}
