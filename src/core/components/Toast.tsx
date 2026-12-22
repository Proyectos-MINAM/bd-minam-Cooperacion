import React from "react";
import { CheckCircle2, Info } from "lucide-react";
import { useProjects } from "../../modules/projects/application/ProjectsContext";

export const Toast: React.FC = () => {
  const { toast } = useProjects();

  if (!toast) return null;

  return (
    <div
      className="toast-container"
      role={toast.isSuccess?'status':'alert'}
      style={{
        borderLeftColor: toast.isSuccess ? "#10b981" : "#f59e0b",
      }}
    >
      {toast.isSuccess ? (
        <CheckCircle2 size={16} color="#34d399" />
      ) : (
        <Info size={16} color="#fbbf24" />
      )}
      <span>{toast.message}</span>
    </div>
  );
};
