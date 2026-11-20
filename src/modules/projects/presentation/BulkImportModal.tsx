import React, { useState } from "react";
import {
  FileSpreadsheet,
  Download,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  X,
  FileCheck,
} from "lucide-react";
import { useProjects } from "../application/ProjectsContext";
import type { Project } from "../domain/Project";
import { formatGefCycleWithPeriod } from "../domain/GefPhases";

// Datos de demostración reales para la presentación
const SAMPLE_REAL_PROJECTS: Project[] = [
  {
    id: "GEF8_PE_04",
    name: "Restauración de Bosques Tropicales y Corredores Biológicos en el Huallaga",
    acronym: "BOSQUES-HUALLAGA",
    year: 2024,
    type: "Proyecto individual",
    scope: "Nacional",
    status: "Diseño",
    region: "San Martín y Huánuco",
    country: "Perú",
    amount: "USD 6,800,000",
    entity: "MINAM",
    agency: "PNUD",
    gefPhase: "GEF-8",
    focal: "Biodiversidad",
    treaty: "CBD",
    start: "2024-11",
    end: "2029-10",
    approved: true,
    amountUSD: 6800000,
    coords: [-9.5, -75.8],
    finance: {
      donationUSD: 6800000,
      cofinancingUSD: 24000000,
    },
    objective: "Consolidar corredores ecológicos de conectividad biológica y restauración productiva en la cuenca del Huallaga.",
    components: [
      { number: 1, title: "Gobernanza territorial y planificación de corredores", budgetUSD: 1800000 },
      { number: 2, title: "Restauración de paisajes degradados y agroforestería", budgetUSD: 3600000 },
      { number: 3, title: "Monitoreo de carbono, biodiversidad y gestión del conocimiento", budgetUSD: 1400000 },
    ],
    docs: [],
  },
  {
    id: "GEF8_PE_05",
    name: "Economía Circular y Gestión Integral de Residuos de Aparatos Eléctricos y Electrónicos",
    acronym: "RAEE-CIRCULAR",
    year: 2025,
    type: "Proyecto individual",
    scope: "Nacional",
    status: "Diseño",
    region: "Lima y Callao",
    country: "Perú",
    amount: "USD 4,500,000",
    entity: "MINAM",
    agency: "ONUDI",
    gefPhase: "GEF-8",
    focal: "Productos Químicos y Desechos",
    treaty: "ESTOCOLMO",
    start: "2025-01",
    end: "2029-12",
    approved: true,
    amountUSD: 4500000,
    coords: [-12.046, -77.042],
    finance: {
      donationUSD: 4500000,
      cofinancingUSD: 18000000,
    },
    objective: "Implementar modelos de economía circular y valorización de RAEE reduciendo emisiones de contaminantes orgánicos persistentes.",
    components: [
      { number: 1, title: "Fortalecimiento normativo de la responsabilidad extendida del productor", budgetUSD: 1200000 },
      { number: 2, title: "Infraestructura de valorización y plantas piloto de reciclaje", budgetUSD: 2300000 },
      { number: 3, title: "Campañas de sensibilización ciudadana y monitoreo", budgetUSD: 1000000 },
    ],
    docs: [],
  },
  {
    id: "GCF_PE_02",
    name: "Adaptación y Resiliencia Hídrica en Comunidades Altoandinas ante el Cambio Climático",
    acronym: "AGUA-RESILIENTE",
    year: 2024,
    type: "Proyecto individual",
    scope: "Nacional",
    status: "Ejecución",
    region: "Cusco y Apurímac",
    country: "Perú",
    amount: "USD 12,000,000",
    entity: "MINAM",
    agency: "CAF",
    fund: "Otros Fondos",
    focal: "Cambio Climático",
    treaty: "CMNUCC",
    start: "2024-03",
    end: "2029-02",
    approved: true,
    amountUSD: 12000000,
    coords: [-13.531, -71.967],
    finance: {
      donationUSD: 12000000,
      cofinancingUSD: 35000000,
    },
    objective: "Mejorar la seguridad hídrica comunitaria mediante siembra y cosecha de agua, zanjas de infiltración y reservorios rústicos.",
    components: [
      { number: 1, title: "Infraestructura natural y conservación de cabeceras de cuenca", budgetUSD: 6000000 },
      { number: 2, title: "Sistemas de riego tecnificado y gobernanza comunal del agua", budgetUSD: 4500000 },
      { number: 3, title: "Sistemas de alerta temprana ante sequías", budgetUSD: 1500000 },
    ],
    docs: [],
  },
];

