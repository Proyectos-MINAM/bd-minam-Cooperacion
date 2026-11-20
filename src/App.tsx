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
import "./core/styles/main.css";

const MainContent: React.FC = () => {
  const { isGisViewOpen, activeView, selectedProject } = useProjects();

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
              {activeView === "detail" && selectedProject ? (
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

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <ProjectsProvider>
        <MainContent />
      </ProjectsProvider>
    </AuthProvider>
  );
};

export default App;
