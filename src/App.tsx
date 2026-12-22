import React from "react";
import { AuthProvider } from "./modules/auth/application/AuthContext";
import { ProjectsProvider, useProjects } from "./modules/projects/application/ProjectsContext";
import { Header } from "./core/components/Header";
import { Sidebar } from "./core/components/Sidebar";
import { Breadcrumb } from "./core/components/Breadcrumb";
import { Toast } from "./core/components/Toast";
import { ProjectTableView } from "./modules/projects/presentation/ProjectTableView";
import { ProjectDetailView } from "./modules/projects/presentation/ProjectDetailView";
import { ProjectEditModal } from "./modules/projects/presentation/ProjectEditModal";
import { FullscreenGisView } from "./modules/gis/presentation/FullscreenGisView";
import { UploadDocumentModal } from "./modules/documents/presentation/UploadDocumentModal";
import { LoginModal } from "./modules/auth/presentation/LoginModal";
import { BulkImportModal } from "./modules/projects/presentation/BulkImportModal";
import { CooperationReport } from "./modules/reporting/CooperationReport";
import { useAuth } from "./modules/auth/application/AuthContext";
import "./core/styles/main.css";

const MainContent: React.FC = () => {
  const { isGisViewOpen, activeView, selectedProject, activeCategory } = useProjects();
  const {currentUser}=useAuth();

  return (
    <div className="app-layout">
      <Header />

      <main className="app-container">
        {isGisViewOpen ? (
          <FullscreenGisView />
        ) : (
          <>
            <Breadcrumb />
            <div className="page-grid">
              <Sidebar />
              {activeCategory === "reporting" ? (
                currentUser?.canReport ? <CooperationReport key={currentUser.id}/> : <section className="main-content"><p>Acceso reservado al nivel 3.</p></section>
              ) : activeView === "detail" && selectedProject ? (
                <ProjectDetailView project={selectedProject} />
              ) : (
                <ProjectTableView />
              )}
            </div>
          </>
        )}
      </main>

      {/* Global Modals & Notifications */}
      <LoginModal />
      <ProjectEditModal />
      <BulkImportModal />
      <UploadDocumentModal />
      <Toast />
    </div>
  );
};

function ScopedProjects(){
 const {currentUser}=useAuth();
 const scope=currentUser?currentUser.id+":"+currentUser.role+":"+Boolean(currentUser.canReport):"public";
 return <ProjectsProvider key={scope}><MainContent/></ProjectsProvider>;
}
export const App: React.FC = () => {
  return (
    <AuthProvider>
      <ScopedProjects/>
    </AuthProvider>
  );
};

export default App;
