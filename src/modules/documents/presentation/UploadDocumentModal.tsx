import React, { useState, useEffect } from "react";
import { UploadCloud, X, FileCheck } from "lucide-react";
import { useProjects } from "../../projects/application/ProjectsContext";
import {uploadDocument,documentEvents} from "../infrastructure/DocumentStorage";
import {useAuth} from "../../auth/application/AuthContext";

export const UploadDocumentModal: React.FC = () => {
  const { isUploadModalOpen, closeUploadModal, projects, selectedProject, showToast, uploadTargetProjectId } = useProjects();
  const [selectedProjectId, setSelectedProjectId] = useState<string>(selectedProject?.id || (projects[0]?.id || ""));
  const [docName, setDocName] = useState("");
  const [docType, setDocType] = useState("Convenio");
  const [file,setFile]=useState<File|null>(null);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const {currentUser}=useAuth();
  useEffect(()=>{if(isUploadModalOpen){setSelectedProjectId(uploadTargetProjectId||selectedProject?.id||projects[0]?.id||"");setFile(null);setDocName("");setError("");}},[isUploadModalOpen,uploadTargetProjectId]);
  const [fileSize, setFileSize] = useState("2.5 MB");
  const [isDragOver, setIsDragOver] = useState(false);

  if (!isUploadModalOpen || !currentUser || currentUser.role==="viewer") return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFile(file);setDocName(file.name);
      setFileSize((file.size / (1024 * 1024)).toFixed(1) + " MB");
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      setFile(file);setDocName(file.name);
      setFileSize((file.size / (1024 * 1024)).toFixed(1) + " MB");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !selectedProjectId || busy) return;
    setBusy(true);setError("");
    try {await uploadDocument(selectedProjectId,docType,file);documentEvents.dispatchEvent(new Event("changed"));showToast("Documento registrado correctamente.");closeUploadModal();}
    catch(e){setError(e instanceof Error?e.message:"No se pudo subir el documento.");}finally{setBusy(false);}
  };

  return (
    <div className="modal-overlay" onClick={()=>{if(!busy)closeUploadModal();}}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <UploadCloud size={20} color="#005a36" />
            <h3>Carga de Documentos y Expedientes Oficiales</h3>
          </div>
          <button
            type="button"
            className="preview-close-btn"
            onClick={()=>{if(!busy)closeUploadModal();}}
            aria-label="Cerrar modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="uploadProjectId">Asociar al Proyecto</label>
            <select
              id="uploadProjectId"
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              required
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  [{p.id}] {p.name}
                </option>
              ))}
            </select>
          </div>

          <div
            className={`file-dropzone ${isDragOver ? "dragover" : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleDrop}
            onClick={() => document.getElementById("fileInputUpload")?.click()}
            style={{ marginBottom: "16px" }}
          >
            <input
              id="fileInputUpload"
              type="file"
              accept=".pdf,.docx,.xlsx"
              style={{ display: "none" }}
              onChange={handleFileChange}
            />
            {docName ? (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px" }}>
                <FileCheck size={28} color="#005a36" />
                <strong style={{ color: "#0f172a", fontSize: "14px" }}>{docName}</strong>
                <span style={{ fontSize: "12px", color: "#64748b" }}>Tamaño: {fileSize} · Haga clic para cambiar</span>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px" }}>
                <UploadCloud size={30} color="#64748b" />
                <strong style={{ color: "#0f172a", fontSize: "13.5px" }}>
                  Arrastre su archivo aquí o haga clic para examinar
                </strong>
                <span style={{ fontSize: "11.5px", color: "#64748b" }}>
                  Formatos permitidos: PDF, DOCX, XLSX (Hasta 50 MB)
                </span>
              </div>
            )}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="uploadDocType">Tipo de Documento</label>
              <select
                id="uploadDocType"
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
              >
                <optgroup label="Formulación y Aprobación GEF">
                  <option value="Nota Conceptual / PIF">Nota Conceptual o PIF (Documento presentado al GEF)</option>
                  <option value="PRODOC y Anexos Oficiales">PRODOC y Anexos Oficiales (Presentado por Agencia)</option>
                  <option value="Carta de Intención">Carta de Intención (MINAM)</option>
                  <option value="Carta de Cofinanciamiento País">Carta de Cofinanciamiento País</option>
                  <option value="Carta de Desembolso PPG">Carta de Desembolso del Project Preparation Grant (PPG)</option>
                  <option value="Carta de Endoso del GEF">Carta de Endoso del GEF (CEO Endorsement)</option>
                </optgroup>
                <optgroup label="Planes e Instrumentos Operativos">
                  <option value="Plan Operativo (Multianual/Anual)">Plan Operativo (Desglose de componentes, metas y resultados)</option>
                  <option value="Plan de Adquisición y Contrataciones (PAC)">Plan de Adquisición y Contrataciones (PAC)</option>
                  <option value="Manual Operativo del Proyecto (MOP)">Manual Operativo del Proyecto (MOP)</option>
                  <option value="Plan de Género y Salvaguardas">Plan de Acción de Género / Salvaguardas Ambientales y Sociales</option>
                </optgroup>
                <optgroup label="Convenios y Gobernanza">
                  <option value="Convenio Interinstitucional">Convenio MINAM - Agencia / MINAM - Ejecutora / Beneficiarios</option>
                  <option value="Acta de Comité Directivo">Acta de Sesión de Comité Directivo (Ordinaria / Extraordinaria)</option>
                  <option value="Revisión Sustantiva">Documento de Revisión Sustantiva</option>
                </optgroup>
                <optgroup label="Reportes Financieros">
                  <option value="Reporte Financiero Trimestral">Reporte Financiero Trimestral (Desembolsos y saldos)</option>
                  <option value="Reporte Combinado de Gastos (CDR)">Reporte Combinado de Gastos (CDR)</option>
                </optgroup>
                <optgroup label="Contrataciones y Adquisiciones">
                  <option value="Contratación de Servicios">Contratación de Servicios (TDR, contratos staff, conformidades, pagos)</option>
                  <option value="Adquisición de Bienes">Adquisición de Bienes (TDR, órdenes de compra, licitaciones, actas)</option>
                </optgroup>
                <optgroup label="Supervisión, Monitoreo y Auditorías">
                  <option value="Informe de Gestión">Informe de Gestión (Periodicidad trimestral)</option>
                  <option value="Informe de Medio Término (MTR)">Informe de Evaluación de Medio Término (MTR)</option>
                  <option value="Informe de Implementación (PIR)">Informe de Implementación del Proyecto (PIR corte junio-junio)</option>
                  <option value="Auditoría Financiera">Auditorías y Revisiones Independientes</option>
                  <option value="Informe de Evaluación Final">Informe de Evaluación Final (TE)</option>
                </optgroup>
                <optgroup label="Evidencias y Cierre">
                  <option value="Taller de Inicio / Término">Actas y Memorias de Taller de Inicio / Término</option>
                  <option value="Misión de Campo">Evidencias y Reportes de Misiones de Campo</option>
                  <option value="Documento de Cierre del Proyecto">Informe de Cierre, Entregas de Cargo y Actas de Transferencia</option>
                </optgroup>
              </select>
            </div>

          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "20px" }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={()=>{if(!busy)closeUploadModal();}}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={!file||busy}
            >
              {busy?"Subiendo…":"Guardar documento"}
            </button>
          </div>
          {error&&<p role="alert">{error}</p>}
        </form>
      </div>
    </div>
  );
};
