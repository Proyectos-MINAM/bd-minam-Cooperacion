import React, { useState, useMemo } from "react";
import { Download, ArrowUpDown } from "lucide-react";
import { useProjects } from "../application/ProjectsContext";
import { exportProjectsToCSV } from "../application/exportCsv";
import { GefBasicFilterForm } from "./GefBasicFilterForm";
import { BasicSearchForm, AdvancedSearchForm } from "./SearchForms";
import { formatGefCycleWithPeriod } from "../domain/GefPhases";
import { formatEntityAcronym, formatProjectStage } from "../domain/technicalSheetFormatting";

export const ProjectTableView: React.FC = () => {
  const {
    filteredProjects,
    activeCategory,
    selectProject,
    projectsLoading,projectsError,retryProjects,
  } = useProjects();

  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "name">("newest");
  const [page,setPage]=useState(0);

  const sortedList = useMemo(() => {
    const list = [...filteredProjects];
    if (sortBy === "newest") {
      list.sort((a, b) => b.year - a.year);
    } else if (sortBy === "oldest") {
      list.sort((a, b) => a.year - b.year);
    } else if (sortBy === "name") {
      list.sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [filteredProjects, sortBy]);
  const pageSize=50,pageCount=Math.max(1,Math.ceil(sortedList.length/pageSize)),currentPage=Math.min(page,pageCount-1);
  const pageRows=sortedList.slice(currentPage*pageSize,(currentPage+1)*pageSize);

  const getHeading = () => {
    switch (activeCategory) {
      case "fund_gef":
        return {
          eyebrow: "",
          title: "Fondo para el Medio Ambiente Mundial",
          desc: "",
        };
      case "fund_others":
        return {
          eyebrow: "Fondos Internacionales de Cooperación",
          title: "Otros Fondos",
          desc: "Iniciativas financiadas por fondos multilaterales y bilaterales de cooperación técnica ambiental (GCF, Fondo de Adaptación, CAF, BID, Banco Mundial).",
        };
      case "status_design":
        return {
          eyebrow: "Encuentra Proyectos",
          title: "Proyectos en Diseño",
          desc: "Iniciativas en etapa de formulación técnica, preparación de perfiles preliminares (PPG) y estructuración institucional.",
        };
      case "status_execution":
      case "implementation":
        return {
          eyebrow: "Encuentra Proyectos",
          title: "Proyectos en Ejecución",
          desc: "Proyectos formalmente suscritos con actividades e inversiones vigentes en territorio peruano.",
        };
      case "status_closure":
      case "completed":
        return {
          eyebrow: "Encuentra Proyectos",
          title: "Proyectos en Cierre",
          desc: "Iniciativas completadas en proceso de evaluación final, auditoría y transferencia de lecciones aprendidas.",
        };
      case "basic_search":
        return {
          eyebrow: "Consulta General",
          title: "Búsqueda básica de proyectos",
          desc: "Filtre iniciativas por palabra clave, estado y departamento de intervención.",
        };
      case "adv_search":
        return {
          eyebrow: "Consulta Especializada",
          title: "Búsqueda avanzada de proyectos",
          desc: "Búsqueda especializada combinando operadores lógicos, agencias y ventanas temporales.",
        };
      default:
        return {
          eyebrow: "Directorio Oficial MINAM",
          title: "Fondo para el Medio Ambiente Mundial",
          desc: "Consulta integral de proyectos de cooperación técnica y financiera internacional.",
        };
    }
  };

  const heading = getHeading();

  return (
    <section className="view-panel" aria-live="polite">
      <div className="view-header">
        {heading.eyebrow ? <div className="view-eyebrow">{heading.eyebrow}</div> : null}
        <h2 className="view-title">{heading.title}</h2>
        {heading.desc ? <p className="view-desc">{heading.desc}</p> : null}
      </div>

      {projectsLoading?<p className="module-loading" role="status">Cargando cartera de proyectos…</p>:projectsError?<div className="module-error" role="alert"><p>{projectsError}</p><button type="button" className="btn btn-secondary" onClick={retryProjects}>Reintentar consulta</button></div>:<>

      {/* Render the specialized basic filter for GEF category */}
      {activeCategory === "fund_gef" && <GefBasicFilterForm />}
      {activeCategory === "basic_search" && <BasicSearchForm />}
      {activeCategory === "adv_search" && <AdvancedSearchForm />}

      <div className="toolbar">
        <div className="toolbar-stats">
          <strong>{sortedList.length} proyectos</strong>
          <span>· Seleccione un proyecto para consultar su ficha técnica</span>
        </div>

        <div className="toolbar-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => exportProjectsToCSV(sortedList)}
            title="Exportar estos proyectos a Excel (CSV)"
          >
            <Download size={13} />
            <span>Exportar Excel (CSV)</span>
          </button>

          <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", color: "#64748b" }}>
            <ArrowUpDown size={12} />
            <select
              value={sortBy}
              onChange={(e) => {setPage(0);setSortBy(e.target.value as "newest" | "oldest" | "name");}}
              style={{
                border: "1px solid #cbd5e1",
                borderRadius: "4px",
                padding: "4px 8px",
                background: "#fff",
                fontSize: "12px",
                color: "#1e293b",
                outline: "none",
              }}
            >
              <option value="newest">Año más reciente</option>
              <option value="oldest">Año más antiguo</option>
              <option value="name">Nombre (A–Z)</option>
            </select>
          </div>
        </div>
      </div>

      <div className="data-table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>ID</th>
              <th>Reposición GEF</th>
              <th>Área Focal</th>
              <th>Tratado</th>
              <th>Entidad del Sector Ambiente</th>
              <th>Alcance</th>
              <th>Etapa</th>
            </tr>
          </thead>
          <tbody>
            {sortedList.length > 0 ? (
              pageRows.map((p) => {
                return (
                  <tr key={p.id}>
                    <td>
                      <div>
                        <button
                          type="button"
                          className="project-name-btn"
                          onClick={() => selectProject(p)}
                        >
                          {p.name}
                        </button>
                      </div>
                    </td>
                    <td style={{ fontFamily: "var(--font-mono)", fontSize: "12px", fontWeight: "700", color: "#005a36" }}>
                      {p.id}
                    </td>
                    <td>
                      {formatGefCycleWithPeriod(p.gefPhase) || "—"}
                    </td>
                    <td>
                      <span style={{ fontSize: "12.5px", color: "#334155" }}>
                        {p.focal || "—"}
                      </span>
                    </td>
                    <td>
                      {p.treaty || "—"}
                    </td>
                    <td>
                      <span style={{ fontWeight: "600", color: "#1e293b", fontSize: "12px" }}>
                        {formatEntityAcronym(p.entity) || "—"}
                      </span>
                    </td>
                    <td>{p.scope}</td>
                    <td>
                      {formatProjectStage(p.status)}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={8} style={{ textAlign: "center", padding: "32px", color: "#64748b" }}>
                  No se encontraron proyectos con los criterios de búsqueda actuales.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>{pageCount>1&&<nav aria-label="Paginación de proyectos" className="directory-pagination"><button type="button" className="btn btn-secondary btn-sm" disabled={currentPage===0} onClick={()=>setPage(currentPage-1)}>Anterior</button><span>{currentPage*pageSize+1}–{Math.min((currentPage+1)*pageSize,sortedList.length)} de {sortedList.length}</span><button type="button" className="btn btn-secondary btn-sm" disabled={currentPage+1>=pageCount} onClick={()=>setPage(currentPage+1)}>Siguiente</button></nav>}</>}
    </section>
  );
};

