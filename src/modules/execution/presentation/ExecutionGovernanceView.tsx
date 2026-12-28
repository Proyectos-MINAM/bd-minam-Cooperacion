import {hasRecorded,visibleValue} from "../../../core/filledFields";
import {FormattedText} from "./FormattedText";
import type { ExecutionGovernance, GovernanceCommitteeKind } from "../domain/ExecutionRecord";
import { evidenceKinds, governanceSessionKey, governanceDesignationKey } from "../application/governanceDocuments";
import { visibleSectionLabel } from "../application/visibleSections";
import { followupText } from "../application/followupElements";

const kinds: { key: GovernanceCommitteeKind; name: string; leader: string }[] = [
  { key: "directivo", name: "Comité Directivo", leader: "Presidente del Comité Directivo" },
  { key: "tecnico", name: "Comité Técnico Consultivo", leader: "Coordinador del Comité Técnico" },
  { key: "consultivo", name: "Comité Consultivo", leader: "Coordinador del Comité Consultivo" },
];
interface Props {
  governance: ExecutionGovernance;
  edit: React.ReactNode;
  editCommittee: (kind:GovernanceCommitteeKind,label:string)=>React.ReactNode;
  document: (label: string, key: string) => React.ReactNode;
  hasDocument: (key:string,label:string)=>boolean;
}
const display = (value?: string) => visibleValue(value) || "";
const membersList = (value?: string) => {
  const content = display(value);
  if (!content) return null;
  // Explicitly authored multiline lists must keep their own indentation and numbering.
  if (/[\r\n]/u.test(content) || !/[,;]/.test(content)) return <FormattedText value={content}/>;
  const parts = content.split(/[\r\n;]/u.test(content) ? /\r?\n|;/u : /,(?![^()]*\))/u).map(part=>part.trim().replace(/^\d+[.)]\s*/u,"")).filter(Boolean);
  return <ol className="execution-committee-members">{parts.map((part,i)=><li key={i}>{part}</li>)}</ol>;
};
export function ExecutionGovernanceView({ governance, edit, editCommittee, document, hasDocument }: Props) {
  return <section className="execution-governance">
    <div className="execution-horizontal-heading"><h3>{visibleSectionLabel("III")}</h3>{edit}</div>
    {kinds.map(({ key, name, leader }) => {
      const committee = governance.committees?.[key];
      return <div className="execution-committee" key={key}>
        <div className="execution-subheading"><h4>{name}</h4>{editCommittee(key,name)}</div>
        <table className="apec-cell-table execution-committee-general">
          <thead><tr><th>N.°</th><th>Datos generales</th><th>Información</th></tr></thead>
          <tbody>
            <tr hidden={!hasRecorded(committee?.members)}><td>1</td><td>Miembros del {name}</td><td>{membersList(committee?.members)}</td></tr>
            <tr hidden={!committee?.designationDocuments.some(d=>hasRecorded(d.title)||hasDocument(governanceDesignationKey(key,d.id),d.title))}><td>2</td><td>Documentos de designación</td><td>{committee?.designationDocuments.length
              ? committee.designationDocuments.map(d => <div key={d.id}>{document(d.title, governanceDesignationKey(key,d.id))}</div>)
              : "Pendiente"}</td></tr>
            <tr hidden={!hasRecorded(committee?.leader)}><td>3</td><td>{leader}</td><td>{display(committee?.leader)}</td></tr>
            {key === "directivo" && <tr hidden={!hasRecorded(governance.pfoParticipation)}><td>4</td><td>Participación del Punto Focal Operativo</td><td>{display(governance.pfoParticipation)}</td></tr>}
          </tbody>
        </table>
        <h5 hidden={!committee?.sessions.length}>Sesiones</h5>
        <div className="execution-table-scroll"><table className="apec-cell-table execution-committee-sessions">
          <thead><tr><th>N.°</th><th>Sesión</th><th>Fecha</th><th>Documentos</th><th>Sumilla</th></tr></thead>
          <tbody>{committee?.sessions.length ? committee.sessions.map((session, i) =>
            <tr key={session.id}>
              <td>{i + 1}</td><td>{display(session.name)}</td><td className="execution-early-date">{display(session.date)}</td>
              <td>{evidenceKinds.filter(({key:evidence,label})=>hasDocument(governanceSessionKey(key,session.id,evidence),label)).map(({key:evidence,label}) =>
                <div key={evidence} className="execution-evidence-line">{document(label, governanceSessionKey(key,session.id,evidence))}</div>)}
                {session.legacyAgenda && <div>{document(session.legacyAgenda,`III. Gobernanza|sesion|${session.id}|agenda`)}</div>}
                {session.legacyMinutes && <div>{document(session.legacyMinutes,`III. Gobernanza|sesion|${session.id}|acta`)}</div>}
                {session.id.startsWith("legacy-document-") && <div>{document("Documento histórico",`III. Gobernanza|${session.id.split("-").at(-1)}`)}</div>}
              </td><td>{<FormattedText value={followupText(display(session.summary))}/> }</td>
            </tr>) : null}</tbody>
        </table></div>
      </div>;
    })}
  </section>;
}
