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

// Presentation only: imported text often begins and ends with blank lines.
// Keep the wording and nonempty lines; let the layout own the vertical spacing.
export function followupText(value?: string): string {
  return (value || "").replace(/\r\n?/g,"\n").split("\n").filter(line=>line.trim().length>0).join("\n").trim();
}
