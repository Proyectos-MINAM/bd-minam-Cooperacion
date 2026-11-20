import React, { useState } from "react";
import {
  ArrowLeft,
  Printer,
  Edit3,
  Paperclip,
} from "lucide-react";
import { useProjects } from "../application/ProjectsContext";
import { useAuth } from "../../auth/application/AuthContext";
import { printProjectTechSheet } from "./ProjectPrintSheet";
import { DocumentListTable } from "../../documents/presentation/DocumentListTable";
import { ProposalBudgetView } from "./ProposalBudgetView";
import { formatGefCycleWithPeriod } from "../domain/GefPhases";
import type { Project, ProjectTeamMember, StaffContact } from "../domain/Project";

interface ProjectDetailViewProps {
  project: Project;
}

export const ProjectDetailView: React.FC<ProjectDetailViewProps> = ({ project }) => {
  const { selectProject, openEditProjectModal } = useProjects();
  const { currentUser } = useAuth();

  // 2 carpetas estilo APEC con nombres institucionales MINAM
  const [activeTab, setActiveTab] = useState<"proposal" | "documents">("proposal");
  const [proposalView, setProposalView] = useState<"sheet" | "budget">("sheet");

  // Formato USD oficial institucional
  const formatUSD = (n?: number) => {
    if (n === undefined || n === null) return "—";
    return "US$ " + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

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

  const specialist: StaffContact = typeof governance.specialist === "object" && governance.specialist !== null
    ? governance.specialist
    : { name: String(governance.specialist || "No designado"), email: "contacto@minam.gob.pe", role: "Especialista Encargado" };

  const agencyContact: StaffContact = typeof governance.implementingAgencyContact === "object" && governance.implementingAgencyContact !== null
    ? governance.implementingAgencyContact
    : { name: project.agency || "Agencia", contactPerson: "Punto de contacto institucional", email: "contacto@agencia.org", role: "Oficial de Proyecto" };

  const execContact: StaffContact = typeof governance.executingEntityContact === "object" && governance.executingEntityContact !== null
    ? governance.executingEntityContact
    : { name: governance.executingEntity || "Entidad Ejecutora", contactPerson: "Coordinador Institucional", email: "contacto@ejecutora.gob.pe", role: "Enlace Técnico" };

  const team: ProjectTeamMember[] = governance.projectTeam && governance.projectTeam.length > 0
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
          onClick={() => setActiveTab("proposal")}
        >
          <span>FICHA TÉCNICA</span>
        </button>

        <button
          type="button"
          className={`apec-folder-tab ${activeTab === "documents" ? "active" : ""}`}
          onClick={() => setActiveTab("documents")}
        >
          <span>DOCUMENTOS DE RESPALDO</span>
        </button>
      </div>

      {/* Contenedor Principal APEC en tonalidades MINAM */}
      <div className="apec-container">
        {/* =========================================================================
            TABLA RESUMEN DE CABECERA DE 4 COLUMNAS (Persistente en ambas pestañas)
            ========================================================================= */}
        <table className="apec-summary-table">
          <tbody>
            <tr>
              <th className="apec-label">Nombre oficial:</th>
              <td className="apec-value">
                {project.name}
              </td>
              <th className="apec-label">Año de Aprobación:</th>
              <td className="apec-value">
                {project.year}
              </td>
            </tr>
            <tr>
              <th className="apec-label">Código:</th>
              <td className="apec-value">
                {project.id}
                {project.acronym && ` (${project.acronym})`}
              </td>
              <th className="apec-label">N° GEF:</th>
              <td className="apec-value">
                {formatGefCycleWithPeriod(project.gefPhase) || "—"}
              </td>
            </tr>
            <tr>
              <th className="apec-label">Tipo:</th>
              <td className="apec-value">
                {project.type}
              </td>
              <th className="apec-label">Estado actual:</th>
              <td className="apec-value">
                {project.status}
              </td>
            </tr>
            <tr>
              <th className="apec-label">Área focal:</th>
              <td className="apec-value">
                {project.focal || "Multitemático"}
              </td>
              <th className="apec-label">Tratado Relacionado:</th>
              <td className="apec-value">
                {project.treaty || "—"}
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
              <ProposalBudgetView
                project={project}
                onBack={() => setProposalView("sheet")}
              />
            ) : (
              <div>
                {/* Barra de Herramientas Estilo APEC */}
                <div className="apec-toolbar">
                  <button
                    type="button"
                    className="apec-toolbar-link"
                    onClick={() => setProposalView("budget")}
                    title="Ver Formulario Presupuestal Oficial del Proyecto"
                  >
                    <Paperclip size={13} />
                    <span>Ver Formulario Presupuestal Oficial (Proposal Budget Form)</span>
                  </button>
                  <span className="apec-toolbar-sep">|</span>
                  <button
                    type="button"
                    className="apec-toolbar-link"
                    onClick={() => printProjectTechSheet(project)}
                  >
                    <Printer size={13} />
                    <span>Imprimir Ficha Técnica Oficial (PDF)</span>
                  </button>
              {currentUser && (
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
              <span className="apec-toolbar-sep">|</span>
              <button
                type="button"
                className="apec-toolbar-link"
                onClick={() => selectProject(null)}
              >
                <ArrowLeft size={13} />
                <span>Volver a la Lista</span>
              </button>
            </div>

            {/* Formulario Principal de 2 Columnas Continuas: Todos los puntos de ANEXO 2 */}
            <table className="apec-form-table">
              <tbody>
                <tr>
                  <td className="apec-form-label">Código</td>
                  <td className="apec-form-val">
                    {project.id}
                  </td>
                </tr>

                <tr>
                  <td className="apec-form-label">
                    Nombre oficial<span className="apec-req-star">*</span>
                  </td>
                  <td className="apec-form-val">
                    {project.name}
                  </td>
                </tr>

                <tr>
                  <td className="apec-form-label">Acrónimo o siglas</td>
                  <td className="apec-form-val">
                    {project.acronym || "—"}
                  </td>
                </tr>

                <tr>
                  <td className="apec-form-label">
                    Periodo de ejecución<span className="apec-req-star">*</span>
                  </td>
                  <td className="apec-form-val" style={{ padding: 0 }}>
                    <table className="apec-cell-row-table">
                      <tbody>
                        <tr>
                          <td style={{ width: "33%" }}>
                            <span style={{ color: "#475569" }}>Fecha de aprobación: </span>
                            {project.approvalDate || "15/05/2021"}
                          </td>
                          <td style={{ width: "33%" }}>
                            <span style={{ color: "#475569" }}>Fecha de inicio: </span>
                            {project.start || "01/10/2021"}
                          </td>
                          <td style={{ width: "34%" }}>
                            <span style={{ color: "#475569" }}>Fecha de término esperado: </span>
                            {project.end || "30/09/2026"}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </td>
                </tr>

                <tr>
                  <td className="apec-form-label">
                    Área focal<span className="apec-req-star">*</span>
                  </td>
                  <td className="apec-form-val">
                    {project.focal}
                  </td>
                </tr>

                <tr>
                  <td className="apec-form-label">Tratado Relacionado</td>
                  <td className="apec-form-val">
                    {project.treaty || "—"}
                  </td>
                </tr>

                <tr>
                  <td className="apec-form-label">Tipo</td>
                  <td className="apec-form-val">
                    {project.type} (Proyecto Individual / Programa Integrado / Actividad Habilitante)
                  </td>
                </tr>

                <tr>
                  <td className="apec-form-label">Estado actual</td>
                  <td className="apec-form-val">
                    {project.status} (Fase de Diseño / Fase de Ejecución / Fase de Cierre)
                  </td>
                </tr>

                <tr>
                  <td className="apec-form-label">
                    Entidad líder<span className="apec-req-star">*</span>
                  </td>
                  <td className="apec-form-val">
                    {project.entity || governance.leadingEntity || "MINAM"}
                    {governance.leadingSector && governance.leadingSector.trim() !== "" ? (
                      <span style={{ marginLeft: "6px", color: "#64748b" }}>(Sector: {governance.leadingSector})</span>
                    ) : (
                      <span style={{ marginLeft: "6px", color: "#64748b" }}>(Sector Ambiental - MINAM)</span>
                    )}
                  </td>
                </tr>

                <tr>
                  <td className="apec-form-label">Dirección General encargada</td>
                  <td className="apec-form-val">
                    {governance.minamDirection || "Dirección General de Diversidad Biológica (DGDB)"}
                  </td>
                </tr>

                <tr>
                  <td className="apec-form-label">
                    Director Nacional (Nombre, cargo, correo)<span className="apec-req-star">*</span>
                  </td>
                  <td className="apec-form-val" style={{ padding: 0 }}>
                    <table className="apec-cell-row-table">
                      <tbody>
                        <tr>
                          <td style={{ width: "30%" }}>{director.name}</td>
                          <td style={{ width: "44%" }}>{director.role}</td>
                          <td style={{ width: "26%" }}>{director.email}</td>
                        </tr>
                      </tbody>
                    </table>
                  </td>
                </tr>

                <tr>
                  <td className="apec-form-label">
                    Especialista encargado (Nombre, cargo, correo)<span className="apec-req-star">*</span>
                  </td>
                  <td className="apec-form-val" style={{ padding: 0 }}>
                    <table className="apec-cell-row-table">
                      <tbody>
                        <tr>
                          <td style={{ width: "30%" }}>{specialist.name}</td>
                          <td style={{ width: "44%" }}>{specialist.role}</td>
                          <td style={{ width: "26%" }}>{specialist.email}</td>
                        </tr>
                      </tbody>
                    </table>
                  </td>
                </tr>

                <tr>
                  <td className="apec-form-label">Agencia Implementadora y punto de contacto</td>
                  <td className="apec-form-val" style={{ padding: 0 }}>
                    <table className="apec-cell-row-table">
                      <tbody>
                        <tr>
                          <td style={{ width: "16%" }}>{project.agency || "PNUD"}</td>
                          <td style={{ width: "27%" }}>{agencyContact.contactPerson || agencyContact.name}</td>
                          <td style={{ width: "35%" }}>{agencyContact.role}</td>
                          <td style={{ width: "22%" }}>{agencyContact.email}</td>
                        </tr>
                      </tbody>
                    </table>
                  </td>
                </tr>

                <tr>
                  <td className="apec-form-label">Entidad Ejecutora y punto de contacto</td>
                  <td className="apec-form-val" style={{ padding: 0 }}>
                    <table className="apec-cell-row-table">
                      <tbody>
                        <tr>
                          <td style={{ width: "16%" }}>{governance.executingEntity || "SERNANP"}</td>
                          <td style={{ width: "27%" }}>{execContact.contactPerson || execContact.name}</td>
                          <td style={{ width: "35%" }}>{execContact.role}</td>
                          <td style={{ width: "22%" }}>{execContact.email}</td>
                        </tr>
                      </tbody>
                    </table>
                  </td>
                </tr>

                <tr>
                  <td className="apec-form-label">
                    Equipo técnico (staff contratado por la Agencia Implementadora o Entidad Ejecutora) [personal permanente]
                  </td>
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
                            <td>{m.name}</td>
                            <td>{m.role}</td>
                            <td>{m.organization || "Unidad de Gestión del Proyecto (UGP)"}</td>
                            <td>contacto@proyecto-minam.gob.pe</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </td>
                </tr>

                <tr>
                  <td className="apec-form-label">Gobernanza</td>
                  <td className="apec-form-val">
                    <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                      <div><span style={{ color: "#475569" }}>Representante de MINAM o Sector encargado:</span> {governance.minamRep}</div>
                      <div><span style={{ color: "#475569" }}>Representante de Agencia Implementadora:</span> {governance.agencyRep}</div>
                      <div><span style={{ color: "#475569" }}>Representante de Beneficiarios:</span> {governance.beneficiaryRep}</div>
                      <div><span style={{ color: "#475569" }}>Órgano Colegiado:</span> {governance.steeringCommittee || "Comité Directivo Nacional del Proyecto (CDN)"}</div>
                    </div>
                  </td>
                </tr>

                <tr>
                  <td className="apec-form-label">Alcance</td>
                  <td className="apec-form-val">
                    {isNational ? (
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

                <tr>
                  <td className="apec-form-label">
                    Financiamiento<span className="apec-req-star">*</span>
                  </td>
                  <td className="apec-form-val">
                    {isNational ? (
                      <table className="apec-cell-table">
                        <thead>
                          <tr>
                            <th>Si el ámbito es Nacional, precisar el Financiamiento:</th>
                            <th style={{ textAlign: "right" }}>Monto Asignado</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td>- PPG (Project Preparation Grant)</td>
                            <td style={{ textAlign: "right" }}>{formatUSD(finance.national?.ppgUSD)}</td>
                          </tr>
                          <tr>
                            <td>- FEE del PPG (Comisión de la Agencia Implementadora)</td>
                            <td style={{ textAlign: "right" }}>{formatUSD(finance.national?.ppgFeeUSD)}</td>
                          </tr>
                          <tr>
                            <td>- Presupuesto de Ejecución</td>
                            <td style={{ textAlign: "right" }}>{formatUSD(finance.national?.executionBudgetUSD)}</td>
                          </tr>
                          <tr>
                            <td>- FEE de la Ejecución (Comisión de la Agencia Implementadora)</td>
                            <td style={{ textAlign: "right" }}>{formatUSD(finance.national?.executionFeeUSD)}</td>
                          </tr>
                          <tr>
                            <td>- Costos administrativos de Entidad Ejecutora, si corresponde</td>
                            <td style={{ textAlign: "right" }}>{formatUSD(finance.national?.adminCostsExecutingEntityUSD)}</td>
                          </tr>
                          <tr>
                            <td>- Cofinanciamiento País</td>
                            <td style={{ textAlign: "right" }}>{formatUSD(finance.national?.cofinancingCountryUSD)}</td>
                          </tr>
                        </tbody>
                      </table>
                    ) : (
                      <table className="apec-cell-table">
                        <thead>
                          <tr>
                            <th>Si el ámbito es Regional o Global, precisar el Financiamiento:</th>
                            <th style={{ textAlign: "right" }}>Monto Asignado</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td>- Presupuesto de Ejecución total</td>
                            <td style={{ textAlign: "right" }}>{formatUSD(finance.regionalGlobal?.totalExecutionBudgetUSD)}</td>
                          </tr>
                          <tr>
                            <td>- Presupuesto de Ejecución Perú</td>
                            <td style={{ textAlign: "right" }}>{formatUSD(finance.regionalGlobal?.peruExecutionBudgetUSD)}</td>
                          </tr>
                          <tr>
                            <td>- Costos administrativos de Entidad Ejecutora, si corresponde</td>
                            <td style={{ textAlign: "right" }}>{formatUSD(finance.regionalGlobal?.adminCostsExecutingEntityUSD)}</td>
                          </tr>
                          <tr>
                            <td>- Cofinanciamiento País</td>
                            <td style={{ textAlign: "right" }}>{formatUSD(finance.regionalGlobal?.cofinancingCountryUSD)}</td>
                          </tr>
                        </tbody>
                      </table>
                    )}
                    <div style={{ display: "flex", justifyContent: "flex-start", alignItems: "center", marginTop: "8px", paddingTop: "6px", borderTop: "1px dashed #bcdacb", fontSize: "12px", flexWrap: "wrap", gap: "8px" }}>
                      <div>
                        <span style={{ marginRight: "14px" }}><span style={{ color: "#475569" }}>Total Donación GEF:</span> {formatUSD(finance.donationUSD)}</span>
                        <span><span style={{ color: "#475569" }}>Total Financiamiento:</span> {formatUSD(finance.totalProjectUSD)}</span>
                      </div>
                    </div>
                  </td>
                </tr>

                <tr>
                  <td className="apec-form-label">
                    Objetivo<span className="apec-req-star">*</span>
                  </td>
                  <td className="apec-form-val">
                    {project.objective || project.description || "Fortalecer la conservación y gestión sostenible de ecosistemas prioritarios, restaurar paisajes degradados y consolidar la gobernanza ambiental e indígena en el marco de los compromisos climáticos del Perú."}
                  </td>
                </tr>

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
                          <th>Descripción Técnica y Desglose de Metas</th>
                          <th style={{ width: "135px", textAlign: "right" }}>Presupuesto Asignado</th>
                        </tr>
                      </thead>
                      <tbody>
                        {components.map((comp, idx) => (
                          <tr key={idx}>
                            <td>C{comp.number || idx + 1}</td>
                            <td>{comp.title}</td>
                            <td>{comp.description}</td>
                            <td style={{ textAlign: "right" }}>{formatUSD(comp.budgetUSD)}</td>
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
      </div>
    </div>
  );
};
