import React from "react";
import { Lock, LogOut, PlusCircle, UploadCloud, User } from "lucide-react";
import { permissions } from "../domain/permissions";
import { confirmNavigation } from "../../../core/unsavedChanges";
import { useAuth } from "../application/AuthContext";
import { useProjects } from "../../projects/application/ProjectsContext";

export const AuthSidebarCard: React.FC = () => {
  const { currentUser, logout, openAuthModal } = useAuth();
  const { openNewProjectModal, openUploadModal } = useProjects();

  if (!currentUser) {
    return (
      <div className="auth-sidebar-box">
        <button
          type="button"
          className="btn-sidebar-login"
          onClick={openAuthModal}
        >
          <Lock size={14} />
          <span>Iniciar sesión institucional</span>
        </button>
      </div>
    );
  }

  return (
    <div className="auth-sidebar-box">
      <div className="user-session-card">
        <div className="session-user-info">
          <div className="session-avatar">
            <User size={16} />
          </div>
          <div className="session-user-text">
            <strong>{currentUser.name}</strong>
            <span>{currentUser.email}</span>
          </div>
        </div>
        <div className="session-actions">
          {permissions(currentUser).edit&&<><button
            type="button"
            className="session-action-btn primary"
            onClick={openNewProjectModal}
          >
            <PlusCircle size={14} />
            <span>+ Registrar nuevo proyecto</span>
          </button>
          <button
            type="button"
            className="session-action-btn"
            onClick={() => openUploadModal()}
          >
            <UploadCloud size={14} />
            <span>Subir documentos</span>
          </button></>}
          <button
            type="button"
            className="session-action-btn logout"
            onClick={()=>{if(confirmNavigation())logout();}}
          >
            <LogOut size={13} />
            <span>Cerrar sesión institucional</span>
          </button>
        </div>
      </div>
    </div>
  );
};
