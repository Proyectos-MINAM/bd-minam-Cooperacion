import type { GovernanceCommitteeKind, GovernanceEvidenceKind } from "../domain/ExecutionRecord";

export const evidenceKinds: { key: GovernanceEvidenceKind; label: string }[] = [
  { key: "convocatoria", label: "Convocatoria" },
  { key: "agenda", label: "Agenda" },
  { key: "acta", label: "Acta" },
  { key: "materiales", label: "Materiales de trabajo" },
  { key: "registro", label: "Registro fotográfico y/o audiovisual" },
];
export const governanceSessionKey = (committee: GovernanceCommitteeKind, sessionId: string, evidence: GovernanceEvidenceKind) =>
  `III. Gobernanza|${committee}|sesion|${sessionId}|${evidence}`;
export const governanceDesignationKey = (committee: GovernanceCommitteeKind, id: string) =>
  id === "legacy-designacion" ? "III. Gobernanza|designacion" : `III. Gobernanza|${committee}|designacion|${id}`;
