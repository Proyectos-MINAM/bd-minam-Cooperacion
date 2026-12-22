import React from "react";
import { ChevronRight, Home } from "lucide-react";
import { useProjects } from "../../modules/projects/application/ProjectsContext";

export const Breadcrumb: React.FC = () => {
  const { activeCategory, selectedProject, activeView, selectProject, setActiveCategory } = useProjects();

  const getCategoryInfo = () => {
    switch (activeCategory) {
      case "reporting":
        return { parent: "Gestión institucional", name: "Reportería de cooperación" };
      case "fund_gef":
        return { parent: "Fondos", name: "Fondo para el Medio Ambiente Mundial" };
      case "fund_others":
        return { parent: "Fondos", name: "Otros Fondos" };
      default:
        return { parent: "Fondos", name: "Fondo para el Medio Ambiente Mundial" };
    }
  };

  const info = getCategoryInfo();

  return (
    <div className="app-crumb">
      <span
        style={{ cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "4px" }}
        onClick={() => activeCategory==="reporting"?setActiveCategory("fund_gef"):selectProject(null)}
      >
        <Home size={13} />
        Inicio
      </span>
      <ChevronRight size={12} />
      <span>{info.parent}</span>
      <ChevronRight size={12} />
      {activeView === "detail" && selectedProject ? (
        <>
          <span style={{ cursor: "pointer" }} onClick={() => selectProject(null)}>
            {info.name}
          </span>
          <ChevronRight size={12} />
          <span className="active">{selectedProject.id}</span>
        </>
      ) : (
        <span className="active">{info.name}</span>
      )}
    </div>
  );
};
