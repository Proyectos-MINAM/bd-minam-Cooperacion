import React, { createContext, useContext, useState, useEffect, useMemo } from "react";
import type { Project, ProjectFilters } from "../domain/Project";
import { formatEntityAcronym, formatProjectStage } from "../domain/technicalSheetFormatting";
import type { ProjectDocument, DocumentVisibility } from "../../documents/domain/Document";
import { listProjects, saveProjectRemote, importNewProjects } from "../infrastructure/SupabaseProjectRepository";
import { permissions } from "../../auth/domain/permissions";
import { useAuth } from "../../auth/application/AuthContext";
import {confirmNavigation} from "../../../core/unsavedChanges";
import {supabase} from "../../../core/infrastructure/supabase";

export type ActiveCategory =
  | "reporting"
  | "fund_gef"
  | "fund_others"
  | "status_design"
  | "status_execution"
  | "status_closure"
  | "all"
  | "approved"
  | "implementation"
  | "completed"
  | "basic_search"
  | "adv_search";

interface ProjectsContextType {
  projects: Project[];
  projectsLoading:boolean;
  projectsError:string;
  retryProjects:()=>void;
  visibleProjects: Project[]; // Filtered by public/institutional role
  filteredProjects: Project[]; // Filtered by active search/category/filters
  selectedProject: Project | null;
  activeCategory: ActiveCategory;
  activeView: "directory" | "detail";
  isGisViewOpen: boolean;
  isExecutiveReportOpen: boolean;
  isUploadModalOpen: boolean;
  uploadTargetProjectId: string | null;
  isEditModalOpen: boolean;
  editingProject: Project | null;
  isBulkImportOpen: boolean;
  filters: ProjectFilters;
  toast: { message: string; isSuccess: boolean } | null;

  // Actions
  selectProject: (p: Project | null) => void;
  setActiveCategory: (cat: ActiveCategory) => void;
  openGisView: () => void;
  closeGisView: () => void;
  openExecutiveReport: () => void;
  closeExecutiveReport: () => void;
  openUploadModal: (targetProjectId?: string) => void;
  closeUploadModal: () => void;
  openNewProjectModal: () => void;
  openEditProjectModal: (project: Project) => void;
  closeEditModal: () => void;
  openBulkImportModal: () => void;
  closeBulkImportModal: () => void;
  importProjects: (projects: Project[]) => Promise<void>;
  setFilters: (f: ProjectFilters) => void;
  clearFilters: () => void;
  saveProject: (project: Project, source?: Project) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  addDocument: (projectId: string, doc: ProjectDocument) => Promise<void>;
  toggleDocVisibility: (projectId: string, docId: string) => Promise<void>;
  deleteDoc: (projectId: string, docId: string) => Promise<void>;
  showToast: (msg: string, isSuccess?: boolean) => void;
}

const ProjectsContext = createContext<ProjectsContextType | undefined>(undefined);

