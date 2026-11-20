import React from "react";
import { ChevronRight, Home } from "lucide-react";
import { useProjects } from "../../modules/projects/application/ProjectsContext";

export const Breadcrumb: React.FC = () => {
  const { activeCategory, selectedProject, activeView, selectProject } = useProjects();

  const getCategoryInfo = () => {
    switch (activeCategory) {
      case "fund_gef":
        return { parent: "Fondos", name: "Fondo Mundial por el Medio Ambiente" };
      case "fund_others":
        return { parent: "Fondos", name: "Otros Fondos" };
      case "status_design":
        return { parent: "Encuentra Proyectos", name: "Proyectos en Diseño" };
      case "status_execution":
      case "implementation":
        return { parent: "Encuentra Proyectos", name: "Proyectos en Ejecución" };
      case "status_closure":
      case "completed":
        return { parent: "Encuentra Proyectos", name: "Proyectos en Cierre" };
      default:
        return { parent: "Fondos", name: "Fondo Mundial por el Medio Ambiente" };
    }
  };

  const info = getCategoryInfo();

  return (
    <div className="app-crumb">
      <span
        style={{ cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "4px" }}
        onClick={() => selectProject(null)}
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