export const BulkImportModal: React.FC = () => {
  const { isBulkImportOpen, closeBulkImportModal, importProjects } = useProjects();
  const [parsedProjects, setParsedProjects] = useState<Project[]>([]);
  const [fileName, setFileName] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isBulkImportOpen) return null;

  // Descarga de plantilla CSV estandarizada
  const handleDownloadTemplate = () => {
    const headers = [
      "Código",
      "Nombre del Proyecto",
      "Acrónimo",
      "Año",
      "Tipo",
      "Ámbito",
      "Estado",
      "Región",
      "País",
      "Presupuesto Texto",
      "Entidad Líder",
      "Agencia Cooperante",
      "Ciclo GEF",
      "Área Focal",
      "Tratado",
      "Fecha Inicio",
      "Fecha Fin",
      "Donación USD",
      "Cofinanciamiento USD",
      "Objetivo",
    ];

    const sampleRow = [
      "GEF8_PE_99",
      "Nombre del Proyecto Ambiental Real de Cooperación",
      "SIGLAS",
      "2024",
      "Proyecto individual",
      "Nacional",
      "Diseño",
      "Amazonas",
      "Perú",
      "USD 5,000,000",
      "MINAM",
      "PNUD",
      "GEF-8",
      "Biodiversidad",
      "CBD",
      "2024-06",
      "2028-06",
      "5000000",
      "15000000",
      "Objetivo general del proyecto de cooperación técnica.",
    ];

    const csvContent =
      "\uFEFF" +
      headers.join(";") +
      "\r\n" +
      sampleRow.join(";") +
      "\r\n";

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Plantilla_Carga_Proyectos_MINAM.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // Carga de archivo CSV real
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
        if (lines.length <= 1) {
          alert("El archivo no contiene filas de datos.");
          return;
        }

        const separator = lines[0].includes(";") ? ";" : ",";
        const rows = lines.slice(1);
        const imported: Project[] = [];

        for (const row of rows) {
          const cols = row.split(separator).map((c) => c.replace(/^"|"$/g, "").trim());
          if (cols.length >= 2 && cols[0] && cols[1]) {
            const don = Number(cols[17]) || 0;
            const cofin = Number(cols[18]) || 0;

            imported.push({
              id: cols[0],
              name: cols[1],
              acronym: cols[2] || "",
              year: Number(cols[3]) || new Date().getFullYear(),
              type: (cols[4] as any) || "Proyecto individual",
              scope: (cols[5] as any) || "Nacional",
              status: (cols[6] as any) || "Diseño",
              region: cols[7] || "Multiregional",
              country: cols[8] || "Perú",
              amount: cols[9] || (don > 0 ? `USD ${don.toLocaleString()}` : ""),
              entity: cols[10] || "MINAM",
              agency: cols[11] || "PNUD",
              gefPhase: cols[12] || "GEF-8",
              focal: cols[13] || "Biodiversidad",
              treaty: cols[14] || "",
              start: cols[15] || "",
              end: cols[16] || "",
              amountUSD: don,
              coords: [-9.19, -75.015],
              finance: {
                donationUSD: don,
                cofinancingUSD: cofin,
              },
              objective: cols[19] || "",
              approved: true,
              components: [],
              docs: [],
            });
          }
        }

        setParsedProjects(imported);
      } catch (err) {
        console.error("Error al procesar archivo CSV", err);
        alert("Ocurrió un error al procesar el archivo. Verifique el formato.");
      }
    };

    reader.readAsText(file, "UTF-8");
  };

  // Cargar ejemplo de demostración
  const handleLoadDemo = () => {
    setFileName("Cartera_Oficial_MINAM_2024.csv");
    setParsedProjects(SAMPLE_REAL_PROJECTS);
  };

  // Confirmar importación
  const handleConfirmImport = async () => {
    if (parsedProjects.length === 0) return;
    setIsProcessing(true);
    await importProjects(parsedProjects);
    setIsProcessing(false);
    setParsedProjects([]);
    setFileName("");
  };

  return (
    <div className="modal-overlay" onClick={closeBulkImportModal}>
      <div
        className="modal-content"
        style={{ maxWidth: "860px", width: "95%", maxHeight: "90vh", display: "flex", flexDirection: "column" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera Institucional */}
        <div className="modal-header">
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <FileSpreadsheet size={22} color="var(--primary)" />
            <div>
              <h3 style={{ margin: 0, fontSize: "17px", color: "var(--ink-primary)" }}>
                Carga Masiva de Proyectos Reales
              </h3>
              <span style={{ fontSize: "12px", color: "var(--ink-muted)" }}>
                Oficina General de Cooperación y Asuntos Internacionales — OGCAI
              </span>
            </div>
          </div>
          <button
            type="button"
            className="preview-close-btn"
            onClick={closeBulkImportModal}
            aria-label="Cerrar modal"
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ overflowY: "auto", padding: "4px 0", flex: 1 }}>
          <p style={{ fontSize: "13px", color: "var(--ink-secondary)", marginBottom: "16px", lineHeight: "1.5" }}>
            Este asistente permite incorporar la cartera oficial de proyectos de cooperación internacional al sistema en un solo paso mediante un archivo estandarizado en formato Excel o CSV.
          </p>

          {/* Bloque de 2 Columnas: Descargar Plantilla y Cargar Archivo */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "14px",
              marginBottom: "18px",
            }}
          >
            {/* Tarjeta Paso 1: Plantilla */}
            <div
              style={{
                border: "1px solid var(--border)",
                borderRadius: "var(--radius-md)",
                padding: "16px",
                background: "var(--surface-alt)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
                  <Download size={16} color="var(--primary)" />
                  <strong style={{ fontSize: "13px", color: "var(--ink-primary)" }}>
                    1. Descargar Formato Oficial
                  </strong>
                </div>
                <p style={{ fontSize: "12px", color: "var(--ink-muted)", marginBottom: "12px" }}>
                  Plantilla estandarizada con los encabezados técnicos, financieros y de convenios requeridos por el MINAM.
                </p>
              </div>

              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleDownloadTemplate}
                style={{ width: "100%", justifyContent: "center", fontSize: "12.5px" }}
              >
                <Download size={14} />
                <span>Descargar Plantilla (.CSV)</span>
              </button>
            </div>

            {/* Tarjeta Paso 2: Subir Archivo */}
            <div
              style={{
                border: "1px dashed var(--primary-border)",
                borderRadius: "var(--radius-md)",
                padding: "16px",
                background: "var(--primary-light)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
                  <UploadCloud size={16} color="var(--primary)" />
                  <strong style={{ fontSize: "13px", color: "var(--primary)" }}>
                    2. Cargar Archivo de Cartera
                  </strong>
                </div>
                <p style={{ fontSize: "12px", color: "var(--ink-secondary)", marginBottom: "12px" }}>
                  {fileName ? (
                    <span style={{ fontWeight: 600, color: "var(--primary)" }}>
                      Archivo: {fileName} ({parsedProjects.length} proyectos detectados)
                    </span>
                  ) : (
                    "Seleccione el archivo CSV completado con la cartera de proyectos."
                  )}
                </p>
              </div>

              <div style={{ display: "flex", gap: "8px" }}>
                <label
                  style={{
                    flex: 1,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "6px",
                    background: "var(--primary)",
                    color: "#ffffff",
                    borderRadius: "var(--radius-sm)",
                    padding: "7px 12px",
                    fontSize: "12.5px",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  <UploadCloud size={14} />
                  <span>Seleccionar Archivo</span>
                  <input
                    type="file"
                    accept=".csv, .txt"
                    onChange={handleFileUpload}
                    style={{ display: "none" }}
                  />
                </label>

                {/* Botón de Demostración para Presentación */}
                <button
                  type="button"
                  onClick={handleLoadDemo}
                  className="btn btn-secondary"
                  title="Cargar 3 proyectos de ejemplo de la cartera real para la demostración"
                  style={{ fontSize: "11.5px", padding: "7px 10px" }}
                >
                  <span>Cargar Ejemplo</span>
                </button>
              </div>
            </div>
          </div>

          {/* Previsualización de los Proyectos Detectados */}
          {parsedProjects.length > 0 && (
            <div style={{ marginTop: "16px" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: "8px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <CheckCircle2 size={16} color="var(--primary)" />
                  <strong style={{ fontSize: "13px", color: "var(--ink-primary)" }}>
                    Previsualización: {parsedProjects.length} proyectos listos para importar
                  </strong>
                </div>
                <span style={{ fontSize: "11.5px", color: "var(--ink-muted)" }}>
                  Revise los datos antes de confirmar
                </span>
              </div>

              <div
                className="data-table-wrap"
                style={{ maxHeight: "240px", overflowY: "auto", border: "1px solid var(--border)" }}
              >
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Nombre del Proyecto</th>
                      <th>Código</th>
                      <th>N° GEF (Ciclo)</th>
                      <th>Área Focal</th>
                      <th>Tratado</th>
                      <th>Entidad Líder</th>
                      <th>Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {parsedProjects.map((p) => (
                      <tr key={p.id}>
                        {/* STYLE GUIDELINES: Nombre limpio sin acrónimos entre paréntesis */}
                        <td>
                          <span style={{ fontWeight: 600, color: "var(--ink-primary)" }}>
                            {p.name}
                          </span>
                        </td>
                        {/* STYLE GUIDELINES: Código monoespaciado JetBrains Mono 700 verde */}
                        <td
                          style={{
                            fontFamily: "var(--font-mono)",
                            fontSize: "12px",
                            fontWeight: "700",
                            color: "var(--primary)",
                          }}
                        >
                          {p.id}
                        </td>
                        {/* STYLE GUIDELINES: Texto normal sin chips */}
                        <td>
                          {formatGefCycleWithPeriod(p.gefPhase) || (p.fund === "GEF" ? "GEF-8 (2022–2026)" : "—")}
                        </td>
                        <td>
                          <span style={{ fontSize: "12px", color: "var(--ink-secondary)" }}>
                            {p.focal || "Multitemático"}
                          </span>
                        </td>
                        {/* STYLE GUIDELINES: Texto normal sin chips */}
                        <td>
                          {p.treaty || "—"}
                        </td>
                        <td>
                          <span style={{ fontWeight: "600", fontSize: "12px", color: "var(--ink-primary)" }}>
                            {p.entity || "MINAM"}
                          </span>
                        </td>
                        {/* STYLE GUIDELINES: Texto normal sin chips */}
                        <td>
                          {p.status}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {parsedProjects.length === 0 && (
            <div
              style={{
                border: "1px dashed var(--border)",
                borderRadius: "var(--radius-md)",
                padding: "24px",
                textAlign: "center",
                color: "var(--ink-muted)",
                fontSize: "13px",
              }}
            >
              <FileCheck size={28} color="var(--ink-muted)" style={{ margin: "0 auto 8px auto", display: "block" }} />
              No hay proyectos cargados actualmente. Descargue la plantilla oficial o seleccione un archivo para comenzar la importación.
            </div>
          )}
        </div>

        {/* Acciones del Modal */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: "16px",
            paddingTop: "14px",
            borderTop: "1px solid var(--border)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "11.5px", color: "var(--ink-muted)" }}>
            <AlertCircle size={14} />
            <span>Los proyectos importados se integrarán con visibilidad institucional.</span>
          </div>

          <div style={{ display: "flex", gap: "10px" }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={closeBulkImportModal}
              disabled={isProcessing}
            >
              Cancelar
            </button>

            <button
              type="button"
              className="btn btn-primary"
              onClick={handleConfirmImport}
              disabled={parsedProjects.length === 0 || isProcessing}
            >
              <CheckCircle2 size={15} />
              <span>
                {isProcessing
                  ? "Importando..."
                  : `Confirmar e Importar (${parsedProjects.length})`}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