export const ProjectsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectsLoading,setProjectsLoading]=useState(true),[projectsError,setProjectsError]=useState(''),[projectsReload,setProjectsReload]=useState(0);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [activeCategory, setActiveCategory] = useState<ActiveCategory>("fund_gef");
  const [activeView, setActiveView] = useState<"directory" | "detail">("directory");
  const [isGisViewOpen, setIsGisViewOpen] = useState(false);
  const [isExecutiveReportOpen, setIsExecutiveReportOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [uploadTargetProjectId,setUploadTargetProjectId]=useState<string|null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [isBulkImportOpen, setIsBulkImportOpen] = useState(false);
  const [filters, setFilters] = useState<ProjectFilters>({});
  const [toast, setToast] = useState<{ message: string; isSuccess: boolean } | null>(null);

  useEffect(() => {
    let live=true;
    setProjects([]);setSelectedProject(null);setActiveView("directory");setIsEditModalOpen(false);setEditingProject(null);
    if(!currentUser?.canReport)setActiveCategory(c=>c==="reporting"?"fund_gef":c);
    setProjectsLoading(true);setProjectsError('');
    listProjects(!!currentUser).then(data=>{if(live)setProjects(data);}).catch(()=>{if(live)setProjectsError('No se pudo consultar la cartera de proyectos. Verifique su conexión y vuelva a intentar.');}).finally(()=>{if(live)setProjectsLoading(false);});
    return()=>{live=false;};
  }, [currentUser?.id,projectsReload]);

  // Read only the newest server audit metadata; no private record content in notices.
  useEffect(()=>{
    if(!currentUser)return;
    let live=true, last:number|null=null, lastProcurement:number|null=null, busy=false;
    const check=async()=>{
      if(busy)return;busy=true;
      try{
        const r=await supabase.from("change_audit").select("id,entity,actor_id").in("entity",["projects","execution_records","project_documents"]).order("id",{ascending:false}).limit(1).maybeSingle();
        if(!live)return;
        if(!r.error&&r.data){const id=Number(r.data.id);if(last!==null&&id>last&&r.data.actor_id!==currentUser.id){setToast({message:"Hay información institucional nueva o actualizada. Consulte la ficha correspondiente.",isSuccess:true});}last=id;}
        if(currentUser.role==="admin_ogcai"){
          const p=await supabase.from("procurement_versions").select("revision,actor_id").eq("project_id","10248").order("revision",{ascending:false}).limit(1).maybeSingle();
          if(live&&!p.error){const revision=p.data?.revision||0;if(lastProcurement!==null&&revision>lastProcurement&&p.data?.actor_id!==currentUser.id)setToast({message:"Nueva información en contrataciones ASL2.",isSuccess:true});lastProcurement=revision;}
        }
      }finally{busy=false;}
    };
    void check();const timer=window.setInterval(()=>void check(),30000);const focus=()=>void check();window.addEventListener("focus",focus);
    return()=>{live=false;clearInterval(timer);window.removeEventListener("focus",focus);};
  },[currentUser?.id,currentUser?.role]);

  const showToast = (message: string, isSuccess = true) => {
    setToast({ message, isSuccess });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  // Visibility based on login role (point 3 of requirements)
  const visibleProjects = useMemo(() => {
    if (currentUser) {
      return projects; // Authenticated users see all (approved and restricted)
    }
    return projects.filter((p) => p.approved); // Public users only see approved projects
  }, [projects, currentUser]);

  // Filtered projects according to category and active filters
  const filteredProjects = useMemo(() => {
    let list = [...visibleProjects];

    // Category filter according to new specifications
    if (activeCategory === "fund_gef") {
      list = list.filter((p) => p.fund === "GEF" || p.id.startsWith("GEF"));
    } else if (activeCategory === "fund_others") {
      list = list.filter((p) => p.fund === "Otros Fondos" || (!p.fund?.includes("GEF") && !p.id.startsWith("GEF")));
    } else if (activeCategory === "status_design") {
      list = list.filter((p) => p.status === "Diseño");
    } else if (activeCategory === "status_execution" || activeCategory === "implementation") {
      list = list.filter((p) => p.status === "Ejecución");
    } else if (activeCategory === "status_closure" || activeCategory === "completed") {
      list = list.filter((p) => p.status === "Cierre");
    } else if (activeCategory === "approved") {
      list = list.filter((p) => p.approved);
    }

    // Dynamic filters
    if (filters.code) {
      const q = filters.code.toLowerCase().trim();
      list = list.filter((p) => p.id.toLowerCase().includes(q));
    }
    if (filters.name) {
      const q = filters.name.toLowerCase().trim();
      list = list.filter((p) => p.name.toLowerCase().includes(q));
    }
    if (filters.acronym) {
      const q = filters.acronym.toLowerCase().trim();
      list = list.filter((p) => p.acronym && p.acronym.toLowerCase().includes(q));
    }
    if (filters.gefPhase) {
      list = list.filter((p) => p.gefPhase?.toLowerCase() === filters.gefPhase?.toLowerCase());
    }
    if (filters.treaty) {
      list = list.filter((p) => (p.officialData?.treaties || [p.treaty]).some(v=>v?.toLowerCase() === filters.treaty?.toLowerCase()));
    }
    if (filters.focal) {
      list = list.filter((p) => (p.officialData?.focalAreas || [p.focal]).some(v=>v.toLowerCase() === filters.focal?.toLowerCase()));
    }
    if (filters.entity) {
      const q = filters.entity.toLowerCase().trim();
      list = list.filter((p) => `${p.entity} ${formatEntityAcronym(p.entity)}`.toLowerCase().includes(q));
    }
    if (filters.scope) {
      list = list.filter((p) => p.scope.toLowerCase() === filters.scope?.toLowerCase());
    }
    if (filters.status) {
      list = list.filter((p) => formatProjectStage(p.status).toLowerCase() === filters.status?.toLowerCase());
    }
    if (filters.fund) {
      list = list.filter((p) => p.fund?.toLowerCase() === filters.fund?.toLowerCase());
    }
    if (filters.region) {
      list = list.filter((p) => (p.officialData?.locations.length ? p.officialData.locations.map(l=>l.region) : [p.region]).some(v=>v.toLowerCase() === filters.region?.toLowerCase()));
    }
    if (filters.agency) {
      list = list.filter((p) => p.agency.toLowerCase().includes(filters.agency?.toLowerCase() || ""));
    }
    if (filters.type) {
      list = list.filter((p) => p.type.toLowerCase() === filters.type?.toLowerCase());
    }
    if (filters.year) {
      list = list.filter((p) => p.year === Number(filters.year));
    }
    if (filters.country) {
      list = list.filter((p) => (p.country || "Perú").toLowerCase() === filters.country?.toLowerCase());
    }
    if (filters.search) {
      const q = filters.search.toLowerCase().trim();
      list = list.filter((p) =>
        p.name.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.acronym?.toLowerCase().includes(q) ||
        p.region?.toLowerCase().includes(q) ||
        p.treaty?.toLowerCase().includes(q)
      );
    }

    // Advanced search conditions
    if (filters.words) {
      const words = filters.words.toLowerCase().split(/\s+/).filter(Boolean);
      list = list.filter((p) => {
        const full = `${p.name} ${p.acronym} ${p.focal} ${p.region} ${p.id}`.toLowerCase();
        return words.every((w) => full.includes(w));
      });
    }
    if (filters.phrase) {
      const phrase = filters.phrase.toLowerCase().trim();
      list = list.filter((p) =>
        `${p.name} ${p.acronym} ${p.focal} ${p.region} ${p.id}`.toLowerCase().includes(phrase)
      );
    }
    if (filters.any) {
      const anyWords = filters.any.toLowerCase().split(/\s+/).filter(Boolean);
      list = list.filter((p) => {
        const full = `${p.name} ${p.acronym} ${p.focal} ${p.region} ${p.id}`.toLowerCase();
        return anyWords.some((w) => full.includes(w));
      });
    }
    if (filters.not) {
      const notWords = filters.not.toLowerCase().split(/\s+/).filter(Boolean);
      list = list.filter((p) => {
        const full = `${p.name} ${p.acronym} ${p.focal} ${p.region} ${p.id}`.toLowerCase();
        return notWords.every((w) => !full.includes(w));
      });
    }
    if (filters.yearFrom) {
      list = list.filter((p) => p.year >= (filters.yearFrom || 0));
    }
    if (filters.yearTo) {
      list = list.filter((p) => p.year <= (filters.yearTo || 9999));
    }

    return list;
  }, [visibleProjects, activeCategory, filters]);

  const selectProject = (p: Project | null) => {
    if(p?.id!==selectedProject?.id&&!confirmNavigation())return;
    setSelectedProject(p);
    setActiveView(p ? "detail" : "directory");
  };

  const clearFilters = () => {
    setFilters({});
  };

  const saveProject = async (project: Project, source?: Project) => {
    if(!permissions(currentUser,project.id).edit)throw new Error("Sin permiso de edición.");
    try {if(isEditModalOpen && !editingProject && !source) await importNewProjects([project]); else await saveProjectRemote(project,source??editingProject??projects.find(p=>p.id===project.id));}catch(e){showToast(e instanceof Error?e.message:"No se pudo guardar.",false);throw e;}
    const updatedList = await listProjects(!!currentUser);
    setProjects(updatedList);
    if (selectedProject?.id === project.id) {
      setSelectedProject(updatedList.find(p=>p.id===project.id)||null);
    }
    setIsEditModalOpen(false);
    setEditingProject(null);
    showToast(`Proyecto ${project.id} guardado correctamente.`);
  };

  const deleteProject = async (id: string) => {
    showToast("La eliminación está deshabilitada para proteger el expediente "+id+".",false);
  };

  const importProjects = async (newProjects: Project[]) => {
    if(!currentUser||currentUser.role==="viewer")throw new Error("Sin permiso de edición.");
    await importNewProjects(newProjects);
    const updatedList = await listProjects(!!currentUser);
    setProjects(updatedList);
    setIsBulkImportOpen(false);
    showToast(`Se han importado ${newProjects.length} proyectos exitosamente.`);
  };

  const addDocument = async (projectId: string, doc: ProjectDocument) => {
    const p = projects.find((item) => item.id === projectId);
    if (!p) return;
    const updatedDocs = [...p.docs, doc];
    const updatedProject: Project = { ...p, docs: updatedDocs };
    await saveProject(updatedProject);
    showToast(`Documento «${doc.name}» cargado a ${projectId}.`);
  };

  const toggleDocVisibility = async (projectId: string, docId: string) => {
    const p = projects.find((item) => item.id === projectId);
    if (!p) return;
    const updatedDocs = p.docs.map((d) => {
      if (typeof d === "object" && d !== null && (d as ProjectDocument).id === docId) {
        const currentVis = (d as ProjectDocument).visibility;
        const newVis: DocumentVisibility = currentVis === "public" ? "institutional" : "public";
        return { ...(d as ProjectDocument), visibility: newVis };
      }
      return d;
    });
    const updatedProject: Project = { ...p, docs: updatedDocs };
    await saveProject(updatedProject);
    showToast("Visibilidad de documento actualizada.");
  };

  const deleteDoc = async (projectId: string, docId: string) => {
    const p = projects.find((item) => item.id === projectId);
    if (!p) return;
    const updatedDocs = p.docs.filter((d) => {
      if (typeof d === "object" && d !== null) {
        return (d as ProjectDocument).id !== docId;
      }
      return true;
    });
    const updatedProject = { ...p, docs: updatedDocs };
    await saveProject(updatedProject);
    showToast("Documento eliminado del proyecto.");
  };

  return (
    <ProjectsContext.Provider
      value={{
        projects,
        projectsLoading,projectsError,retryProjects:()=>setProjectsReload(n=>n+1),
        visibleProjects,
        filteredProjects,
        selectedProject,
        activeCategory,
        activeView,
        isGisViewOpen,
        isExecutiveReportOpen,
        isUploadModalOpen,uploadTargetProjectId,
        isEditModalOpen,
        editingProject,
        filters,
        toast,
        selectProject,
        setActiveCategory: (cat) => {
          if(!confirmNavigation())return;
          if(cat==="reporting"&&!permissions(currentUser).report)return;
          setFilters({});
          setActiveCategory(cat);
          setSelectedProject(null);
          setActiveView("directory");
        },
        openGisView: () => setIsGisViewOpen(true),
        closeGisView: () => setIsGisViewOpen(false),
        openExecutiveReport: () => setIsExecutiveReportOpen(true),
        closeExecutiveReport: () => setIsExecutiveReportOpen(false),
        openUploadModal: (id) => {if(!permissions(currentUser).edit)return;setUploadTargetProjectId(id||null);setIsUploadModalOpen(true);},
        closeUploadModal: () => setIsUploadModalOpen(false),
        openNewProjectModal: () => {
          if(!permissions(currentUser).edit)return;
          setEditingProject(null);
          setIsEditModalOpen(true);
        },
        openEditProjectModal: (p) => {
          if(!permissions(currentUser).edit)return;
          setEditingProject(p);
          setIsEditModalOpen(true);
        },
        closeEditModal: () => {
          setIsEditModalOpen(false);
          setEditingProject(null);
        },
        isBulkImportOpen,
        openBulkImportModal: () => {if(permissions(currentUser).edit)setIsBulkImportOpen(true);},
        closeBulkImportModal: () => setIsBulkImportOpen(false),
        importProjects,
        setFilters,
        clearFilters,
        saveProject,
        deleteProject,
        addDocument,
        toggleDocVisibility,
        deleteDoc,
        showToast,
      }}
    >
      {children}
    </ProjectsContext.Provider>
  );
};

export const useProjects = (): ProjectsContextType => {
  const ctx = useContext(ProjectsContext);
  if (!ctx) {
    throw new Error("useProjects must be used within a ProjectsProvider");
  }
  return ctx;
};
