import type { ExecutionCoreIndicator } from "../domain/ExecutionRecord";

export type FollowupKind = "indicator" | "component";

const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase().replace(/\s+/g, " ");

// Legacy rows share one collection. Keep their original IDs, data and evidence keys.
export function followupKind(row: Pick<ExecutionCoreIndicator, "kind" | "componentOrIndicator">, componentTitles: readonly string[] = []): FollowupKind {
  if (row.kind === "indicator" || row.kind === "component") return row.kind;
  const title = normalize(row.componentOrIndicator || "");
  if (/^componente(?:\s|\d|:|$)/.test(title) || (title && componentTitles.some(t => normalize(t) === title))) return "component";
  return "indicator";
}

export function followupRows(rows: readonly ExecutionCoreIndicator[], kind: FollowupKind, componentTitles: readonly string[] = []) {
  return rows.map((item, index) => ({item, index})).filter(({item}) => followupKind(item, componentTitles) === kind);
}

// Normalize line endings only; the author controls spacing and indentation.
export function followupText(value?: string): string {
  return (value || "").replace(/\r\n?/g,"\n");
}
