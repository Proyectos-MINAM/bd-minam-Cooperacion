import type { ReactNode } from "react";
import {hasRecorded,visibleValue} from "../../../core/filledFields";
import type { ProjectExecutionRecord } from "../domain/ExecutionRecord";
import { visibleSectionLabel } from "../application/visibleSections";
import { followupText } from "../application/followupElements";
import { FormattedText } from "./FormattedText";
import { ExecutionGovernanceView } from "./ExecutionGovernanceView";

interface Props {
  record: ProjectExecutionRecord;
  sectionEdit: (id: "III" | "II" | "IV" | "VIII", focus?: string, label?: string) => ReactNode;
  documentLink: (label: string, key: string, explicitUrl?: string, aliases?: string[]) => ReactNode;
  projectDocument: (labels: string[]) => object | string | undefined;
}

export function ExecutionPreparationRows({record, sectionEdit, documentLink, projectDocument}: Props) {
  const hasDocument=(key:string,labels:string[]=[])=>!!(record.documentLinks?.[key]||record.documentAttachments?.[key]||projectDocument(labels));
  return <>
          {/* III. GOBERNANZA Y ORGANIZACIÓN */}
          <tr><td colSpan={2} className="apec-form-val execution-full-section execution-early-section">
            <ExecutionGovernanceView governance={record.governance} edit={sectionEdit("III")} editCommittee={(kind,label)=>sectionEdit("III",kind,label)} document={documentLink} hasDocument={(key,label)=>hasDocument(key,[label])}/>
          </td></tr>
          {/* II. DOCUMENTOS BASE */}
          <tr>
            <td colSpan={2} className="apec-form-val execution-full-section execution-early-section">
              <div className="execution-horizontal-heading"><h3>{visibleSectionLabel("II")}</h3>{sectionEdit("II")}</div>
              <table className="apec-cell-table execution-base-documents">
                <thead>
                  <tr>
                    <th>Documento</th>
                    <th>Fecha</th>
                    <th>Comentarios</th>
                  </tr>
                </thead>
                <tbody>
                  {record.baseDocuments.map((doc, idx) => (
                    <tr key={idx} hidden={![doc.date,doc.comments,doc.documentUrl,doc.attachment].some(hasRecorded)&&!hasDocument(`II. Documentos base|${idx}`,[doc.document,doc.legacyTitle||""])}>
                      <td><strong>{idx + 1}. </strong>{documentLink(doc.document, `II. Documentos base|${idx}`, doc.documentUrl, [doc.legacyTitle || ""])}<div>{sectionEdit("II","row:"+idx,doc.document)}</div></td>
                      <td className="execution-early-date">
                        {visibleValue(doc.date)}
                      </td>
                      <td>{<FormattedText value={followupText(doc.comments)}/>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </td>
          </tr>
          {/* IV. DOCUMENTOS DE PLANIFICACIÓN Y GESTIÓN */}
          <tr>
            <td colSpan={2} className="apec-form-val execution-full-section execution-early-section">
              <div className="execution-horizontal-heading"><h3>{visibleSectionLabel("IV")}</h3>{sectionEdit("IV")}</div>
              <table className="apec-cell-table execution-planning-documents">
                <colgroup><col style={{width:"37%"}}/><col style={{width:"18%"}}/><col style={{width:"18%"}}/><col/></colgroup>
                <thead>
                  <tr>
                    <th rowSpan={2}>Instrumento</th>
                    <th colSpan={2} className="execution-approval-heading">Fecha de aprobación</th>
                    <th rowSpan={2}>Sumilla</th>
                  </tr>
                  <tr>
                    <th>Por Director Nacional del Proyecto</th>
                    <th>Por Comité Directivo</th>
                  </tr>
                </thead>
                <tbody>
                  {record.planningInstruments.map((inst, idx) => (
                    <tr key={idx} hidden={![inst.directorApprovalDate,inst.committeeApprovalDate,inst.comments,inst.approvalDate].some(hasRecorded)&&!hasDocument(`IV. Planificación|${idx}`,[inst.instrument,inst.legacyTitle||""])}>
                      <td><strong>{idx + 1}. </strong>{inst.instrument}<div>{sectionEdit("IV","row:"+idx,inst.instrument)}</div></td>
                      <td className="execution-early-date">{visibleValue(inst.directorApprovalDate)}</td>
                      <td className="execution-early-date">{visibleValue(inst.committeeApprovalDate)}</td>
                      <td>{idx===11&&<strong>Alertas: </strong>}{<FormattedText value={followupText(visibleValue(inst.comments))}/>}{(record.documentLinks?.[`IV. Planificación|${idx}`] || record.documentAttachments?.[`IV. Planificación|${idx}`] || projectDocument([inst.instrument,inst.legacyTitle || ""])) && <div>{documentLink("Documento de respaldo", `IV. Planificación|${idx}`, undefined, [inst.instrument,inst.legacyTitle || ""])}</div>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </td>
          </tr>
          {/* V. TALLER DE INCEPCIÓN */}
          <tr><td colSpan={2} className="apec-form-val execution-full-section execution-early-section">
            <div className="execution-horizontal-heading"><h3>{visibleSectionLabel("VIII")}</h3>{sectionEdit("VIII")}</div>
            <table className="apec-cell-table execution-project-milestones"><thead><tr>
              <th>Hito / actividad</th><th>Fecha</th><th>Sumilla</th>
            </tr></thead><tbody>{record.inceptionWorkshop.map((row,i)=><tr key={i} hidden={![row.date,row.comment].some(hasRecorded)&&!hasDocument(row.evidenceKey||"VIII. Taller de inicio|"+i,[row.aspect])}>
              <td><strong>{i+1}. </strong>{documentLink(row.aspect,row.evidenceKey||"VIII. Taller de inicio|"+i)}<div>{sectionEdit("VIII","row:"+i,row.aspect)}</div></td><td className="execution-early-date">{visibleValue(row.date)}</td><td>{<FormattedText value={followupText(row.comment)}/>}</td>
            </tr>)}</tbody></table>
          </td></tr>
  </>;
}

