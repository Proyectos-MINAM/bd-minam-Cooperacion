import type { ExecutionGovernance, GovernanceCommittee, GovernanceSession, ProjectExecutionRecord } from "../domain/ExecutionRecord";

const missing = "Pendiente";
const emptyCommittee = (): GovernanceCommittee => ({ members: missing, leader: missing, designationDocuments: [], sessions: [] });
const cleanDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : missing;

/** Idempotent read-time upgrade. Never removes a legacy field or attachment. */
export function migrateGovernance(record: ProjectExecutionRecord): ProjectExecutionRecord {
  const governance: ExecutionGovernance = record.governance;
  if (governance.committees) {
    for (const kind of ["directivo", "tecnico", "consultivo"] as const) governance.committees[kind] ||= emptyCommittee();
    return record;
  }
  const directivo = emptyCommittee();
  directivo.members = governance.steeringCommitteeMembers || missing;
  directivo.leader = governance.committeeChair || missing;
  const designation = governance.documents.find((doc) => /designaci[oó]n/i.test(doc.document));
  if (designation) directivo.designationDocuments.push({ id: "legacy-designacion", title: designation.document });

  // Two legacy representations could describe the same session. Merge by title/number/date,
  // prefer the explicit historical session record, and retain its original document keys.
  const explicit = (governance.sessions || []).map((session): GovernanceSession => ({
    id: session.id, name: "Sesión", date: cleanDate(session.effectiveDate),
    summary: session.comments || missing, legacyAgenda: session.agenda, legacyMinutes: session.minutes,
  }));
  const named = governance.documents.map((doc, index) => ({ doc, index }))
    .filter(({ doc }) => /sesión|sesi[oó]n|acta de instalaci[oó]n/i.test(doc.document) && !/designaci[oó]n/i.test(doc.document));
  const normalized = new Set<string>();
  for (const { doc, index } of named) {
    const isInstall = /instalaci[oó]n/i.test(doc.document);
    const number = doc.document.match(/(?:n[.°ºo]*\s*)(\d+)/i)?.[1];
    const name = isInstall ? "Sesión de instalación" : number ? `Sesión N.° ${number}` : doc.document;
    const date = cleanDate(doc.date);
    const fingerprint = `${name.toLowerCase()}|${date}`;
    if (normalized.has(fingerprint)) continue;
    normalized.add(fingerprint);
    const matched = explicit.find((session) => session.date === date && (isInstall || !number || session.name === "Sesión"));
    if (matched) {
      matched.name = name;
      if (!matched.summary || matched.summary === missing) matched.summary = doc.comments || missing;
    } else {
      directivo.sessions.push({ id: `legacy-document-${index}`, name, date, summary: doc.comments || missing });
    }
  }
  for (const session of explicit) if (!directivo.sessions.some((item) => item.date === session.date && item.name === session.name)) directivo.sessions.push(session);
  governance.committees = { directivo, tecnico: emptyCommittee(), consultivo: emptyCommittee() };
  return record;
}
