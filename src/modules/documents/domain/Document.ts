export type DocumentVisibility = "public" | "institutional";

export type Anexo2EvidenceCategory =
  | "Formulación y Aprobación GEF"
  | "Planes e Instrumentos Operativos"
  | "Convenios y Gobernanza"
  | "Reportes Financieros"
  | "Contrataciones y Adquisiciones"
  | "Supervisión, Monitoreo y Auditorías"
  | "Evidencias y Actividades de Campo"
  | "Cierre del Proyecto";

export interface ProjectDocument {
  id: string;
  name: string;
  type: string; // Tipo según ANEXO 2 (e.g. "Nota Conceptual / PIF", "PRODOC y Anexos", "PAC", "Plan Operativo", "Reporte Financiero Trimestral", etc.)
  category?: Anexo2EvidenceCategory | string; // Categoría principal ANEXO 2
  subCategory?: string; // Sub-requisito específico
  size: string;
  uploadDate: string;
  visibility: DocumentVisibility;
  author?: string; // Entidad o dependencia responsable (e.g. "MINAM / OGCAI", "PNUD Perú", "SERNANP")
  codeSGD?: string; // Código de expediente SGD
  downloadUrl?: string;
  projectId?: string;
  objectPath?: string;
  mimeType?: string;
  replacesId?: string;
  createdBy?: string;
}

