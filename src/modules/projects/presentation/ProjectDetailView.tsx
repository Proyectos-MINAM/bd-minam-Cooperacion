import React, { useState, useEffect } from "react";
import {
  ArrowLeft,
  Printer,
  Edit3,
  Paperclip,
  Lock,
} from "lucide-react";
import { useProjects } from "../application/ProjectsContext";
import { useAuth } from "../../auth/application/AuthContext";
import { printProjectTechSheet } from "./ProjectPrintSheet";
import { DocumentListTable } from "../../documents/presentation/DocumentListTable";
import { ProposalBudgetView } from "./ProposalBudgetView";
import { ExecutionTrackingSheet } from "../../execution/presentation/ExecutionTrackingSheet";
import { ProcurementSheet } from "../../procurement/ProcurementSheet";
import { confirmNavigation } from "../../../core/unsavedChanges";
import { formatGefCycleWithPeriod } from "../domain/GefPhases";
import type { Project, ProjectTeamMember, StaffContact } from "../domain/Project";

interface ProjectDetailViewProps {
  project: Project;
}

export const ProjectDetailView: React.FC<ProjectDetailViewProps> = ({ project }) => {
  const { selectProject, openEditProjectModal } = useProjects();
  const { currentUser } = useAuth();

  // Carpetas estilo APEC: Nivel 1 (Ficha Técnica / Documentos) + Nivel 2 interno (Seguimiento de Ejecución)
  const canAccessProcurement = currentUser?.role === "admin_ogcai" && project.id === "10248";
  const [activeTab, setActiveTab] = useState<"proposal" | "documents" | "execution" | "procurement">("proposal");
  const [proposalView, setProposalView] = useState<"sheet" | "budget">("sheet");

  useEffect(() => {
    if ((!currentUser && activeTab === "execution") || (!canAccessProcurement && activeTab === "procurement")) {
      setActiveTab("proposal");
    }
  }, [currentUser, activeTab, canAccessProcurement]);

  // Formato USD oficial institucional
  const formatUSD = (n?: number) => {
    if (n === undefined || n === null) return "—";
    return "US$ " + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const official = project.officialData;
  const isNational = (project.scope || "").toLowerCase() === "nacional";

  // Estructura financiera según ANEXO 2
  const finance = project.finance || {
    donationUSD: project.amountUSD || 4000000,
    totalProjectUSD: (project.amountUSD || 4000000) * 3,
    national: {
      ppgUSD: 150000,
      ppgFeeUSD: 14250,
      executionBudgetUSD: (project.amountUSD || 4000000) - 150000,
      executionFeeUSD: Math.round(((project.amountUSD || 4000000) - 150000) * 0.095),
      adminCostsExecutingEntityUSD: 180000,
      cofinancingCountryUSD: (project.amountUSD || 4000000) * 2.5,
    },
    regionalGlobal: {
      totalExecutionBudgetUSD: (project.amountUSD || 4000000) * 2.5,
      peruExecutionBudgetUSD: project.amountUSD || 4000000,
      adminCostsExecutingEntityUSD: 250000,
      cofinancingCountryUSD: (project.amountUSD || 4000000) * 2,
    },
    ppgUSD: 150000,
    feeUSD: 380000,
    cofinancingUSD: (project.amountUSD || 4000000) * 2.5,
    peruBudgetUSD: project.amountUSD || 4000000,
  };

  // Gobernanza y Actores según ANEXO 2
  const governance = project.governance || {
    leadingEntity: project.entity || "MINAM",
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
      name: project.agency || "PNUD",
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
    agencyRep: `${project.agency || "PNUD"} - Representación Residente en el Perú`,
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
    : { name: project.agency || "Agencia", contactPerson: "Punto de contacto institucional", email: "contacto@agencia.org", role: "Oficial de Proyecto" };

  const execContact: StaffContact = typeof governance.executingEntityContact === "object" && governance.executingEntityContact !== null
    ? governance.executingEntityContact
    : { name: governance.executingEntity || "Entidad Ejecutora", contactPerson: "Coordinador Institucional", email: "contacto@ejecutora.gob.pe", role: "Enlace Técnico" };

  const team: ProjectTeamMember[] = official ? (governance.projectTeam?.length ? governance.projectTeam : [{name:"Pendiente",role:"Pendiente",organization:"Pendiente"}]) : governance.projectTeam && governance.projectTeam.length > 0
    ? governance.projectTeam
    : [
        {
          name: "Lic. Miguel Ángel Vásquez",
          role: "Coordinador General de Proyecto (UGP)",
          organization: project.agency || "Agencia Implementadora",
          isPermanent: true,
        },
        {
          name: "Econ. Patricia Morales Wong",
          role: "Especialista de Administración y Finanzas",
          organization: project.agency || "Agencia Implementadora",
          isPermanent: true,
        },
        {
          name: "Ing. Carlos Mendoza R.",
          role: "Especialista Técnico de Monitoreo",
          organization: governance.executingEntity || "Entidad Ejecutora",
          isPermanent: true,
        },
      ];

  const components = project.components && project.components.length > 0
    ? project.components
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

  return (
    <div style={{ width: "100%", padding: "0 0 30px 0" }}>
      {/* Pestañas superiores estilo carpeta APEC con colores MINAM */}
      <div className="apec-tab-row">
        <button
          type="button"
          className={`apec-folder-tab ${activeTab === "proposal" ? "active" : ""}`}
          onClick={() => {if(activeTab==="proposal"||confirmNavigation())setActiveTab("proposal");}}
        >
          <span>FICHA TÉCNICA</span>
        </button>

        <button
          type="button"
          className={`apec-folder-tab ${activeTab === "documents" ? "active" : ""}`}
          onClick={() => {if(activeTab==="documents"||confirmNavigation())setActiveTab("documents");}}
        >
          <span>DOCUMENTOS DE RESPALDO</span>
        </button>

        {currentUser && (
          <button
            type="button"
            className={`apec-folder-tab ${activeTab === "execution" ? "active" : ""}`}
            onClick={() => {if(activeTab==="execution"||confirmNavigation())setActiveTab("execution");}}
            title="Nivel 2 Interno — Registro y Seguimiento de la Ejecución GEF"
          >
            <Lock size={12} />
            <span>SEGUIMIENTO DE EJECUCIÓN</span>
          </button>
        )}
        {canAccessProcurement && (
          <button type="button" className={`apec-folder-tab ${activeTab === "procurement" ? "active" : ""}`} onClick={() => {if(activeTab==="procurement"||confirmNavigation())setActiveTab("procurement");}} title="Nivel 3 — Contrataciones en proyectos GEF">
            <Lock size={12}/><span>CONTRATACIONES EN PROYECTO</span>
          </button>
        )}
      </div>

      {/* Contenedor Principal APEC en tonalidades MINAM */}
      <div className="apec-container">
        {/* =========================================================================
            CABECERA DE LA FICHA: SOLO ID - REPOSICIÓN GEF - ACRÓNIMO
            ========================================================================= */}
        <table className="apec-summary-table project-value-plain">
          <tbody>
            <tr>
              <th className="apec-label" style={{ width: "12%" }}>ID:</th>
              <td
                className="apec-value"
                style={{
                  width: "21%",
                  fontFamily: "var(--font-mono)",
                  fontWeight: 700,
                  fontSize: "13px",
                  color: "var(--primary)",
                }}
              >
                {project.id}
              </td>
              <th className="apec-label" style={{ width: "16%" }}>Reposición GEF:</th>
              <td className="apec-value" style={{ width: "23%" }}>
                {formatGefCycleWithPeriod(project.gefPhase) || (project.fund === "GEF" ? "GEF-8 (2022–2026)" : "—")}
              </td>
              <th className="apec-label" style={{ width: "14%" }}>Acrónimo:</th>
              <td className="apec-value" style={{ width: "14%", fontWeight: 600 }}>
                {project.acronym || "—"}
              </td>
            </tr>
          </tbody>
        </table>

        {/* =========================================================================
            PESTAÑA 1: FICHA TÉCNICA (LISTA DE INFORMACIÓN - ANEXO 2 MINAM)
            ========================================================================= */}
        {activeTab === "proposal" && (
          <div>
            {proposalView === "budget" ? (
              official ? <div><button className="apec-toolbar-link" onClick={()=>setProposalView("sheet")}>Volver</button><table className="apec-cell-table"><thead><tr><th>Componente</th><th>Presupuesto GEF (USD)</th></tr></thead><tbody>{components.map(c=><tr key={c.number}><td>{c.title}</td><td>{formatUSD(c.budgetUSD)}</td></tr>)}<tr><td>PMC</td><td>{formatUSD(official.pmcUSD)}</td></tr><tr><td>Total presupuesto por componentes y PMC</td><td>{formatUSD(components.reduce((sum,c)=>sum+(c.budgetUSD??0),0)+official.pmcUSD)}</td></tr></tbody></table></div> : <ProposalBudgetView project={project} onBack={() => setProposalView("sheet")}/>
            ) : (
              <div>
                {/* Barra de Herramientas Estilo APEC */}
                <div className="apec-toolbar">
                  <button
                    type="button"
                    className="apec-toolbar-link"
                    onClick={() => printProjectTechSheet(project)}
                  >
                    <Printer size={13} />
                    <span>Imprimir Ficha</span>
                  </button>
                  <span className="apec-toolbar-sep">|</span>
                  <button
                    type="button"
                    className="apec-toolbar-link"
                    onClick={() => setProposalView("budget")}
                    title="Ver Presupuesto del Proyecto"
                  >
                    <Paperclip size={13} />
                    <span>Presupuesto del Proyecto</span>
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
                  {currentUser && currentUser.role !== "viewer" && (
                    <>
                      <span className="apec-toolbar-sep">|</span>
                      <button
                        type="button"
                        className="apec-toolbar-link"
                        onClick={() => openEditProjectModal(project)}
                      >
                        <Edit3 size={13} />
                        <span>Editar Proyecto</span>
                      </button>
                    </>
                  )}
                </div>

            {/* Formulario de Ficha Técnica - Orden Oficial Solicitado */}
            <table className="apec-form-table project-value-plain">
              <tbody>
                {/* 1. Nombre */}
                <tr>
                  <td className="apec-form-label">
                    Nombre<span className="apec-req-star">*</span>
                  </td>
                  <td className="apec-form-val" style={{ fontWeight: 600 }}>
                    {project.name}
                  </td>
                </tr>

                {/* 2. Nombre en ingles */}
                <tr>
                  <td className="apec-form-label">Nombre en inglés</td>
                  <td className="apec-form-val" style={{ color: "var(--ink-secondary)" }}>
                    {project.nameEn ||
                      (project.acronym === "CLIMA"
                        ? "Capacity Building for Climate Action in Peru"
                        : project.acronym === "BIODIV-2030"
                        ? "Post-2020 Global Biodiversity Framework and Fragile Ecosystems Restoration"
                        : project.acronym === "AMAZONIA"
                        ? "Sustainable Management and Conservation of Amazonian Ecosystems"
                        : project.acronym === "PUTUMAYO"
                        ? "Binational Integrated Water Resources Management in Putumayo Basin"
                        : project.acronym === "ANDES"
                        ? "Regional Programme for Andean Landscape Restoration"
                        : project.acronym === "MERCURIO-CERO"
                        ? "Elimination of Mercury Use in Artisanal and Small-Scale Gold Mining (ASGM)"
                        : project.acronym === "RESIDUOS"
                        ? "Waste Management and Persistent Organic Pollutants Reduction"
                        : project.name)}
                  </td>
                </tr>

                {/* 3. Objetivo */}
                <tr>
                  <td className="apec-form-label">
                    Objetivo<span className="apec-req-star">*</span>
                  </td>
                  <td className="apec-form-val">
                    {project.objective ||
                      project.description ||
                      "Fortalecer la conservación y gestión sostenible de ecosistemas prioritarios, restaurar paisajes degradados y consolidar la gobernanza ambiental e indígena en el marco de los compromisos climáticos del Perú."}
                  </td>
                </tr>

                {/* 4. Indicadores */}
                <tr>
                  <td className="apec-form-label">Indicadores</td>
                  <td className="apec-form-val">
                    <table className="apec-cell-table">
                      <thead>
                        <tr>
                          <th>Indicador Estratégico</th>
                          <th style={{ textAlign: "right" }}>Meta Programada</th>
                        </tr>
                      </thead>
                      <tbody>
                        {official ? <>{official.indicators.map(row=><tr key={row.label}><td>{row.label}</td><td style={{textAlign:"right",fontWeight:700}}>{row.target}</td></tr>)}{official.indicatorNote && <tr><td colSpan={2}>{official.indicatorNote}</td></tr>}</> : <>
                        <tr>
                          <td>Hectáreas de ecosistemas bajo conservación y manejo sostenible</td>
                          <td style={{ textAlign: "right", fontFamily: "var(--font-mono)", fontWeight: 700 }}>
                            {project.impact?.targetHectares || "1,250,000 ha"}
                          </td>
                        </tr>
                        <tr>
                          <td>Beneficiarios directos (con enfoque de género e intercultural)</td>
                          <td style={{ textAlign: "right", fontFamily: "var(--font-mono)", fontWeight: 700 }}>
                            {project.impact?.directBeneficiaries || "48,500 personas (49% mujeres)"}
                          </td>
                        </tr>
                        <tr>
                          <td>Comunidades nativas y campesinas fortalecidas</td>
                          <td style={{ textAlign: "right", fontFamily: "var(--font-mono)", fontWeight: 700 }}>
                            {project.impact?.communitiesCount || "32 comunidades"}
                          </td>
                        </tr>
                        <tr>
                          <td>Reducción o captura directa de gases de efecto invernadero (GEI)</td>
                          <td style={{ textAlign: "right", fontFamily: "var(--font-mono)", fontWeight: 700 }}>
                            {project.impact?.co2Reduction || "3.8 Mt CO2eq"}
                          </td>
                        </tr></>}
                      </tbody>
                    </table>
                  </td>
                </tr>

                {/* 5. Componentes */}
                <tr>
                  <td className="apec-form-label">
                    Componentes<span className="apec-req-star">*</span>
                  </td>
                  <td className="apec-form-val">
                    <table className="apec-cell-table">
                      <thead>
                        <tr>
                          <th style={{ width: "40px" }}>#</th>
                          <th style={{ width: "35%" }}>Título</th>
                          <th>Descripción Técnica y Metas</th>
                        </tr>
                      </thead>
                      <tbody>
                        {components.map((comp, idx) => (
                          <tr key={idx}>
                            <td style={{ fontWeight: 700 }}>C{comp.number || idx + 1}</td>
                            <td style={{ fontWeight: 600 }}>{comp.title}</td>
                            <td style={{whiteSpace:"pre-line"}}>{comp.description}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </td>
                </tr>

                {/* 6. Resultado esperado */}
                <tr>
                  <td className="apec-form-label">Resultado esperado</td>
                  <td className="apec-form-val">
                    {project.expectedOutcome ||
                      "Ecosistemas críticos bajo manejo efectivo, capacidades institucionales y comunitarias consolidadas a nivel descentralizado, y reducción de vulnerabilidad climática alineada a las metas del NDC Perú y tratados internacionales."}
                  </td>
                </tr>

                {/* 7. Area focal */}
                <tr>
                  <td className="apec-form-label">
                    Área focal<span className="apec-req-star">*</span>
                  </td>
                  <td className="apec-form-val">
                    {project.focal || "Multitemático"}
                  </td>
                </tr>

                {/* 8. Tratado relacionado */}
                <tr>
                  <td className="apec-form-label">Tratado relacionado</td>
                  <td className="apec-form-val">
                    {project.treaty || "—"}
                  </td>
                </tr>

                {/* 9. Alcance */}
                <tr>
                  <td className="apec-form-label">Alcance</td>
                  <td className="apec-form-val">
                    {official ? <div><div>Ámbito: Nacional</div>{[...new Set(official.locations.map(l=>l.region))].map(region=><div key={region}><strong>{region}</strong>{[...new Set(official.locations.filter(l=>l.region===region).map(l=>l.province))].map(province=><div key={province}>Provincia: {province} · Distritos: {official.locations.filter(l=>l.region===region&&l.province===province).map(l=>l.district).join(", ")}</div>)}</div>)}<details><summary>Coordenadas geográficas y altitudes</summary><table className="apec-cell-table"><thead><tr><th>Distrito</th><th>Latitud / Longitud</th><th>Altitud (msnm)</th></tr></thead><tbody>{official.locations.map(l=><tr key={l.district}><td>{l.district}</td><td>{l.coords.map(x=>x.toFixed(6)).join(", ")}</td><td>{l.altitude}</td></tr>)}</tbody></table></details></div> : isNational ? (
                      <div style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
                        <div><span style={{ color: "#475569" }}>Ámbito:</span> Nacional</div>
                        <div><span style={{ color: "#475569" }}>Región / Departamento:</span> {project.region}</div>
                        <div><span style={{ color: "#475569" }}>Provincia:</span> {project.province || project.region}</div>
                        <div><span style={{ color: "#475569" }}>Distrito:</span> {project.district || "Distritos priorizados de la cuenca"}</div>
                      </div>
                    ) : (
                      <div style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
                        <div><span style={{ color: "#475569" }}>Ámbito:</span> {project.scope} (Regional / Global)</div>
                        <div><span style={{ color: "#475569" }}>Países participantes:</span> {project.participatingCountries?.join(", ") || `${project.country || "Perú"} y países fronterizos`}</div>
                        <div><span style={{ color: "#475569" }}>Región Transfronteriza / Cuenca:</span> {project.transboundaryRegion || "Cuenca transfronteriza compartida"}</div>
                      </div>
                    )}
                  </td>
                </tr>

                {/* 10. Financiamiento (Componentes con financiamiento + Financiamiento Perú - Costos administrativos eliminados) */}
                <tr>
                  <td className="apec-form-label">
                    Financiamiento<span className="apec-req-star">*</span>
                  </td>
                  <td className="apec-form-val">
                    <div style={{ marginBottom: "8px", fontWeight: 600, fontSize: "12px", color: "var(--ink-primary)" }}>
                      Componentes con Asignación Presupuestal:
                    </div>
                    <table className="apec-cell-table" style={{ marginBottom: "14px" }}>
                      <thead>
                        <tr>
                          <th style={{ width: "40px" }}>#</th>
                          <th>Componente</th>
                          <th style={{ width: "160px", textAlign: "right" }}>Presupuesto Asignado</th>
                        </tr>
                      </thead>
                      <tbody>
                        {components.map((comp, idx) => (
                          <tr key={idx}>
                            <td style={{ fontWeight: 700 }}>C{comp.number || idx + 1}</td>
                            <td>{comp.title}</td>
                            <td style={{ textAlign: "right", fontFamily: "var(--font-mono)", fontWeight: 700 }}>
                              {formatUSD(comp.budgetUSD)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    <div style={{ marginBottom: "8px", fontWeight: 600, fontSize: "12px", color: "var(--ink-primary)" }}>
                      Estructura de Financiamiento:
                    </div>
                    <table className="apec-cell-table">
                      <thead>
                        <tr>
                          <th>Fuente de Financiamiento</th>
                          <th style={{ textAlign: "right" }}>Monto Asignado (USD)</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td>- Donación GEF (Subvención Neta)</td>
                          <td style={{ textAlign: "right", fontFamily: "var(--font-mono)", fontWeight: 700, color: "var(--primary)" }}>
                            {formatUSD(finance.donationUSD)}
                          </td>
                        </tr>
                        <tr>
                          <td>- Financiamiento Perú (Contrapartida Nacional y Socios)</td>
                          <td style={{ textAlign: "right", fontFamily: "var(--font-mono)", fontWeight: 700, color: "#0284c7" }}>
                            {official ? formatUSD(finance.cofinancingUSD ?? finance.national?.cofinancingCountryUSD) : formatUSD(finance.cofinancingUSD || finance.national?.cofinancingCountryUSD || Math.round(finance.donationUSD * 3.5))}
                          </td>
                        </tr>
                        <tr>
                          <td>- PPG (Project Preparation Grant)</td>
                          <td style={{ textAlign: "right", fontFamily: "var(--font-mono)" }}>
                            {official ? formatUSD(finance.ppgUSD ?? finance.national?.ppgUSD) : formatUSD(finance.national?.ppgUSD || 200000)}
                          </td>
                        </tr>
                        <tr>
                          <td>- FEE de la Agencia Implementadora</td>
                          <td style={{ textAlign: "right", fontFamily: "var(--font-mono)" }}>
                            {finance.feeBreakdownUSD?.length ? formatUSD(finance.feeUSD)+" ("+finance.feeBreakdownUSD.map(n=>n.toLocaleString("en-US")).join(" + ")+")" : official ? formatUSD(finance.feeUSD ?? finance.national?.executionFeeUSD) : formatUSD(finance.national?.executionFeeUSD || Math.round(finance.donationUSD * 0.09))}
                          </td>
                        </tr>
                        {official && <tr><td>Project Management Cost (PMC) — presupuesto por componentes</td><td style={{textAlign:"right"}}>{formatUSD(official.pmcUSD)}</td></tr>}
                        <tr style={{ background: "var(--surface-alt)", fontWeight: 700 }}>
                          <td>Total Inversión Proyecto (Donación GEF + Financiamiento Perú)</td>
                          <td style={{ textAlign: "right", fontFamily: "var(--font-mono)", color: "var(--primary)" }}>
                            {official ? formatUSD(finance.totalProjectUSD) : formatUSD(
                              finance.donationUSD +
                                (finance.cofinancingUSD || finance.national?.cofinancingCountryUSD || Math.round(finance.donationUSD * 3.5))
                            )}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                    {finance.sourceNote&&<p style={{fontSize:"12px",whiteSpace:"pre-line"}}>{finance.sourceNote}</p>}
                  </td>
                </tr>

                {/* 11. Agencia implementadora GEF */}
                <tr>
                  <td className="apec-form-label">Agencia implementadora FMAM</td>
                  <td className="apec-form-val" style={{ padding: 0 }}>
                    <table className="apec-cell-row-table">
                      <tbody>
                        {(governance.implementingAgencyContacts?.length ? governance.implementingAgencyContacts : [agencyContact]).map((contact,i)=><tr key={i}>
                          <td style={{width:"22%"}}>{contact.name}</td><td style={{width:"28%"}}>{contact.contactPerson || "Pendiente"}</td><td style={{width:"28%"}}>{contact.role || "Pendiente"}</td><td style={{width:"22%",overflowWrap:"anywhere"}}>{contact.email || "Pendiente"}</td>
                        </tr>)}
                      </tbody>
                    </table>
                  </td>
                </tr>

                <tr>
                  <td className="apec-form-label">Entidad Ejecutora</td>
                  <td className="apec-form-val">{project.governance?.executingEntity || "Pendiente"}</td>
                </tr>
                <tr>
                  <td className="apec-form-label">Entidad de Apoyo en la ejecución</td>
                  <td className="apec-form-val">{project.governance?.executionSupportEntity || "Pendiente"}</td>
                </tr>

                {/* 12. Gobernanzas */}
                <tr>
                  <td className="apec-form-label">Gobernanzas</td>
                  <td className="apec-form-val">
                    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                      <div>
                        <span style={{ color: "#475569", fontWeight: 600 }}>Agencia Implementadora:</span>{" "}
                        {project.agency || "PNUD"} ({agencyContact.contactPerson || agencyContact.name})
                      </div>
                      <div>
                        <span style={{ color: "#475569", fontWeight: 600 }}>Entidad Líder:</span>{" "}
                        {project.entity || governance.leadingEntity || "MINAM"}
                        {governance.leadingSector && governance.leadingSector.trim() !== ""
                          ? ` (Sector: ${governance.leadingSector})`
                          : official ? "" : " (Sector Ambiental - MINAM)"}
                      </div>
                      <div>
                        <span style={{ color: "#475569", fontWeight: 600 }}>Beneficiarios:</span>{" "}
                        <span style={{whiteSpace:"pre-line"}}>{governance.beneficiaryRep || (official ? "Pendiente" : "Comunidades nativas, gobiernos regionales y organizaciones locales de productores")}</span>
                      </div>
                      <div>
                        <span style={{ color: "#475569", fontWeight: 600 }}>Entidad Ejecutora:</span>{" "}
                        {governance.executingEntity || "SERNANP / MINAM"} ({execContact.contactPerson || execContact.name})
                      </div>
                    </div>
                  </td>
                </tr>

                {/* 13. Órgano encargado por Dirección General */}
                <tr>
                  <td className="apec-form-label">Órgano encargado por Dirección General</td>
                  <td className="apec-form-val">
                    {governance.minamDirection || "Dirección General de Diversidad Biológica (DGDB)"}
                  </td>
                </tr>

                {/* 14. Director nacional */}
                <tr>
                  <td className="apec-form-label">
                    Director nacional<span className="apec-req-star">*</span>
                  </td>
                  <td className="apec-form-val" style={{ padding: 0 }}>
                    <table className="apec-cell-row-table">
                      <tbody>
                        <tr>
                          <td style={{ width: "30%", fontWeight: 600 }}>{director.name}</td>
                          <td style={{ width: "44%" }}>{director.role}</td>
                          <td style={{ width: "26%" }}>{director.email}</td>
                        </tr>
                      </tbody>
                    </table>
                  </td>
                </tr>

                {/* 15. Staff */}
                <tr>
                  <td className="apec-form-label">Staff</td>
                  <td className="apec-form-val">
                    <table className="apec-cell-table">
                      <thead>
                        <tr>
                          <th>Nombres y Apellidos</th>
                          <th>Cargo / Función</th>
                          <th>Entidad de Contratación</th>
                          <th>Correo Electrónico</th>
                        </tr>
                      </thead>
                      <tbody>
                        {team.map((m: ProjectTeamMember, idx: number) => (
                          <tr key={idx}>
                            <td style={{ fontWeight: 600 }}>{m.name}</td>
                            <td>{m.role}</td>
                            <td>{m.organization || "Unidad de Gestión del Proyecto (UGP)"}</td>
                            <td>{m.email || "Pendiente"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
            )}
          </div>
        )}

        {/* =========================================================================
            PESTAÑA 2: DOCUMENTOS DE RESPALDO (Directorio Oficial de Expedientes)
            ========================================================================= */}
        {activeTab === "documents" && (
          <div style={{ marginTop: "10px" }}>
            <DocumentListTable project={project} />
          </div>
        )}

        {/* =========================================================================
            PESTAÑA 3 (INTERNA): SEGUIMIENTO DE EJECUCIÓN (NIVEL 2 - OGCAI)
            ========================================================================= */}
        {activeTab === "execution" && currentUser && (
          <ExecutionTrackingSheet project={project} />
        )}
        {activeTab === "procurement" && canAccessProcurement && <ProcurementSheet key={project.id} projectId={project.id}/>}
      </div>
    </div>
  );
};
