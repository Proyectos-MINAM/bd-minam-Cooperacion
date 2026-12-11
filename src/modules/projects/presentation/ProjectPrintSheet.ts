import type { Project, StaffContact, ProjectTeamMember, ProjectComponent } from "../domain/Project";
import { formatGefCycleWithPeriod } from "../domain/GefPhases";

export function printProjectTechSheet(p: Project): void {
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

  const agencyContact: StaffContact = typeof governance.implementingAgencyContact === "object" && governance.implementingAgencyContact !== null
    ? governance.implementingAgencyContact
    : { name: p.agency || "Agencia", contactPerson: "Punto de contacto institucional", email: "contacto@agencia.org", role: "Oficial de Proyecto" };

  const execContact: StaffContact = typeof governance.executingEntityContact === "object" && governance.executingEntityContact !== null
    ? governance.executingEntityContact
    : { name: governance.executingEntity || "Entidad Ejecutora", contactPerson: "Coordinador Institucional", email: "contacto@ejecutora.gob.pe", role: "Enlace Técnico" };

  const team: ProjectTeamMember[] = official ? (governance.projectTeam?.length ? governance.projectTeam : [{name:"Pendiente",role:"Pendiente",organization:"Pendiente"}]) : governance.projectTeam && governance.projectTeam.length > 0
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
        <td>${m.email || "Pendiente"}</td>
      </tr>`
    )
    .join("");

  // Alcance
  const scopeHtml = official ? `<div>Ámbito: Nacional</div>${official.locations.map(l=>`<div>${l.region} / ${l.province} / ${l.district} · ${l.coords.map(x=>x.toFixed(6)).join(", ")} · ${l.altitude} msnm</div>`).join("")}` : isNational ? `Ámbito: Nacional · Región: ${p.region} · Provincia: ${p.province||"—"} · Distrito: ${p.district||"—"}` : `Ámbito: ${p.scope} · Países: ${p.participatingCountries?.join(", ")||p.country}`;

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
          ID: <strong>${p.id}</strong>
        </div>
      </header>

      <div class="apec-tab-active-print">
        FICHA TÉCNICA
      </div>

      <!-- Tabla de Resumen Superior APEC: SOLO ID - REPOSICIÓN GEF - ACRÓNIMO -->
      <table class="apec-summary-table">
        <tbody>
          <tr>
            <th class="apec-label" style="width: 12%;">ID:</th>
            <td class="apec-value" style="width: 21%; font-family: 'JetBrains Mono', monospace; font-weight: 700; color: #005a36;">${p.id}</td>
            <th class="apec-label" style="width: 16%;">Reposición GEF:</th>
            <td class="apec-value" style="width: 23%;">${formatGefCycleWithPeriod(p.gefPhase) || (p.fund === "GEF" ? "GEF-8 (2022–2026)" : "—")}</td>
            <th class="apec-label" style="width: 14%;">Acrónimo:</th>
            <td class="apec-value" style="width: 14%; font-weight: 600;">${p.acronym || "—"}</td>
          </tr>
        </tbody>
      </table>

      <!-- Formulario Principal Continuo APEC: Orden Oficial ANEXO 2 -->
      <table class="apec-form-table">
        <tbody>
          <!-- 1. Nombre -->
          <tr>
            <td class="apec-form-label">
              Nombre<span class="apec-req-star">*</span>
            </td>
            <td class="apec-form-val" style="font-weight: 700;">
              ${p.name}
            </td>
          </tr>

          <!-- 2. Nombre en ingles -->
          <tr>
            <td class="apec-form-label">Nombre en inglés</td>
            <td class="apec-form-val" style="color: #475569;">
              ${p.nameEn ||
                (p.acronym === "CLIMA"
                  ? "Capacity Building for Climate Action in Peru"
                  : p.acronym === "BIODIV-2030"
                  ? "Post-2020 Global Biodiversity Framework and Fragile Ecosystems Restoration"
                  : p.acronym === "AMAZONIA"
                  ? "Sustainable Management and Conservation of Amazonian Ecosystems"
                  : p.acronym === "PUTUMAYO"
                  ? "Binational Integrated Water Resources Management in Putumayo Basin"
                  : p.acronym === "ANDES"
                  ? "Regional Programme for Andean Landscape Restoration"
                  : p.acronym === "MERCURIO-CERO"
                  ? "Elimination of Mercury Use in Artisanal and Small-Scale Gold Mining (ASGM)"
                  : p.acronym === "RESIDUOS"
                  ? "Waste Management and Persistent Organic Pollutants Reduction"
                  : p.name)}
            </td>
          </tr>

          <!-- 3. Objetivo -->
          <tr>
            <td class="apec-form-label">
              Objetivo<span class="apec-req-star">*</span>
            </td>
            <td class="apec-form-val">
              ${p.objective || p.description || "Fortalecer la conservación y gestión sostenible de ecosistemas prioritarios, restaurar paisajes degradados y consolidar la gobernanza ambiental e indígena en el marco de los compromisos climáticos del Perú."}
            </td>
          </tr>

          <!-- 4. Indicadores -->
          <tr>
            <td class="apec-form-label">Indicadores</td>
            <td class="apec-form-val">
              <table class="apec-cell-table">
                <thead>
                  <tr>
                    <th>Indicador Estratégico</th>
                    <th style="text-align: right;">Meta Programada</th>
                  </tr>
                </thead>
                <tbody>
                  ${official ? official.indicators.map(r=>`<tr><td>${r.label}</td><td>${r.target}</td></tr>`).join("") + (official.indicatorNote ? `<tr><td colspan="2">${official.indicatorNote}</td></tr>` : "") : `
                  <tr>
                    <td>Hectáreas de ecosistemas bajo conservación y manejo sostenible</td>
                    <td style="text-align: right; font-weight: 700;">${p.impact?.targetHectares || "1,250,000 ha"}</td>
                  </tr>
                  <tr>
                    <td>Beneficiarios directos (con enfoque de género e intercultural)</td>
                    <td style="text-align: right; font-weight: 700;">${p.impact?.directBeneficiaries || "48,500 personas (49% mujeres)"}</td>
                  </tr>
                  <tr>
                    <td>Comunidades nativas y campesinas fortalecidas</td>
                    <td style="text-align: right; font-weight: 700;">${p.impact?.communitiesCount || "32 comunidades"}</td>
                  </tr>
                  <tr>
                    <td>Reducción o captura directa de gases de efecto invernadero (GEI)</td>
                    <td style="text-align: right; font-weight: 700;">${p.impact?.co2Reduction || "3.8 Mt CO2eq"}</td>
                  </tr>
`}
                </tbody>
              </table>
            </td>
          </tr>

          <!-- 5. Componentes -->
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
                    <th>Descripción Técnica y Metas</th>
                  </tr>
                </thead>
                <tbody>
                  ${components.map((comp, idx) => `
                    <tr>
                      <td style="text-align: center; font-weight: 700;">C${comp.number || idx + 1}</td>
                      <td style="font-weight: 600;">${comp.title}</td>
                      <td>${comp.description || "—"}</td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </td>
          </tr>

          <!-- 6. Resultado esperado -->
          <tr>
            <td class="apec-form-label">Resultado esperado</td>
            <td class="apec-form-val">
              ${p.expectedOutcome || "Ecosistemas críticos bajo manejo efectivo, capacidades institucionales y comunitarias consolidadas a nivel descentralizado, y reducción de vulnerabilidad climática alineada a las metas del NDC Perú y tratados internacionales."}
            </td>
          </tr>

          <!-- 7. Area focal -->
          <tr>
            <td class="apec-form-label">
              Área focal<span class="apec-req-star">*</span>
            </td>
            <td class="apec-form-val">
              ${p.focal || "Multitemático"}
            </td>
          </tr>

          <!-- 8. Tratado relacionado -->
          <tr>
            <td class="apec-form-label">Tratado relacionado</td>
            <td class="apec-form-val">
              ${p.treaty || "—"}
            </td>
          </tr>

          <!-- 9. Alcance -->
          <tr>
            <td class="apec-form-label">Alcance</td>
            <td class="apec-form-val">
              ${scopeHtml}
            </td>
          </tr>

          <!-- 10. Financiamiento (Componentes con financiamiento + Financiamiento Perú - Costos administrativos eliminados) -->
          <tr>
            <td class="apec-form-label">
              Financiamiento<span class="apec-req-star">*</span>
            </td>
            <td class="apec-form-val">
              <div style="margin-bottom: 6px; font-weight: 600; font-size: 11px;">Componentes con Asignación Presupuestal:</div>
              <table class="apec-cell-table" style="margin-bottom: 10px;">
                <thead>
                  <tr>
                    <th style="width: 36px; text-align: center;">#</th>
                    <th>Componente</th>
                    <th style="width: 140px; text-align: right;">Presupuesto Asignado</th>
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

              <div style="margin-bottom: 6px; font-weight: 600; font-size: 11px;">Estructura de Financiamiento:</div>
              <table class="apec-cell-table">
                <thead>
                  <tr>
                    <th>Fuente de Financiamiento</th>
                    <th style="text-align: right;">Monto Asignado (USD)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>- Donación GEF (Subvención Neta)</td>
                    <td style="text-align: right; font-weight: 700; color: #005a36;">${formatUSD(finance.donationUSD)}</td>
                  </tr>
                  <tr>
                    <td>- Financiamiento Perú (Contrapartida Nacional y Socios)</td>
                    <td style="text-align: right; font-weight: 700; color: #0284c7;">${official ? formatUSD(finance.cofinancingUSD ?? finance.national?.cofinancingCountryUSD) : formatUSD(finance.cofinancingUSD || finance.national?.cofinancingCountryUSD || Math.round(finance.donationUSD * 3.5))}</td>
                  </tr>
                  <tr>
                    <td>- PPG (Project Preparation Grant)</td>
                    <td style="text-align: right;">${official ? formatUSD(finance.ppgUSD ?? finance.national?.ppgUSD) : formatUSD(finance.national?.ppgUSD || 200000)}</td>
                  </tr>
                  <tr>
                    <td>- FEE de la Agencia Implementadora</td>
                    <td style="text-align: right;">${finance.feeBreakdownUSD?.length ? formatUSD(finance.feeUSD)+" ("+finance.feeBreakdownUSD.map(n=>n.toLocaleString("en-US")).join(" + ")+")" : official ? formatUSD(finance.feeUSD ?? finance.national?.executionFeeUSD) : formatUSD(finance.national?.executionFeeUSD || Math.round(finance.donationUSD * 0.09))}</td>
                  </tr>
                  ${official ? `<tr><td>Project Management Cost (PMC) — presupuesto por componentes</td><td>${formatUSD(official.pmcUSD)}</td></tr>` : ""}
                  <tr style="background: #f1f5f9; font-weight: 700;">
                    <td>Total Inversión Proyecto (Donación GEF + Financiamiento Perú)</td>
                    <td style="text-align: right; color: #005a36;">${official ? formatUSD(finance.totalProjectUSD) : formatUSD(finance.donationUSD + (finance.cofinancingUSD || finance.national?.cofinancingCountryUSD || Math.round(finance.donationUSD * 3.5)))}</td>
                  </tr>
                </tbody>
              </table>
              ${finance.sourceNote ? `<p>${finance.sourceNote}</p>` : ""}
            </td>
          </tr>

          <!-- 11. Agencia implementadora GEF -->
          <tr>
            <td class="apec-form-label">Agencia implementadora FMAM</td>
            <td class="apec-form-val" style="padding: 0;">
              <table class="apec-cell-row-table">
                <tbody>
                  ${(governance.implementingAgencyContacts?.length ? governance.implementingAgencyContacts : [agencyContact]).map(c=>`<tr><td>${c.name}</td><td>${c.contactPerson||"Pendiente"}</td><td>${c.role||"Pendiente"}</td><td>${c.email||"Pendiente"}</td></tr>`).join("")}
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
                <div><span style="color: #475569; font-weight: 600;">Agencia Implementadora:</span> ${p.agency || "PNUD"} (${agencyContact.contactPerson || agencyContact.name})</div>
                <div><span style="color: #475569; font-weight: 600;">Entidad Líder:</span> ${p.entity || governance.leadingEntity || "MINAM"} ${official ? "" : "(Sector Ambiental - MINAM)"}</div>
                <div><span style="color: #475569; font-weight: 600;">Beneficiarios:</span> ${governance.beneficiaryRep || (official ? "Pendiente" : "Comunidades nativas, gobiernos regionales y organizaciones locales de productores")}</div>
                <div><span style="color: #475569; font-weight: 600;">Entidad Ejecutora:</span> ${governance.executingEntity || "SERNANP / MINAM"} (${execContact.contactPerson || execContact.name})</div>
              </div>
            </td>
          </tr>

          <!-- 13. Órgano encargado por Dirección General -->
          <tr>
            <td class="apec-form-label">Órgano encargado por Dirección General</td>
            <td class="apec-form-val">
              ${governance.minamDirection || "Dirección General de Diversidad Biológica (DGDB)"}
            </td>
          </tr>

          <!-- 14. Director nacional -->
          <tr>
            <td class="apec-form-label">
              Director nacional<span class="apec-req-star">*</span>
            </td>
            <td class="apec-form-val" style="padding: 0;">
              <table class="apec-cell-row-table">
                <tbody>
                  <tr>
                    <td style="width: 30%; font-weight: 600;">${director.name}</td>
                    <td style="width: 44%;">${director.role}</td>
                    <td style="width: 26%;">${director.email}</td>
                  </tr>
                </tbody>
              </table>
            </td>
          </tr>

          <!-- 15. Staff -->
          <tr>
            <td class="apec-form-label">Staff</td>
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
