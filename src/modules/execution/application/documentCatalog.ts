import type { ProjectExecutionRecord, ExecutionBaseDocument, ExecutionPlanningInstrument } from "../domain/ExecutionRecord";

export const baseDocumentCatalog = [
  "Documento de Director Ejecutivo FMAM de aprobación de recursos para financiar el diseño del proyecto",
  "Documento de solicitud al Director Ejecutivo FMAM para aprobación del diseño del proyecto",
  "Documento del proyecto aprobado por el Director Ejecutivo FMAM",
  "Documento de Director Ejecutivo FMAM que comunica aprobación del documento de proyecto (incluido anexos)",
  "Documento de proyecto y anexos (PRODOC) entre MINAM (Entidad Nacional Ejecutora) y la Agencia implementadora FMAM",
  "Convenio entre MINAM y Agencia implementadora FMAM",
  "Convenio entre MINAM y Entidad de apoyo a la ejecución",
  "Convenio entre MINAM y Entidad ejecutora",
  "Convenio entre Agencia Implementadora y Entidad ejecutora",
  "Convenio entre Agencia Implementadora y Entidad de apoyo a la ejecución",
] as const;

export const planningDocumentCatalog = [
  "Documento de Proyecto",
  "Documento Plan Operativo Multianual",
  "Plan Operativo Anual (Año 1 – AAAA)",
  "Plan de Adquisiciones y Contrataciones",
  "Documento del Cronograma del proyecto",
  "Documento del Presupuesto y programación de desembolsos",
  "Plan de monitoreo y evaluación",
  "Plan de comunicaciones",
  "Plan de gestión de riesgos",
  "Plan de gestión del conocimiento",
  "Manual de operaciones",
  "Plan de gestion de riesgos",
  "Plan de gestión de conocimiento",
  "Documento Estrategia de salida",
] as const;

export const countWords = (value: string) => value.trim().split(/\s+/u).filter(Boolean).length;
const normalized = (s: string) => s.trim().toLocaleLowerCase("es").replace(/^\d+[.\s-]+/u, "");
const baseAliases: Record<number,string[]> = {
  4: ["Documento de Proyecto (PRODOC) y anexos"],
  5: ["Convenio entre MINAM y Agencia Implementadora"],
  6: ["Convenio entre MINAM y entidad de apoyo a la ejecución"],
  9: ["Convenio entre Agencia Implementadora y entidad de apoyo"],
};
const planningAliases: Record<number,string[]> = {
  1: ["Plan multianual"],
  2: ["POA del año 1"],
  3: ["Plan de Adquisiciones y Contrataciones (PAC) y anexos"],
  4: ["Cronograma del proyecto"],
  5: ["Presupuesto y programación de desembolsos"],
};

/** Upgrade once, preserving unmatched records and their evidence in a historical archive.
 * Index-based document links are moved as a batch, not overwritten in place. */
export function migrateDocumentCatalog(record: ProjectExecutionRecord): ProjectExecutionRecord {
  if (record.documentCatalogVersion === 1) return record;
  const oldLinks = { ...record.documentLinks };
  const oldAttachments = { ...record.documentAttachments };
  const oldBase = record.baseDocuments;
  const oldPlanning = record.planningInstruments;
  const links = record.documentLinks = { ...oldLinks };
  const attachments = record.documentAttachments = { ...oldAttachments };
  const moveEvidence = (oldKey: string, newKey: string) => {
    if (oldLinks[oldKey] !== undefined) links[newKey] = oldLinks[oldKey];
    if (oldAttachments[oldKey]) attachments[newKey] = oldAttachments[oldKey];
  };
  for (const key of new Set([...Object.keys(links), ...Object.keys(attachments)])) {
    const match = key.match(/^(II\. Documentos base|IV\. Planificación)\|(\d+)$/);
    if (!match) continue;
    const previousRows = match[1] === "II. Documentos base" ? oldBase : oldPlanning;
    if (Number(match[2]) >= previousRows.length) {
      moveEvidence(key, match[1] + "|historico-sin-registro|" + match[2]);
    }
    delete links[key];
    delete attachments[key];
  }
  const usedBase = new Set<number>();
  const usedPlanning = new Set<number>();
  record.baseDocuments = baseDocumentCatalog.map((document, index): ExecutionBaseDocument => {
    const names = [document, ...(baseAliases[index] || [])].map(normalized);
    const oldIndex = oldBase.findIndex((row, i) => !usedBase.has(i) && names.includes(normalized(row.document)));
    const catalogId = "base-" + (index + 1);
    if (oldIndex < 0) return { catalogId, document, date: "Pendiente", comments: "" };
    usedBase.add(oldIndex);
    moveEvidence("II. Documentos base|" + oldIndex, "II. Documentos base|" + index);
    const old = oldBase[oldIndex];
    return { ...old, catalogId, document, ...(old.document !== document ? { legacyTitle: old.document } : {}) };
  });
  record.planningInstruments = planningDocumentCatalog.map((instrument, index): ExecutionPlanningInstrument => {
    const names = [instrument, ...(planningAliases[index] || [])].map(normalized);
    const oldIndex = oldPlanning.findIndex((row, i) => !usedPlanning.has(i) && names.includes(normalized(row.instrument)));
    const catalogId = "planning-" + (index + 1);
    if (oldIndex < 0) return { catalogId, instrument, approvalDate: "Pendiente", directorApprovalDate: "Pendiente", committeeApprovalDate: "Pendiente", comments: "" };
    usedPlanning.add(oldIndex);
    moveEvidence("IV. Planificación|" + oldIndex, "IV. Planificación|" + index);
    const old = oldPlanning[oldIndex];
    return {
      ...old, catalogId, instrument,
      ...(old.instrument !== instrument ? { legacyTitle: old.instrument } : {}),
      ...(countWords(old.comments) > 20 ? { legacyComments: old.comments, comments: "" } : {}),
      directorApprovalDate: old.directorApprovalDate || "Pendiente",
      committeeApprovalDate: old.committeeApprovalDate || "Pendiente",
    };
  });
  record.historicalBaseDocuments = oldBase.flatMap((row, index) => {
    if (usedBase.has(index)) return [];
    const evidenceKey = "II. Documentos base|historico|" + index;
    moveEvidence("II. Documentos base|" + index, evidenceKey);
    return [{ ...row, evidenceKey }];
  });
  record.historicalPlanningInstruments = oldPlanning.flatMap((row, index) => {
    if (usedPlanning.has(index)) return [];
    const evidenceKey = "IV. Planificación|historico|" + index;
    moveEvidence("IV. Planificación|" + index, evidenceKey);
    return [{ ...row, evidenceKey }];
  });
  record.documentCatalogVersion = 1;
  return record;
}
