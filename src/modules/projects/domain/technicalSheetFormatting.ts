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

const TREATY_FULL_NAMES: Record<string, string> = {
  CMNUCC: "Convención Marco de las Naciones Unidas sobre el Cambio Climático",
  CBD: "Convenio sobre la Diversidad Biológica",
  CDB: "Convenio sobre la Diversidad Biológica",
  CNULD: "Convención de las Naciones Unidas de Lucha contra la Desertificación",
  MINAMATA: "Convenio de Minamata sobre el Mercurio",
  ESTOCOLMO: "Convenio de Estocolmo sobre Contaminantes Orgánicos Persistentes",
  BBNJ: "Acuerdo sobre la Biodiversidad Marina más allá de las Jurisdicciones Nacionales",
  RAMSAR: "Convención Relativa a los Humedales de Importancia Internacional",
  CITES: "Convención sobre el Comercio Internacional de Especies Amenazadas de Fauna y Flora Silvestres",
};

export function formatTreatyWithFullName(treaty: string): string {
  const clean = treaty.trim();
  if (!clean || /\s[-–—]\s/.test(clean)) return clean;
  const key = clean.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
  return TREATY_FULL_NAMES[key] ? `${clean.toUpperCase()} - ${TREATY_FULL_NAMES[key]}` : clean;
}

const ENTITY_ACRONYMS: [RegExp, string][] = [
  [/\bMINAM\b|ministerio del ambiente/i, "MINAM"],
  [/\bSERNANP\b|areas naturales protegidas/i, "SERNANP"],
  [/\bOEFA\b|evaluacion y fiscalizacion ambiental/i, "OEFA"],
  [/\bSENAMHI\b|meteorologia e hidrologia/i, "SENAMHI"],
  [/\bSENACE\b|certificacion ambiental/i, "SENACE"],
  [/\bIIAP\b|investigaciones de la amazonia/i, "IIAP"],
  [/\bIGP\b|instituto geofisico/i, "IGP"],
  [/\bINAIGEM\b|glaciares y ecosistemas de montana/i, "INAIGEM"],
];

export function formatEntityAcronym(entity?: string): string {
  const raw = (entity ?? "").trim();
  if (!raw || /^(?:pendiente|sin registrar|sin dato[s]?|—|–)$/iu.test(raw)) return "";
  const norm = raw.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  for (const [pattern, acronym] of ENTITY_ACRONYMS) {
    if (pattern.test(norm)) return acronym;
  }
  const paren = raw.match(/\(([A-ZÁÉÍÓÚÑ0-9-]{2,14})\)/);
  if (paren) return paren[1];
  return raw;
}

export function formatProjectStage(status?: string): "Ejecución" | "Diseño" | "Cierre" {
  const raw = (status ?? "").trim();
  if (raw === "Diseño" || raw === "Cierre") return raw;
  return "Ejecución";
}

export function formatProjectType(type?: string, projectId?: string): string {
  const raw = (type ?? "").trim();
  if (!raw || /^(?:pendiente|sin registrar|otro|—)$/iu.test(raw)) {
    return projectId === "10248" ? "Programa de Impacto" : "";
  }
  const lower = raw.toLowerCase();
  if (lower === "proyecto individual") return "Proyecto Individual";
  if (lower === "actividad habilitante") return "Actividad Habilitante";
  if (lower === "programa integrado") return "Programa Integrado";
  if (lower === "programa de impacto") return "Programa de Impacto";
  return raw;
}
