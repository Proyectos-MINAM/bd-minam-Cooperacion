/** Formatting specific to the technical sheet; preserve original result text. */
export function componentResultParts(description = ""): { text: string; emphasis: boolean }[] {
  return description.split(/(\bResultado[ \t]*\d+(?:\.\d+)+(?:[ \t]*:)?)/gi)
    .map((text, index) => ({ text, emphasis: index % 2 === 1 }));
}

/** Ignore the former aggregate indicator in older stored snapshots. */
export function technicalIndicators<T extends { label: string }>(indicators: T[]): T[] {
  return indicators.filter(({ label }) => label.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase() !== "area total bajo manejo mejorado (hectareas)");
}

export function technicalIndicatorNote(note?: string): string {
  return /^nota (?:del|de) cuadro recibido\s*:/i.test(note?.trim() ?? "") ? "" : note ?? "";
}

export function technicalFinanceNote(note?: string): string {
  return /^total declarado\s*:/i.test(note?.trim() ?? "") ? "" : note ?? "";
}
