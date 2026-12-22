import React,{lazy,Suspense} from "react";
import { AuthProvider } from "./modules/auth/application/AuthContext";
import { ProjectsProvider, useProjects } from "./modules/projects/application/ProjectsContext";
import { Header } from "./core/components/Header";
import { Sidebar } from "./core/components/Sidebar";
import { Breadcrumb } from "./core/components/Breadcrumb";
import { Toast } from "./core/components/Toast";
import { ProjectTableView } from "./modules/projects/presentation/ProjectTableView";
import { LoginModal } from "./modules/auth/presentation/LoginModal";
import { useAuth } from "./modules/auth/application/AuthContext";
import {permissions} from './modules/auth/domain/permissions';
import "./core/styles/main.css";
const ProjectDetailView=lazy(()=>import('./modules/projects/presentation/ProjectDetailView').then(m=>({default:m.ProjectDetailView})));
const ProjectEditModal=lazy(()=>import('./modules/projects/presentation/ProjectEditModal').then(m=>({default:m.ProjectEditModal})));
const FullscreenGisView=lazy(()=>import('./modules/gis/presentation/FullscreenGisView').then(m=>({default:m.FullscreenGisView})));
const UploadDocumentModal=lazy(()=>import('./modules/documents/presentation/UploadDocumentModal').then(m=>({default:m.UploadDocumentModal})));
const BulkImportModal=lazy(()=>import('./modules/projects/presentation/BulkImportModal').then(m=>({default:m.BulkImportModal})));
const CooperationReport=lazy(()=>import('./modules/reporting/CooperationReport').then(m=>({default:m.CooperationReport})));
const loading=<p className="module-loading" role="status">Cargando sección…</p>;

const MainContent: React.FC = () => {
  const { isGisViewOpen, activeView, selectedProject, activeCategory,isEditModalOpen,isBulkImportOpen,isUploadModalOpen } = useProjects();
  const {currentUser}=useAuth();

  return (
    <div className="app-layout">
      <Header />

      <main className="app-container" id="main-content" tabIndex={-1}>
        {isGisViewOpen ? (
          <Suspense fallback={loading}><FullscreenGisView /></Suspense>
        ) : (
          <>
            <Breadcrumb />
            <div className="page-grid">
              <Sidebar />
              <Suspense fallback={loading}>{activeCategory === "reporting" ? (
                currentUser&&permissions(currentUser).report ? <CooperationReport key={currentUser.id}/> : <section className="main-content"><p>Acceso reservado al nivel 3.</p></section>
              ) : activeView === "detail" && selectedProject ? (
                <ProjectDetailView project={selectedProject} />
              ) : (
                <ProjectTableView />
              )}</Suspense>
            </div>
          </>
        )}
      </main>

      {/* Global Modals & Notifications */}
      <LoginModal />
      <Suspense fallback={loading}>{isEditModalOpen&&<ProjectEditModal />}{isBulkImportOpen&&<BulkImportModal />}{isUploadModalOpen&&<UploadDocumentModal />}</Suspense>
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
