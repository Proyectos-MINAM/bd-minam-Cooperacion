import type { Project } from "../domain/Project";

export function exportProjectsToCSV(dataset: Project[], filenamePrefix = "MINAM_Proyectos_Cooperacion"): void {
  const headers = [
    "Código",
    "Nombre del Proyecto",
    "Acrónimo",
    "Año",
    "Tipo de Proyecto",
    "Ámbito",
    "Estado",
    "Región / Departamento",
    "País",
    "Presupuesto / Monto",
    "Entidad Líder",
    "Agencia Cooperante",
    "N° GEF",
    "Área Focal GEF",
    "Tratado Internacional",
    "Fecha de Inicio",
    "Fecha de Término",
    "Visibilidad Pública",
  ];

  const escapeCSV = (v: unknown) => {
    if (v === null || v === undefined) return '""';
    const s = String(v).replace(/"/g, '""');
    return `"${s}"`;
  };

  const rows = dataset.map((p) => [
    escapeCSV(p.id),
    escapeCSV(p.name),
    escapeCSV(p.acronym || ""),
    escapeCSV(p.year),
    escapeCSV(p.type),
    escapeCSV(p.scope),
    escapeCSV(p.status),
    escapeCSV(p.region || "Multiregional"),
    escapeCSV(p.country || "Perú"),
    escapeCSV(p.amount || ""),
    escapeCSV(p.entity || "MINAM"),
    escapeCSV(p.agency || ""),
    escapeCSV(p.gefPhase || ""),
    escapeCSV(p.focal || ""),
    escapeCSV(p.treaty || ""),
    escapeCSV(p.start || ""),
    escapeCSV(p.end || ""),
    escapeCSV(p.approved ? "Público" : "Restringido (Interno)"),
  ].join(";"));

  const csvContent = "\uFEFF" + headers.join(";") + "\r\n" + rows.join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const now = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `${filenamePrefix}_${now}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
