import React from "react";
import {
  Trees,
  Layers,
  Sparkles,
  PlayCircle,
  FolderArchive,
  PlusCircle,
  FileSpreadsheet,
  ShieldCheck,
} from "lucide-react";
import { useProjects, type ActiveCategory } from "../../modules/projects/application/ProjectsContext";
import { useAuth } from "../../modules/auth/application/AuthContext";

export const Sidebar: React.FC = () => {
  const {
    activeCategory,
    setActiveCategory,
    selectProject,
    clearFilters,
    openNewProjectModal,
    openBulkImportModal,
  } = useProjects();
  const { currentUser } = useAuth();

  const handleNav = (category: ActiveCategory) => {
    selectProject(null);
    clearFilters();
    setActiveCategory(category);
  };

  return (
    <aside className="app-sidebar" aria-label="Navegación de proyectos">
      {/* =========================================================================
          CATEGORÍA 1: FONDOS
          ========================================================================= */}
      <div className="sidebar-title">Fondos</div>

      <button
        type="button"
        className={`sidebar-nav-btn ${activeCategory === "fund_gef" ? "active" : ""}`}
        onClick={() => handleNav("fund_gef")}
        title="Fondo Mundial para el Medio Ambiente (GEF)"
      >
        <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <Trees size={15} />
          Fondo Mundial por el Medio Ambiente
        </span>
      </button>

      <button
        type="button"
        className={`sidebar-nav-btn ${activeCategory === "fund_others" ? "active" : ""}`}
        onClick={() => handleNav("fund_others")}
        title="Otros Fondos Internacionales (GCF, Adaptación, Cooperación Bilateral)"
      >
        <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <Layers size={15} />
          Otros Fondos
        </span>
      </button>

      {/* =========================================================================
          CATEGORÍA 2: ENCUENTRA PROYECTOS
          ========================================================================= */}
      <div className="sidebar-title" style={{ marginTop: "18px" }}>
        Encuentra Proyectos
      </div>

      <button
        type="button"
        className={`sidebar-nav-btn ${activeCategory === "status_design" ? "active" : ""}`}
        onClick={() => handleNav("status_design")}
        title="Iniciativas en fase de diseño técnico y formulación"
      >
        <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <Sparkles size={15} />
          Proyectos en Diseño
        </span>
      </button>

      <button
        type="button"
        className={`sidebar-nav-btn ${activeCategory === "status_execution" ? "active" : ""}`}
        onClick={() => handleNav("status_execution")}
        title="Iniciativas en ejecución activa"
      >
        <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <PlayCircle size={15} />
          Proyectos en Ejecución
        </span>
      </button>

      <button
        type="button"
        className={`sidebar-nav-btn ${activeCategory === "status_closure" ? "active" : ""}`}
        onClick={() => handleNav("status_closure")}
        title="Iniciativas completadas y en proceso de cierre"
      >
        <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <FolderArchive size={15} />
          Proyectos en Cierre
        </span>
      </button>

      {/* =========================================================================
          GESTIÓN INSTITUCIONAL (OGCAI)
          ========================================================================= */}
      {currentUser && (
        <>
          <div
            className="sidebar-title"
            style={{
              marginTop: "20px",
              color: "var(--primary)",
              display: "flex",
              alignItems: "center",
              gap: "6px",
              fontWeight: 700,
            }}
          >
            <ShieldCheck size={14} />
            Gestión Institucional
          </div>

          <button
            type="button"
            className="sidebar-nav-btn"
            onClick={openNewProjectModal}
            title="Registrar nuevo proyecto en la base de datos"
          >
            <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <PlusCircle size={15} />
              + Registrar Proyecto
            </span>
          </button>

          <button
            type="button"
            className="sidebar-nav-btn"
            onClick={openBulkImportModal}
            title="Cargar cartera completa de proyectos reales desde Excel o CSV"
          >
            <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <FileSpreadsheet size={15} />
              Carga Masiva (Excel/CSV)
            </span>
          </button>
        </>
      )}

      <div style={{ marginTop: "24px", paddingTop: "16px", borderTop: "1px solid #e2e8f0" }}>
        <p style={{ fontSize: "11px", color: "#94a3b8", margin: 0, lineHeight: "1.4" }}>
          Plataforma oficial de la Oficina General de Cooperación y Asuntos Internacionales — MINAM.
        </p>
      </div>
    </aside>
  );
};
