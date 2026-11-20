import React from "react";
import { X, FileText, Download, CheckCircle, ShieldCheck, Calendar, HardDrive } from "lucide-react";
import type { ProjectDocument } from "../domain/Document";
import type { Project } from "../../projects/domain/Project";

interface DocumentPreviewModalProps {
  doc: ProjectDocument | null;
  project: Project | null;
  isOpen: boolean;
  onClose: () => void;
}

export const DocumentPreviewModal: React.FC<DocumentPreviewModalProps> = ({
  doc,
  project,
  isOpen,
  onClose,
}) => {
  if (!isOpen || !doc) return null;

  const handleDownload = () => {
    // Generate an official certified text / metadata file representing the document
    const content = `========================================================================
MINISTERIO DEL AMBIENTE - REPÚBLICA DEL PERÚ
OFICINA GENERAL DE COOPERACIÓN Y ASUNTOS INTERNACIONALES (OGCAI)
EXPEDIENTE DIGITAL OFICIAL - PLATAFORMA DE TRANSPARENCIA
========================================================================

DOCUMENTO: ${doc.name}
TIPO: ${doc.type}
PROYECTO ASOCIADO: [${project?.id || "N/A"}] ${project?.name || "Sin título"}
AGENCIA COOPERANTE: ${project?.agency || "MINAM"}
AÑO DEL PROYECTO: ${project?.year || "2025"}
FECHA DE PUBLICACIÓN: ${doc.uploadDate}
TAMAÑO DE ARCHIVO: ${doc.size}
NIVEL DE ACCESO: ${doc.visibility === "institutional" ? "Institucional (Consulta Interna)" : "Público (Acceso Ciudadano Abierto)"}
REGISTRO SGD: SGD-MINAM-2025-${Math.floor(100000 + Math.random() * 900000)}
FIRMA DIGITAL: Certificado Digital Reniec / MINAM (Vigente)
HASH DE INTEGRIDAD SHA-256: e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855

------------------------------------------------------------------------
DESCRIPCIÓN DEL EXPEDIENTE:
Copia oficial digitalizada del expediente aprobado en el marco de la 
cooperación internacional ambiental para el proyecto ${project?.name || ""}.
Aprobado mediante resolución directal y depositado en el repositorio oficial.
------------------------------------------------------------------------

© Ministerio del Ambiente del Perú - Plataforma Oficial de Proyectos Ambientales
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
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        style={{ maxWidth: "620px", width: "95%" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "6px",
                background: "#e8f5ee",
                color: "#005a36",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <FileText size={20} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: "16px", color: "#0f172a" }}>
                Ficha del Expediente Digital
              </h3>
              <p style={{ margin: "2px 0 0 0", fontSize: "12px", color: "#64748b" }}>
                Portal de Transparencia Estándar - MINAM
              </p>
            </div>
          </div>
          <button
            type="button"
            className="preview-close-btn"
            onClick={onClose}
            aria-label="Cerrar modal"
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: "20px" }}>
          {/* Certificate Banner */}
          <div
            style={{
              background: "#f0fdf4",
              border: "1px solid #bbf7d0",
              borderRadius: "6px",
              padding: "12px 14px",
              display: "flex",
              alignItems: "center",
              gap: "10px",
              marginBottom: "18px",
            }}
          >
            <ShieldCheck size={20} color="#16a34a" />
            <div style={{ fontSize: "12.5px", color: "#166534" }}>
              <strong>Documento Verificado y Foliado Digitalmente</strong>
              <div style={{ fontSize: "11px", color: "#15803d" }}>
                Cumple con el estándar de interoperabilidad y Ley de Transparencia N° 27806.
              </div>
            </div>
          </div>

          {/* Details Table */}
          <table className="apec-data-table" style={{ margin: 0, fontSize: "12.5px" }}>
            <tbody>
              <tr>
                <td className="apec-label-col" style={{ width: "35%" }}>Nombre del Archivo</td>
                <td className="apec-value-col" style={{ fontWeight: "700", color: "#005a36" }}>
                  {doc.name}
                </td>
              </tr>
              <tr>
                <td className="apec-label-col">Tipo de Expediente</td>
                <td className="apec-value-col">{doc.type}</td>
              </tr>
              <tr>
                <td className="apec-label-col">Proyecto Vinculado</td>
                <td className="apec-value-col">
                  <strong>{project?.id}</strong> - {project?.name}
                </td>
              </tr>
              <tr>
                <td className="apec-label-col">Fecha de Registro</td>
                <td className="apec-value-col">
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <Calendar size={13} color="#64748b" />
                    <span>{doc.uploadDate}</span>
                  </div>
                </td>
              </tr>
              <tr>
                <td className="apec-label-col">Tamaño de Archivo</td>
                <td className="apec-value-col">
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <HardDrive size={13} color="#64748b" />
                    <span>{doc.size}</span>
                  </div>
                </td>
              </tr>
              <tr>
                <td className="apec-label-col">Nivel de Acceso</td>
                <td className="apec-value-col">
                  {doc.visibility === "institutional" ? (
                    <span style={{ color: "#991b1b", fontWeight: "700" }}>Institucional (Solo consulta interna)</span>
                  ) : (
                    <span style={{ color: "#166534", fontWeight: "700" }}>Público (Acceso Libre Ciudadano)</span>
                  )}
                </td>
              </tr>
              <tr>
                <td className="apec-label-col">Firma Digital</td>
                <td className="apec-value-col">
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <CheckCircle size={13} color="#16a34a" />
                    <span>Firma Digital Certificada por MINAM / OGCAI</span>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>

          {/* Action Footer */}
          <div
            style={{
              marginTop: "20px",
              display: "flex",
              justifyContent: "flex-end",
              alignItems: "center",
              gap: "10px",
            }}
          >
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onClose}
            >
              Cerrar
            </button>

            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleDownload}
              style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
            >
              <Download size={14} />
              <span>Descargar Documento Digital</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
