import {hasRecorded,hasValue,visibleValue} from "../../../core/filledFields";
import type {ReactNode} from "react";
import type {ProjectExecutionRecord} from "../domain/ExecutionRecord";
import {trackingValue} from "../application/ogcaiSheet";
import {monitoringGroup,historicalReportReferences} from "../application/monitoringPresentation";
import {pirDocumentKey} from "../application/executionDocumentKeys";
import {visibleSectionLabel} from "../application/visibleSections";
import {followupText} from "../application/followupElements";
import {FormattedText} from "./FormattedText";
import {FinancialExecutionTables} from "./FinancialExecutionTables";
import {IndicatorExecutionTable} from "./IndicatorExecutionTable";
import {defaultIndicatorExecution,indicatorTitle} from "../application/indicatorExecution";

interface Props {
  record:ProjectExecutionRecord;
  edit:(focus?:string,label?:string)=>ReactNode;
  document:(label:string,key:string)=>ReactNode;
  hasDocument:(key:string,label:string)=>boolean;
}

export function ExecutionMonitoringView({record,edit,document,hasDocument}:Props){
  const pir=record.monitoring.pir;
  const catalog=(kind:"general"|"evaluations")=><table className="apec-cell-table monitoring-simple-table execution-tracking-catalog"><thead><tr><th>Información</th><th>Dato / evidencia</th></tr></thead><tbody>
    {monitoringGroup(kind).map(row=><tr key={row.id} hidden={!hasRecorded(pir[row.field])&&!("key" in row&&hasDocument(row.key,row.label))}><td>{row.id}. {row.label}</td><td>{"key" in row?document(visibleValue(trackingValue(pir,row.field))||row.label,row.key):visibleValue(trackingValue(pir,row.field))}</td></tr>)}
    {kind==="general"&&<tr hidden={!pir.durationYears}><td>Duración del proyecto</td><td>{pir.durationYears?pir.durationYears+" años":"Pendiente"}</td></tr>}
  </tbody></table>;
  const history=(kind:"financial"|"physical")=>{
    const refs=historicalReportReferences(record,kind,hasDocument);
    return refs.length>0&&<details className="monitoring-historical-docs"><summary>Documentos históricos ({refs.length})</summary><ul>{refs.map(ref=><li key={ref.key}>{document(ref.label,ref.key)}{[ref.period,ref.detail].filter(Boolean).length>0&&<small> · {[ref.period,ref.detail].filter(Boolean).join(" · ")}</small>}</li>)}</ul></details>;
  };
  return <section className="execution-monitoring">
    <div className="execution-horizontal-heading"><h3>{visibleSectionLabel("IX")}</h3>{edit()}</div>
    <div className="execution-subheading"><h4>A. {indicatorTitle}</h4>{edit("indicators","A. "+indicatorTitle)}</div>
    <IndicatorExecutionTable matrix={record.monitoring.indicatorExecution??defaultIndicatorExecution(record.projectId)}/>
    <div className="execution-subheading"><h4>B. Reportes anuales de ejecución (PIR) y evaluaciones externas</h4>{edit("pir","B. Reportes anuales y evaluaciones externas")}</div>
    <h5>Información general del monitoreo</h5>{catalog("general")}
    <h5>Reportes anuales de ejecución (PIR)</h5>
    <table className="apec-cell-table monitoring-simple-table"><thead><tr><th>PIR (documento)</th><th>Fecha</th><th>Observaciones / Calificación</th></tr></thead><tbody>
      {pir.pirDocuments.map(p=><tr key={p.label} hidden={![p.date,p.summary].some(hasRecorded)&&!hasDocument(pirDocumentKey(p.label),p.label)}><td>{document(p.label,pirDocumentKey(p.label))}</td><td>{visibleValue(p.date)}</td><td><FormattedText value={followupText(visibleValue(p.summary))}/></td></tr>)}
    </tbody></table>
    <h5>Evaluaciones de medio término y final</h5>{catalog("evaluations")}
    <div className="execution-subheading"><h4>C. Ejecución financiera trimestral</h4>{edit("financial","C. Ejecución financiera trimestral")}</div>
    <FinancialExecutionTables kind="financial" years={record.monitoring.financialExecution||[]} document={(key,label)=>document(label,key)} hasEvidence={key=>hasDocument(key,"")}/>
    {history("financial")}
    <div className="execution-subheading"><h4>D. Ejecución física y logros obtenidos</h4>{edit("physical","D. Ejecución física y logros obtenidos")}</div>
    <FinancialExecutionTables kind="physical" years={record.monitoring.financialExecution||[]} document={(key,label)=>document(label,key)}/>
    {history("physical")}
    <div className="execution-subheading"><h4>E. Alertas y acciones de seguimiento</h4>{edit("alerts","E. Alertas y acciones de seguimiento")}</div>
    <div className="execution-table-scroll"><table className="apec-cell-table monitoring-simple-table monitoring-alerts"><thead><tr><th>Alerta</th><th>Acción</th><th>Responsable</th><th>Plazo</th><th>Estado</th></tr></thead><tbody>
       {record.alerts.map(a=><tr key={a.id} hidden={![a.alertDescription,a.requiredAction,a.responsible,a.deadline].some(hasRecorded)&&!(hasValue(a.status)&&a.status!=="Pendiente")}><td><FormattedText value={followupText(a.alertDescription)}/></td><td><FormattedText value={followupText(a.requiredAction)}/></td><td>{a.responsible}</td><td>{visibleValue(a.deadline)}</td><td>{a.status}</td></tr>)}
    </tbody></table></div>
    {!!record.riskManagement.alertHistory?.length&&<details className="monitoring-historical-docs"><summary>Historial de riesgos y alertas</summary><div className="execution-table-scroll"><table className="apec-cell-table monitoring-simple-table"><thead><tr><th>Fecha</th><th>Riesgo o alerta</th><th>Respuesta</th><th>Estado</th></tr></thead><tbody>{record.riskManagement.alertHistory.map(a=><tr key={a.id}><td>{a.date}</td><td><FormattedText value={followupText(a.riskOrAlert)}/></td><td><FormattedText value={followupText(a.response)}/></td><td>{a.status}</td></tr>)}</tbody></table></div></details>}
  </section>;
}

