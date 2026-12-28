import React, { useState, useEffect,lazy,Suspense } from "react";
import {
  ArrowLeft,
  Printer,
  Edit3,
  Paperclip,
  Lock,
} from "lucide-react";
import { useProjects } from "../application/ProjectsContext";
import { useAuth } from "../../auth/application/AuthContext";
import { permissions } from "../../auth/domain/permissions";
import { printProjectTechSheet } from "./ProjectPrintSheet";
import { ProposalBudgetView } from "./ProposalBudgetView";
import { ProjectAuditHistory } from "./ProjectAuditHistory";
import { confirmNavigation } from "../../../core/unsavedChanges";
import { formatGefCycleWithPeriod } from "../domain/GefPhases";
import { componentResultParts, technicalIndicators, technicalIndicatorNote, technicalFinanceNote, technicalList, technicalLocationRows } from "../domain/technicalSheetFormatting";
import type { Project, StaffContact, FinancialDetails, ProjectTeamMember } from "../domain/Project";
import {TechnicalSectionEditor} from "./TechnicalSectionEditor";
import {technicalSections,type TechnicalSection,officialForEdit} from "../domain/technicalEditing";
import {hasRecorded,hasValue,visibleValue} from "../../../core/filledFields";
const DocumentListTable=lazy(()=>import('../../documents/presentation/DocumentListTable').then(m=>({default:m.DocumentListTable})));
const ExecutionTrackingSheet=lazy(()=>import('../../execution/presentation/ExecutionTrackingSheet').then(m=>({default:m.ExecutionTrackingSheet})));
const ProcurementSheet=lazy(()=>import('../../procurement/ProcurementSheet').then(m=>({default:m.ProcurementSheet})));

interface ProjectDetailViewProps {
  project: Project;
}

