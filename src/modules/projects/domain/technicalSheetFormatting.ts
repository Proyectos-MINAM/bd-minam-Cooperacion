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

/** Keep user-edited lists authoritative; use the source array only when empty. */
export function technicalList(text?: string, fallback: string[] = []): string[] {
  if (text?.trim() && !/[;,](?![^()]*\))/.test(text)) return text.replace(/\r\n?/g,"\n").split("\n");
  const entries = text?.split(/[\r\n]+|[;,](?![^()]*\))/).map(item => item.trim()).filter(Boolean) ?? [];
  return entries.length ? entries : fallback.map(item => item.trim()).filter(Boolean);
}

type Location = { region: string; province: string; district: string };

/** One row per region/province pair, preserving recorded order and district names. */
export function technicalLocationRows(locations: Location[]): {region: string; province: string; districts: string[]}[] {
  const rows: {region: string; province: string; districts: string[]}[] = [];
  for (const location of locations) {
    let row = rows.find(item => item.region === location.region && item.province === location.province);
    if (!row) {
      row = {region: location.region, province: location.province, districts: []};
      rows.push(row);
    }
    if (location.district && !row.districts.includes(location.district)) row.districts.push(location.district);
  }
  return rows;
}
