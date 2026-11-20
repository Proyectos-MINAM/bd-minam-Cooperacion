import React, { useState } from "react";
import {
  FileText,
  UploadCloud,
  Download,
  Eye,
  Lock,
  Search,
  ExternalLink,
  Trash2,
  Folder,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import type { Project } from "../../projects/domain/Project";
import type { ProjectDocument } from "../domain/Document";
import { useProjects } from "../../projects/application/ProjectsContext";
import { useAuth } from "../../auth/application/AuthContext";
import { DocumentPreviewModal } from "./DocumentPreviewModal";

interface DocumentListTableProps {
  project: Project;
}

// 17 Encabezados oficiales extraídos literalmente de las hojas del MINAM (ANEXO 2)
interface OfficialHeading {
  id: string;
  title: string;
  matches: (doc: ProjectDocument) => boolean;
}

const OFFICIAL_HEADINGS: OfficialHeading[] = [
  // Hoja 1
  {
    id: "pif",
    title: "NOTA CONCEPTUAL O PROJECT INFORMATION FORM (PIF)",
    matches: (d) => {
      const t = (d.type + " " + d.name).toLowerCase();
      return /(^|[^a-z0-9])pif([^a-z0-9]|$)/i.test(t) || t.includes("nota conceptual") || t.includes("project information form");
    },
  },
  {
    id: "prodoc",
    title: "PRODOC Y ANEXOS OFICIALES",
    matches: (d) => {
      const t = (d.type + " " + d.name).toLowerCase();
      return /(^|[^a-z0-9])prodoc([^a-z0-9]|$)/i.test(t) || t.includes("anexos oficiales");
    },
  },
  {
    id: "pac",
    title: "Plan de adquisición y contrataciones (PAC)",
    matches: (d) => {
      const t = (d.type + " " + d.name).toLowerCase();
      return (
        /(^|[^a-z0-9])pac([^a-z0-9]|$)/i.test(t) ||
        t.includes("adquisición y contrataciones") ||
        t.includes("adquisiciones y contrataciones") ||
        t.includes("plan de adquisiciones")
      );
    },
  },
  {
    id: "poa",
    title: "Plan Operativo",
    matches: (d) => {
      const t = (d.type + " " + d.name).toLowerCase();
      return (
        t.includes("plan operativo") ||
        /(^|[^a-z0-9])poa([^a-z0-9]|$)/i.test(t)
      ) && !/(^|[^a-z0-9])pac([^a-z0-9]|$)/i.test(t);
    },
  },

  // Hoja 2
  {
    id: "carta-intencion",
    title: "CARTA DE INTENCIÓN",
    matches: (d) => {
      const t = (d.type + " " + d.name).toLowerCase();
      return t.includes("intención") || t.includes("intencion");
    },
  },
  {
    id: "carta-cofin",
    title: "CARTA DE COFINANCIAMIENTO PAÍS",
    matches: (d) => {
      const t = (d.type + " " + d.name).toLowerCase();
      return t.includes("cofinanciamiento") || t.includes("cofin");
    },
  },
  {
    id: "carta-ppg",
    title: "CARTA DE DESEMBOLSO DEL PROJECT PREPARATION GRANT (PPG)",
    matches: (d) => {
      const t = (d.type + " " + d.name).toLowerCase();
      return /(^|[^a-z0-9])ppg([^a-z0-9]|$)/i.test(t) || t.includes("desembolso");
    },
  },
  {
    id: "carta-endoso",
    title: "CARTA DE ENDOSO DEL GEF",
    matches: (d) => {
      const t = (d.type + " " + d.name).toLowerCase();
      return t.includes("endoso") || t.includes("endorsement");
    },
  },
  {
    id: "convenios",
    title: "Convenios",
    matches: (d) => {
      const t = (d.type + " " + d.name).toLowerCase();
      return t.includes("convenio") || t.includes("acuerdo marco");
    },
  },
  {
    id: "instrumentos-operativos",
    title: "Instrumentos operativos del Proyecto",
    matches: (d) => {
      const t = (d.type + " " + d.name).toLowerCase();
      return (
        t.includes("manual operativo") ||
        /(^|[^a-z0-9])mop([^a-z0-9]|$)/i.test(t) ||
        t.includes("género") ||
        t.includes("genero") ||
        t.includes("salvaguarda") ||
        t.includes("participación") ||
        t.includes("participacion") ||
        t.includes("acta_sesion") ||
        t.includes("actas de sesiones") ||
        t.includes("comité directivo") ||
        t.includes("instrumentos operativos")
      );
    },
  },
  {
    id: "reporte-financiero",
    title: "Reporte financiero trimestral",
    matches: (d) => {
      const t = (d.type + " " + d.name).toLowerCase();
      return t.includes("financiero trimestral") || t.includes("fin_q") || (t.includes("financiero") && !t.includes("cdr"));
    },
  },
  {
    id: "cdr",
    title: "Reporte combinado de gastos o equivalente",
    matches: (d) => {
      const t = (d.type + " " + d.name).toLowerCase();
      return /(^|[^a-z0-9])cdr([^a-z0-9]|$)/i.test(t) || t.includes("combinado de gastos");
    },
  },
  {
    id: "servicios",
    title: "Documentos vinculados con proceso de contratación de servicios",
    matches: (d) => {
      const t = (d.type + " " + d.name).toLowerCase();
      return t.includes("contratación de servicios") || t.includes("contratos_staff") || t.includes("tdr_contratos") || t.includes("staff_permanente");
    },
  },
  {
    id: "bienes",
    title: "Documentos vinculados con proceso de adquisición de bienes",
    matches: (d) => {
      const t = (d.type + " " + d.name).toLowerCase();
      return (
        t.includes("adquisición de bienes") ||
        t.includes("adquisicion de bienes") ||
        t.includes("puestos_control") ||
        t.includes("licitacion") ||
        t.includes("compra de bienes")
      );
    },
  },
  {
    id: "supervision",
    title: "Documentos vinculados con la supervisión y monitoreo de la implementación del Proyecto",
    matches: (d) => {
      const t = (d.type + " " + d.name).toLowerCase();
      return (
        t.includes("supervisión") ||
        t.includes("supervision") ||
        t.includes("monitoreo") ||
        t.includes("informe_gestion") ||
        t.includes("informe de gestión") ||
        /(^|[^a-z0-9])pir([^a-z0-9]|$)/i.test(t) ||
        /(^|[^a-z0-9])mtr([^a-z0-9]|$)/i.test(t) ||
        t.includes("auditor") ||
        t.includes("evaluación final")
      );
    },
  },
  {
    id: "evidencias",
    title: "Documentos vinculados con las actividades más relevantes de la ejecución del Proyecto y evidencias",
    matches: (d) => {
      const t = (d.type + " " + d.name).toLowerCase();
      return t.includes("taller") || t.includes("misión") || t.includes("mision") || t.includes("campo") || t.includes("evidencia");
    },
  },

  // Hoja 3
  {
    id: "cierre",
    title: "Documentos vinculados con cierre del proyecto",
    matches: (d) => {
      const t = (d.type + " " + d.name).toLowerCase();
      return t.includes("cierre") || t.includes("transferencia") || t.includes("entrega de cargo");
    },
  },
];

export const DocumentListTable: React.FC<DocumentListTableProps> = ({ project }) => {
  const { toggleDocVisibility, deleteDoc, openUploadModal } = useProjects();
  const { currentUser } = useAuth();

  const [searchTerm, setSearchTerm] = useState("");
  const [showAllRequirements, setShowAllRequirements] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<ProjectDocument | null>(null);
  const [collapsedSections, setCollapsedSections] = useState<Set<string>>(new Set());

  const toggleSectionCollapse = (sectionId: string) => {
    setCollapsedSections((prev) => {
      const next = new Set(prev);
      if (next.has(sectionId)) {
        next.delete(sectionId);
      } else {
        next.add(sectionId);
      }
      return next;
    });
  };

  // Normalizar documentos del proyecto
  const docList: ProjectDocument[] = (project.docs || []).map((d, index) => {
    if (typeof d === "object" && d !== null) {
      const doc = d as ProjectDocument;
      return {
        ...doc,
        author: doc.author || project.agency || "MINAM / OGCAI",
        codeSGD: doc.codeSGD || `SGD-${project.year}-${String(10000 + index * 123)}`,
      };
    }
    return {
      id: `doc-legacy-${index}`,
      name: String(d),
      type: "Documento oficial",
      size: "2.1 MB",
      uploadDate: `${project.year}-04-01`,
      visibility: "public",
      author: project.agency || "MINAM",
      codeSGD: `SGD-${project.year}-${String(10000 + index * 123)}`,
    };
  });

  // Filtrar según usuario: público solo ve públicos
  const authFilteredDocs = currentUser
    ? docList
    : docList.filter((d) => d.visibility === "public");

  // Filtrado por buscador
  const searchedDocs = authFilteredDocs.filter((doc) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return (
      doc.name.toLowerCase().includes(term) ||
      doc.type.toLowerCase().includes(term) ||
      (doc.author && doc.author.toLowerCase().includes(term)) ||
      (doc.codeSGD && doc.codeSGD.toLowerCase().includes(term))
    );
  });

  // Agrupamiento por los encabezados oficiales de ANEXO 2
  const groupedHeadings = OFFICIAL_HEADINGS.map((heading) => {
    const docs = searchedDocs.filter((d) => heading.matches(d));
    return {
      ...heading,
      docs,
    };
  });

  // Documentos que no caigan en ningún encabezado principal van a "Otros Documentos Oficiales"
  const assignedDocIds = new Set(groupedHeadings.flatMap((h) => h.docs.map((d) => d.id)));
  const unassignedDocs = searchedDocs.filter((d) => !assignedDocIds.has(d.id));

  // Por defecto, mostrar solo los encabezados con documentos (para máxima sencillez como APEC)
  const visibleHeadings = showAllRequirements
    ? groupedHeadings
    : groupedHeadings.filter((h) => h.docs.length > 0);

  // Descarga con certificación de metadatos
  const handleDownload = (doc: ProjectDocument) => {
    const content = `========================================================================
MINISTERIO DEL AMBIENTE - REPÚBLICA DEL PERÚ
OFICINA GENERAL DE COOPERACIÓN Y ASUNTOS INTERNACIONALES (OGCAI)
EXPEDIENTE DIGITAL OFICIAL - REQUERIMIENTO ANEXO 2: EVIDENCIA / DOCUMENTACIÓN
========================================================================

DOCUMENTO: ${doc.name}
REQUERIMIENTO OFICIAL: ${doc.type}
PROYECTO: [${project.id}] ${project.name}
AGENCIA IMPLEMENTADORA: ${project.agency}
ENTIDAD EJECUTORA: ${project.entity}
FECHA DE PUBLICACIÓN: ${doc.uploadDate}
TAMAÑO: ${doc.size}
NIVEL DE ACCESO: ${doc.visibility === "institutional" ? "Institucional (Consulta Interna)" : "Público"}
REGISTRO SGD: ${doc.codeSGD || `SGD-MINAM-2025-${Math.floor(100000 + Math.random() * 900000)}`}
ESTADO: Validado por la Oficina General de Cooperación y Asuntos Internacionales

========================================================================
`;
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = doc.name.endsWith(".pdf") ? doc.name.replace(".pdf", "_oficial.txt") : `${doc.name}_oficial.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ width: "100%" }}>
      {/* Barra de Búsqueda y Herramientas simple y directa */}
      <div className="apec-doc-toolbar">
        <div style={{ display: "flex", alignItems: "center", gap: "10px", flex: 1, maxWidth: "450px" }}>
          <div style={{ position: "relative", width: "100%" }}>
            <input
              type="text"
              placeholder="Buscar documento o expediente..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: "100%",
                padding: "6px 10px 6px 28px",
                fontSize: "12px",
                border: "1px solid #9bc2b1",
                borderRadius: "3px",
                outline: "none",
                background: "#ffffff",
              }}
            />
            <Search
              size={13}
              style={{ position: "absolute", left: "9px", top: "8px", color: "#005a36" }}
            />
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <label style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "12px", color: "#143e37", cursor: "pointer", userSelect: "none" }}>
            <input
              type="checkbox"
              checked={showAllRequirements}
              onChange={(e) => setShowAllRequirements(e.target.checked)}
              style={{ accentColor: "#005a36", cursor: "pointer" }}
            />
            <span>Ver lista completa de requisitos ANEXO 2 (17 secciones)</span>
          </label>

          {currentUser && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => openUploadModal(project.id)}
              style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "5px 12px" }}
            >
              <UploadCloud size={13} />
              <span>Subir Documento</span>
            </button>
          )}
        </div>
      </div>

      {/* Tabla Única de Documentos Estilo APEC: Agrupada directamente bajo los encabezados oficiales */}
      <div style={{ overflowX: "auto" }}>
        <table className="apec-doc-table">
          <thead>
            <tr>
              <th style={{ width: "38%" }}>Nombre del Documento / Expediente</th>
              <th style={{ width: "13%" }}>Fecha de Carga</th>
              <th style={{ width: "16%" }}>Entidad / Autor</th>
              <th style={{ width: "9%" }}>Tamaño</th>
              <th style={{ width: "11%" }}>Visibilidad</th>
              <th style={{ width: "13%", textAlign: "center" }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {visibleHeadings.length === 0 && unassignedDocs.length === 0 && (
              <tr>
                <td colSpan={6} style={{ textAlign: "center", padding: "30px 16px", color: "#64748b" }}>
                  <Folder size={26} color="#94a3b8" style={{ display: "block", margin: "0 auto 8px" }} />
                  <strong style={{ color: "#334155", fontSize: "13px" }}>No se registran documentos de respaldo para este proyecto.</strong>
                  <div style={{ fontSize: "11.5px", marginTop: "4px" }}>
                    Marque la casilla superior "Ver lista completa de requisitos ANEXO 2" para consultar las 17 secciones oficiales.
                  </div>
                </td>
              </tr>
            )}

            {visibleHeadings.map((section) => {
              const isCollapsed = collapsedSections.has(section.id);
              return (
                <React.Fragment key={section.id}>
                  {/* Encabezado de la Ficha ANEXO 2 (Convenios, Reporte Financiero, etc.) */}
                  <tr
                    className="apec-doc-section-row"
                    onClick={() => toggleSectionCollapse(section.id)}
                    style={{ cursor: "pointer", userSelect: "none" }}
                    title="Haga clic para expandir o contraer este grupo"
                  >
                    <td colSpan={6}>
                      <div className="apec-doc-section-title">
                        {isCollapsed ? (
                          <ChevronRight size={14} color="#005a36" />
                        ) : (
                          <ChevronDown size={14} color="#005a36" />
                        )}
                        <Folder size={14} color="#005a36" />
                        <span>{section.title}</span>
                        <span className="apec-doc-section-count">
                          {section.docs.length}
                        </span>
                      </div>
                    </td>
                  </tr>

                  {/* Documentos pertenecientes a este encabezado */}
                  {!isCollapsed && (
                    <>
                      {section.docs.length > 0 ? (
                        section.docs.map((doc) => {
                          const isInstitutional = doc.visibility === "institutional";
                          return (
                            <tr key={doc.id} className="apec-doc-item-row">
                              {/* Nombre del Archivo con viñeta / icono */}
                              <td style={{ paddingLeft: "32px" }}>
                                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                  <FileText size={14} color="#005a36" style={{ flexShrink: 0 }} />
                                  <button
                                    type="button"
                                    onClick={() => setPreviewDoc(doc)}
                                    style={{
                                      background: "none",
                                      border: "none",
                                      padding: 0,
                                      textAlign: "left",
                                      color: "#004529",
                                      fontWeight: 600,
                                      cursor: "pointer",
                                      textDecoration: "underline",
                                      fontSize: "12px",
                                    }}
                                  >
                                    {doc.name}
                                  </button>
                                  {doc.codeSGD && (
                                    <span style={{ fontSize: "11px", color: "#64748b" }}>
                                      ({doc.codeSGD})
                                    </span>
                                  )}
                                </div>
                              </td>

                              {/* Fecha */}
                              <td style={{ fontSize: "11.5px", whiteSpace: "nowrap" }}>
                                {doc.uploadDate}
                              </td>

                              {/* Entidad / Autor */}
                              <td style={{ fontSize: "11.5px", color: "#334155" }}>
                                {doc.author || project.agency || "MINAM"}
                              </td>

                              {/* Tamaño */}
                              <td style={{ fontSize: "11.5px", color: "#64748b" }}>
                                {doc.size}
                              </td>

                              {/* Visibilidad */}
                              <td>
                                {isInstitutional ? (
                                  <span className="apec-pill-badge apec-badge-internal" title="Solo visible para usuarios institucionales">
                                    <Lock size={10} style={{ display: "inline", marginRight: "3px" }} />
                                    Interno
                                  </span>
                                ) : (
                                  <span className="apec-pill-badge apec-badge-public" title="Visible al público general">
                                    <Eye size={10} style={{ display: "inline", marginRight: "3px" }} />
                                    Público
                                  </span>
                                )}
                              </td>

                              {/* Acciones */}
                              <td style={{ textAlign: "center", whiteSpace: "nowrap" }}>
                                <div style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                                  <button
                                    type="button"
                                    className="btn btn-secondary btn-sm"
                                    style={{ padding: "3px 7px", fontSize: "11px" }}
                                    onClick={() => setPreviewDoc(doc)}
                                    title="Ver Ficha SGD y Metadatos"
                                  >
                                    <ExternalLink size={11} />
                                    <span>Ver</span>
                                  </button>

                                  <button
                                    type="button"
                                    className="btn btn-secondary btn-sm"
                                    style={{ padding: "3px 7px", fontSize: "11px" }}
                                    onClick={() => handleDownload(doc)}
                                    title="Descargar Expediente Certificado"
                                  >
                                    <Download size={11} />
                                    <span>Descargar</span>
                                  </button>

                                  {currentUser && (
                                    <>
                                      <button
                                        type="button"
                                        className="btn btn-secondary btn-sm"
                                        style={{ padding: "3px 6px" }}
                                        onClick={() => toggleDocVisibility(project.id, doc.id)}
                                        title={isInstitutional ? "Cambiar a Público" : "Cambiar a Interno"}
                                      >
                                        {isInstitutional ? <Eye size={11} /> : <Lock size={11} />}
                                      </button>

                                      <button
                                        type="button"
                                        className="btn btn-danger btn-sm"
                                        style={{ padding: "3px 6px" }}
                                        onClick={() => {
                                          if (confirm(`¿Desea eliminar el documento ${doc.name}?`)) {
                                            deleteDoc(project.id, doc.id);
                                          }
                                        }}
                                        title="Eliminar documento"
                                      >
                                        <Trash2 size={11} />
                                      </button>
                                    </>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr className="apec-doc-empty-row">
                          <td colSpan={6}>
                            — Sin documentos registrados
                          </td>
                        </tr>
                      )}
                    </>
                  )}
                </React.Fragment>
              );
            })}

            {/* Encabezado residual si hubiese documentos no catalogados */}
            {unassignedDocs.length > 0 && (
              <React.Fragment>
                <tr className="apec-doc-section-row">
                  <td colSpan={6}>
                    <div className="apec-doc-section-title">
                      <Folder size={14} color="#005a36" />
                      <span>Otros Documentos Oficiales</span>
                      <span className="apec-doc-section-count">{unassignedDocs.length}</span>
                    </div>
                  </td>
                </tr>
                {unassignedDocs.map((doc) => (
                  <tr key={doc.id} className="apec-doc-item-row">
                    <td style={{ paddingLeft: "32px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <FileText size={14} color="#005a36" style={{ flexShrink: 0 }} />
                        <button
                          type="button"
                          onClick={() => setPreviewDoc(doc)}
                          style={{
                            background: "none",
                            border: "none",
                            padding: 0,
                            textAlign: "left",
                            color: "#004529",
                            fontWeight: 600,
                            cursor: "pointer",
                            textDecoration: "underline",
                            fontSize: "12px",
                          }}
                        >
                          {doc.name}
                        </button>
                      </div>
                    </td>
                    <td style={{ fontSize: "11.5px" }}>{doc.uploadDate}</td>
                    <td style={{ fontSize: "11.5px", color: "#334155" }}>{doc.author || project.agency || "MINAM"}</td>
                    <td style={{ fontSize: "11.5px", color: "#64748b" }}>{doc.size}</td>
                    <td>
                      <span className="apec-pill-badge apec-badge-public">Público</span>
                    </td>
                    <td style={{ textAlign: "center" }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        style={{ padding: "3px 7px", fontSize: "11px" }}
                        onClick={() => handleDownload(doc)}
                      >
                        <Download size={11} />
                        <span>Descargar</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </React.Fragment>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal de Previsualización y SGD */}
      {previewDoc && (
        <DocumentPreviewModal
          doc={previewDoc}
          project={project}
          isOpen={!!previewDoc}
          onClose={() => setPreviewDoc(null)}
        />
      )}
    </div>
  );
};