export const ProjectDetailView: React.FC<ProjectDetailViewProps> = ({ project }) => {
  const { selectProject, saveProject } = useProjects();
  const { currentUser } = useAuth();

  // Carpetas estilo APEC: Nivel 1 (Ficha Técnica / Documentos) + Nivel 2 interno (Seguimiento de Ejecución)
  const access=permissions(currentUser,project.id);
  const canAccessProcurement = access.procurement;
  const [activeTab, setActiveTab] = useState<"proposal" | "documents" | "execution" | "procurement">("proposal");
  const [proposalView, setProposalView] = useState<"sheet" | "budget">("sheet");
  const [editSection,setEditSection]=useState<TechnicalSection|null>(null);
  const edit=(section:TechnicalSection)=>access.edit?<button className="execution-section-pencil tech-section-edit" type="button" aria-label={"Editar "+technicalSections[section]} onClick={()=>setEditSection(section)}><Edit3 size={13}/> Editar sección</button>:null;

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
  const focalAreas = technicalList(project.focal, official?.focalAreas);
  const treaties = technicalList(project.treaty, official?.treaties);
  const scopeRows = technicalLocationRows(official?.locations?.length ? official.locations : isNational ? [{region: project.region || "", province: project.province || "", district: project.district || ""}] : []).filter(r=>[r.region,r.province,...r.districts].some(hasRecorded));

  const finance: Partial<FinancialDetails> = project.finance ?? {};
  const governance = project.governance ?? { minamDirection: "" };
  const director: StaffContact = typeof governance.nationalDirector === "object" && governance.nationalDirector !== null
    ? governance.nationalDirector : { name: String(governance.nationalDirector || "Pendiente") };
  const agencyContact: StaffContact = governance.implementingAgencyContact ?? { name: "Pendiente" };
  const execContact: StaffContact = governance.executingEntityContact ?? { name: "Pendiente" };
  const team = governance.projectTeam ?? [];
  const components = (project.components ?? []).filter(c=>[c.title,c.description,c.budgetUSD].some(hasRecorded));
  const indicators=technicalIndicators(officialForEdit(project).indicators).filter(r=>hasRecorded(r.target)||(!!official&&hasRecorded(r.label)));
  const agencies=(governance.implementingAgencyContacts?.length ? governance.implementingAgencyContacts : [governance.implementingAgencyContact??{name:project.agency}]).filter(c=>Object.values(c).some(hasRecorded));
  const hasFinance=[finance.donationUSD,finance.cofinancingUSD??finance.national?.cofinancingCountryUSD,finance.ppgUSD??finance.national?.ppgUSD,finance.feeUSD??finance.national?.executionFeeUSD,finance.totalProjectUSD,official?.pmcUSD,technicalFinanceNote(finance.sourceNote),...components.map(c=>c.budgetUSD)].some(hasRecorded);
  const filled=(...values:unknown[])=>values.some(hasRecorded);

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
      <div className="apec-container"><Suspense fallback={<p className="module-loading" role="status">Cargando ficha…</p>}>
        {/* =========================================================================
            CABECERA DE LA FICHA: SOLO ID - REPOSICIÓN GEF - ACRÓNIMO
            ========================================================================= */}
        <table className={`apec-summary-table project-value-plain ${activeTab === "proposal" && proposalView === "sheet" ? "tech-sheet-summary" : ""}`}>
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
                {formatGefCycleWithPeriod(project.gefPhase) || "—"}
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
              official?.pmcUSD!==undefined ? <div><button className="apec-toolbar-link" onClick={()=>setProposalView("sheet")}>Volver</button><table className="apec-cell-table"><thead><tr><th>Componente</th><th>Presupuesto GEF (USD)</th></tr></thead><tbody>{components.map(c=><tr key={c.number}><td>{c.title}</td><td>{formatUSD(c.budgetUSD)}</td></tr>)}<tr><td>PMC</td><td>{formatUSD(official.pmcUSD)}</td></tr><tr><td>Total presupuesto por componentes y PMC</td><td>{formatUSD(official.pmcUSD!==undefined && components.length && components.every(c=>c.budgetUSD!==undefined) ? components.reduce((sum,c)=>sum+(c.budgetUSD??0),0)+official.pmcUSD! : undefined)}</td></tr></tbody></table></div> : <ProposalBudgetView project={project} onBack={() => setProposalView("sheet")}/>
            ) : (
              <div>
                {/* Barra de Herramientas Estilo APEC */}
                <div className="apec-toolbar tech-sheet-toolbar">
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
                    onClick={() => {if(confirmNavigation())selectProject(null);}}
                  >
                    <ArrowLeft size={13} />
                    <span>Volver</span>
                  </button>
                  {access.edit && (
                    <>
                      <span className="apec-toolbar-sep">|</span>
                      <button
                        type="button"
                        className="apec-toolbar-link"
                        onClick={() => setEditSection("identity")}
                      >
                        <Edit3 size={13} />
                        <span>Editar Proyecto</span>
                      </button>
                      <label className="tech-edit-picker"><span className="sr-only">Editar cualquier sección</span><select aria-label="Editar cualquier sección" value="" onChange={e=>{if(e.target.value)setEditSection(e.target.value as TechnicalSection);}}><option value="">Editar sección…</option>{Object.entries(technicalSections).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
                    </>
                  )}
                </div>

            {/* Formulario de Ficha Técnica - Orden Oficial Solicitado */}
            <table className="apec-form-table project-value-plain tech-sheet">
              <tbody>
                {/* 1. Nombre */}
                <tr>
                  <td className="apec-form-label">
                    Nombre<span className="apec-req-star">*</span>{edit("name")}
                  </td>
                  <td className="apec-form-val tech-identity-name" style={{ fontWeight: 600 }}>
                    {project.name}
                  </td>
                </tr>

                {/* 2. Nombre en ingles */}
                <tr hidden={!filled(project.nameEn)}>
                  <td className="apec-form-label">Nombre en inglés{edit("nameEn")}</td>
                  <td className="apec-form-val tech-identity-english" style={{ color: "var(--ink-secondary)" }}>
                    {project.nameEn || "—"}
                  </td>
                </tr>

                {/* 3. Objetivo */}
                <tr hidden={!filled(project.objective??project.description)}>
                  <td className="apec-form-label">
                    Objetivo<span className="apec-req-star">*</span>{edit("objective")}
                  </td>
                  <td className="apec-form-val">
                    {(project.objective ?? project.description) || "—"}
                  </td>
                </tr>

                {/* 4. Indicadores */}
                <tr hidden={!filled(indicators,technicalIndicatorNote(official?.indicatorNote))}>
                  <td className="apec-form-label">Indicadores{edit("indicators")}</td>
                  <td className="apec-form-val">
                    <table className="apec-cell-table tech-indicators-table">
                      <thead>
                        <tr>
                          <th>Indicador Estratégico</th>
                          <th style={{ textAlign: "right" }}>Meta Programada</th>
                        </tr>
                      </thead>
                      <tbody>
                        {indicators.map((row,i)=><tr key={i}><td>{row.label}</td><td style={{textAlign:"right",fontWeight:700}}>{row.target}</td></tr>)}{hasRecorded(technicalIndicatorNote(official?.indicatorNote))&&<tr><td colSpan={2}>{technicalIndicatorNote(official?.indicatorNote)}</td></tr>}
                      </tbody>
                    </table>
                  </td>
                </tr>

                {/* 5. Componentes */}
                <tr hidden={!components.length}>
                  <td className="apec-form-label">
                    Componentes<span className="apec-req-star">*</span>{edit("components")}
                  </td>
                  <td className="apec-form-val">
                    <table className="apec-cell-table tech-components-table">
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
                            <td style={{whiteSpace:"pre-wrap"}}>{componentResultParts(comp.description).map(({text, emphasis}, i) => emphasis ? <strong className="tech-result-label" key={i}>{text}</strong> : text)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </td>
                </tr>

                {/* 6. Resultado esperado */}
                <tr hidden={!filled(project.expectedOutcome)}>
                  <td className="apec-form-label">Resultado esperado{edit("outcome")}</td>
                  <td className="apec-form-val">
                    {project.expectedOutcome ||
                      "—"}
                  </td>
                </tr>

                {/* 7. Area focal */}
                <tr hidden={!focalAreas.some(hasRecorded)}>
                  <td className="apec-form-label">
                    Área focal<span className="apec-req-star">*</span>{edit("focal")}
                  </td>
                  <td className="apec-form-val">
                    <div className="tech-focal-list">{focalAreas.length ? focalAreas.filter(hasRecorded).map((area, i) => <div key={i}>{area}</div>) : "—"}</div>
                  </td>
                </tr>

                {/* 8. Tratado relacionado */}
                <tr hidden={!treaties.some(hasRecorded)}>
                  <td className="apec-form-label">Tratado relacionado{edit("treaties")}</td>
                  <td className="apec-form-val">
                    <div className="tech-treaty-list">{treaties.length ? treaties.filter(hasRecorded).map((treaty, i) => <div key={i}>{treaty}</div>) : "—"}</div>
                  </td>
                </tr>

                {/* 9. Alcance */}
                <tr hidden={!filled(project.scope,project.country,project.participatingCountries,project.transboundaryRegion,scopeRows)}>
                  <td className="apec-form-label">Alcance{edit("scope")}</td>
                  <td className="apec-form-val">
                    {scopeRows.length ? (
                      <div className="tech-scope">
                        {filled(project.scope)&&<div>Ámbito: {project.scope}</div>}
                        <table className="apec-cell-table tech-scope-table">
                          <thead><tr><th style={{width:"24%"}}>Región / Departamento</th><th style={{width:"24%"}}>Provincia</th><th>Distritos</th></tr></thead>
                          <tbody>{scopeRows.map((row, i) => <tr key={i}><td>{visibleValue(row.region)}</td><td>{visibleValue(row.province)}</td><td>{visibleValue(row.districts.filter(hasRecorded).join(", "))}</td></tr>)}</tbody>
                        </table>
                      </div>
                    ) : (
                      <div style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
                        {filled(project.scope)&&<div><span style={{ color: "#475569" }}>Ámbito:</span> {project.scope}</div>}
                        {filled(project.country)&&!filled(project.participatingCountries)&&<div><span style={{ color: "#475569" }}>País:</span> {project.country}</div>}
                        {filled(project.participatingCountries)&&<div><span style={{ color: "#475569" }}>Países participantes:</span> {project.participatingCountries?.filter(hasRecorded).join(", ")}</div>}
                        {filled(project.transboundaryRegion)&&<div><span style={{ color: "#475569" }}>Región Transfronteriza / Cuenca:</span> {project.transboundaryRegion}</div>}
                      </div>
                    )}
                  </td>
                </tr>

                {/* 10. Financiamiento (Componentes con financiamiento + Financiamiento Perú - Costos administrativos eliminados) */}
                <tr hidden={!hasFinance}>
                  <td className="apec-form-label">
                    Financiamiento<span className="apec-req-star">*</span>{edit("finance")}
                  </td>
                  <td className="apec-form-val tech-financing">
                    <div className="tech-finance-subtitle">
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
                        {components.filter(c=>hasValue(c.budgetUSD)).map((comp, idx) => (
                          <tr key={idx}>
                            <td style={{ fontWeight: 700 }}>C{comp.number || idx + 1}</td>
                            <td>{comp.title}</td>
                            <td style={{ textAlign: "right", fontWeight: 700 }}>
                              {formatUSD(comp.budgetUSD)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    <div className="tech-finance-subtitle">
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
                        <tr hidden={!hasValue(finance.donationUSD)}>
                          <td>Donación GEF (Subvención Neta)</td>
                          <td style={{ textAlign: "right", fontWeight: 700, color: "var(--primary)" }}>
                            {formatUSD(finance.donationUSD)}
                          </td>
                        </tr>
                        <tr hidden={!hasValue(finance.cofinancingUSD ?? finance.national?.cofinancingCountryUSD)}>
                          <td>Financiamiento Perú (Contrapartida Nacional y Socios)</td>
                          <td style={{ textAlign: "right", fontWeight: 700, color: "#0284c7" }}>
                            {formatUSD(finance.cofinancingUSD ?? finance.national?.cofinancingCountryUSD)}
                          </td>
                        </tr>
                        <tr hidden={!hasValue(finance.ppgUSD ?? finance.national?.ppgUSD)}>
                          <td>PPG (Project Preparation Grant)</td>
                          <td style={{ textAlign: "right" }}>
                            {formatUSD(finance.ppgUSD ?? finance.national?.ppgUSD)}
                          </td>
                        </tr>
                        <tr hidden={!hasValue(finance.feeUSD ?? finance.national?.executionFeeUSD)}>
                          <td>FEE de la Agencia Implementadora</td>
                          <td style={{ textAlign: "right" }}>
                            {formatUSD(finance.feeUSD ?? finance.national?.executionFeeUSD)}
                          </td>
                        </tr>
                        {official?.pmcUSD!==undefined && <tr><td>Project Management Cost (PMC) — presupuesto por componentes</td><td style={{textAlign:"right"}}>{formatUSD(official.pmcUSD)}</td></tr>}
                        <tr className="tech-finance-total" hidden={!hasValue(finance.totalProjectUSD)}>
                          <td>Total Inversión Proyecto (Donación GEF + Financiamiento Perú)</td>
                          <td style={{ textAlign: "right", color: "var(--primary)" }}>
                            {formatUSD(finance.totalProjectUSD)}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                    {technicalFinanceNote(finance.sourceNote)&&<p style={{fontSize:"12px",whiteSpace:"pre-wrap"}}>{technicalFinanceNote(finance.sourceNote)}</p>}
                  </td>
                </tr>

                {/* 11. Agencia implementadora GEF */}
                <tr hidden={!agencies.length}>
                  <td className="apec-form-label">Agencia implementadora FMAM{edit("agencies")}</td>
                  <td className="apec-form-val" style={{ padding: 0 }}>
                    <table className="apec-cell-row-table tech-agency-table">
                      <tbody>
                        {agencies.map((contact,i)=><tr key={i}>
                          <td style={{width:"22%"}}>{contact.name}</td><td style={{width:"28%"}}>{visibleValue(contact.contactPerson)}</td><td style={{width:"28%"}}>{visibleValue(contact.role)}</td><td style={{width:"22%",overflowWrap:"anywhere"}}>{visibleValue(contact.email)}</td>
                        </tr>)}
                      </tbody>
                    </table>
                  </td>
                </tr>

                <tr hidden={!filled(governance.executingEntity)}>
                  <td className="apec-form-label">Entidad Ejecutora{edit("executing")}</td>
                  <td className="apec-form-val">{project.governance?.executingEntity || "Pendiente"}</td>
                </tr>
                <tr hidden={!filled(governance.executionSupportEntity)}>
                  <td className="apec-form-label">Entidad de Apoyo en la ejecución{edit("support")}</td>
                  <td className="apec-form-val">{project.governance?.executionSupportEntity || "Pendiente"}</td>
                </tr>

                {/* 12. Gobernanzas */}
                <tr hidden={!filled(project.agency,project.entity,governance.leadingEntity,governance.leadingSector,governance.beneficiaryRep,governance.executingEntity,governance.minamRep,governance.agencyRep,governance.steeringCommittee)}>
                  <td className="apec-form-label">Gobernanzas{edit("governance")}</td>
                  <td className="apec-form-val">
                    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                      <div hidden={!filled(project.agency,agencyContact.contactPerson,agencyContact.name)}>
                        <span style={{ color: "#475569", fontWeight: 600 }}>Agencia Implementadora:</span>{" "}
                        {visibleValue(project.agency)}{filled(agencyContact.contactPerson)&&` (${agencyContact.contactPerson})`}
                      </div>
                      <div hidden={!filled(project.entity,governance.leadingEntity,governance.leadingSector)}>
                        <span style={{ color: "#475569", fontWeight: 600 }}>Entidad Líder:</span>{" "}
                        {visibleValue(project.entity || governance.leadingEntity)}
                        {governance.leadingSector && governance.leadingSector.trim() !== ""
                          ? ` (Sector: ${governance.leadingSector})`
                          : ""}
                      </div>
                      <div hidden={!filled(governance.beneficiaryRep)}>
                        <span style={{ color: "#475569", fontWeight: 600 }}>Beneficiarios:</span>{" "}
                        <span style={{whiteSpace:"pre-wrap"}}>{visibleValue(governance.beneficiaryRep)}</span>
                      </div>
                      <div hidden={!filled(governance.executingEntity,execContact.contactPerson,execContact.name)}>
                        <span style={{ color: "#475569", fontWeight: 600 }}>Entidad Ejecutora:</span>{" "}
                        {visibleValue(governance.executingEntity)}{filled(execContact.contactPerson)&&` (${execContact.contactPerson})`}
                      </div>
                    </div>
                  </td>
                </tr>

                {/* 13. Órgano encargado por Dirección General */}
                <tr hidden={!filled(governance.minamDirection,governance.specialist)}>
                  <td className="apec-form-label">Órgano encargado por Dirección General{edit("direction")}</td>
                  <td className="apec-form-val">
                    {visibleValue(governance.minamDirection)}
                    {filled(governance.specialist)&&<div>Especialista: {typeof governance.specialist==="string"?governance.specialist:[governance.specialist?.name,governance.specialist?.role,governance.specialist?.email,governance.specialist?.phone].filter(hasRecorded).join(" · ")}</div>}
                  </td>
                </tr>

                {/* 14. Director nacional */}
                <tr hidden={!Object.values(director).some(hasRecorded)}>
                  <td className="apec-form-label">
                    Director nacional<span className="apec-req-star">*</span>{edit("director")}
                  </td>
                  <td className="apec-form-val" style={{ padding: 0 }}>
                    <table className="apec-cell-row-table">
                      <tbody>
                        <tr>
                          <td style={{ width: "30%", fontWeight: 600 }}>{visibleValue(director.name)}</td>
                          <td style={{ width: "44%" }}>{visibleValue(director.role)}</td>
                          <td style={{ width: "26%" }}>{visibleValue(director.email)}</td>
                        </tr>
                      </tbody>
                    </table>
                  </td>
                </tr>

                {/* 15. Staff */}
                <tr hidden={!team.some(m=>[m.name,m.role,m.organization,m.email].some(hasRecorded))}>
                  <td className="apec-form-label">Staff{edit("staff")}</td>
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
                        {team.filter(m=>[m.name,m.role,m.organization,m.email].some(hasRecorded)).map((m: ProjectTeamMember, idx: number) => (
                          <tr key={idx}>
                            <td style={{ fontWeight: 600 }}>{m.name}</td>
                            <td>{m.role}</td>
                            <td>{visibleValue(m.organization)}</td>
                            <td>{visibleValue(m.email)}</td>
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
        {activeTab === "procurement" && canAccessProcurement && <ProcurementSheet key={project.id} project={project}/>}
        {activeTab==="proposal"&&currentUser&&<ProjectAuditHistory key={project.id} projectId={project.id}/>}
      </Suspense></div>
      {access.edit&&editSection&&<TechnicalSectionEditor key={project.id+":"+editSection} project={project} section={editSection} onClose={()=>setEditSection(null)} onSave={saveProject}/>}
    </div>
  );
};
