import React from "react";
import {
  Trees,
  Layers,
  PlusCircle,
  FileSpreadsheet,
  ShieldCheck,
  BarChart3,
} from "lucide-react";
import { useProjects, type ActiveCategory } from "../../modules/projects/application/ProjectsContext";
import { useAuth } from "../../modules/auth/application/AuthContext";
import {permissions} from '../../modules/auth/domain/permissions';

export const Sidebar: React.FC = () => {
  const {
    activeCategory,
    setActiveCategory,
    openNewProjectModal,
    openBulkImportModal,
  } = useProjects();
  const { currentUser } = useAuth();
  const access=permissions(currentUser);

  const handleNav = (category: ActiveCategory) => {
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
        title="Fondo para el Medio Ambiente Mundial (GEF)"
      >
        <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <Trees size={15} />
          Fondo para el Medio Ambiente Mundial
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

          {access.report && <button type="button" className={`sidebar-nav-btn ${activeCategory === "reporting" ? "active" : ""}`} onClick={() => handleNav("reporting")}><span style={{display:"flex",alignItems:"center",gap:"8px"}}><BarChart3 size={15}/> Reportería de cooperación</span></button>}

          {access.edit&&<><button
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
          </button></>}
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
