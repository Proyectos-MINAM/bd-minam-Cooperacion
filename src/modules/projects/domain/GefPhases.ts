/**
 * Catálogo Oficial de Ciclos de Reposición del Fondo para el Medio Ambiente Mundial (GEF)
 * El GEF opera en periodos cuatrienales preestablecidos a nivel global.
 * El MINAM (Oficina General de Cooperación y Asuntos Internacionales - OGCAI)
 * actúa como Punto Focal Operativo (PFO) del GEF en el Perú.
 */

export interface GefCycleInfo {
  id: string; // e.g. "GEF-8"
  label: string; // e.g. "GEF-8 (2022–2026)"
  period: string; // e.g. "2022 – 2026"
  startYear: number;
  endYear: number;
  officialName: string;
  description: string;
  isCurrent?: boolean;
}

export const GEF_CYCLES: GefCycleInfo[] = [
  {
    id: "Fase Piloto",
    label: "Fase Piloto (1991–1994)",
    period: "1991 – 1994",
    startYear: 1991,
    endYear: 1994,
    officialName: "Fase Piloto del GEF",
    description: "Fase inicial experimental previa a la reestructuración del Fondo.",
  },
  {
    id: "GEF-1",
    label: "GEF-1 (1994–1998)",
    period: "1994 – 1998",
    startYear: 1994,
    endYear: 1998,
    officialName: "Primera Reposición de Recursos GEF",
    description: "Consolidación institucional post-Cumbre de la Tierra de Río 1992.",
  },
  {
    id: "GEF-2",
    label: "GEF-2 (1998–2002)",
    period: "1998 – 2002",
    startYear: 1998,
    endYear: 2002,
    officialName: "Segunda Reposición de Recursos GEF",
    description: "Ampliación de áreas de conservación y mitigación del cambio climático.",
  },
  {
    id: "GEF-3",
    label: "GEF-3 (2002–2006)",
    period: "2002 – 2006",
    startYear: 2002,
    endYear: 2006,
    officialName: "Tercera Reposición de Recursos GEF",
    description: "Inclusión formal de Degradación de Tierras y Contaminantes Orgánicos Persistentes.",
  },
  {
    id: "GEF-4",
    label: "GEF-4 (2006–2010)",
    period: "2006 – 2010",
    startYear: 2006,
    endYear: 2010,
    officialName: "Cuarta Reposición de Recursos GEF",
    description: "Implementación del Marco de Asignación de Recursos (RAF).",
  },
  {
    id: "GEF-5",
    label: "GEF-5 (2010–2014)",
    period: "2010 – 2014",
    startYear: 2010,
    endYear: 2014,
    officialName: "Quinta Reposición de Recursos GEF",
    description: "Adopción del Sistema de Asignación Transparente de Recursos (STAR).",
  },
  {
    id: "GEF-6",
    label: "GEF-6 (2014–2018)",
    period: "2014 – 2018",
    startYear: 2014,
    endYear: 2018,
    officialName: "Sexta Reposición de Recursos GEF",
    description: "Programas integrados piloto y entrada en vigor del Convenio de Minamata.",
  },
  {
    id: "GEF-7",
    label: "GEF-7 (2018–2022)",
    period: "2018 – 2022",
    startYear: 2018,
    endYear: 2022,
    officialName: "Séptima Reposición de Recursos GEF",
    description: "Programas de impacto en sistemas alimentarios, uso del suelo y restauración (FOLUR, Amazonía Sostenible ASL).",
  },
  {
    id: "GEF-8",
    label: "GEF-8 (2022–2026)",
    period: "2022 – 2026",
    startYear: 2022,
    endYear: 2026,
    officialName: "Octava Reposición de Recursos GEF",
    description: "Ciclo cuatrienal vigente. Apoyo al Marco Mundial de Biodiversidad Kunming-Montreal.",
    isCurrent: true,
  },
  {
    id: "GEF-9",
    label: "GEF-9 (2026–2030)",
    period: "2026 – 2030",
    startYear: 2026,
    endYear: 2030,
    officialName: "Novena Reposición de Recursos GEF",
    description: "Próximo ciclo cuatrienal orientado al cumplimiento de las metas globales 2030.",
  },
];

export const getGefCycleInfo = (phaseId?: string): GefCycleInfo | undefined => {
  if (!phaseId) return undefined;
  const normalized = phaseId.trim().toLowerCase();
  return GEF_CYCLES.find(
    (c) =>
      c.id.toLowerCase() === normalized ||
      c.label.toLowerCase().includes(normalized)
  );
};

export const formatGefCycleWithPeriod = (phaseId?: string): string => {
  if (!phaseId) return "—";
  const info = getGefCycleInfo(phaseId);
  return info ? `${info.id} (${info.period})` : phaseId;
};
