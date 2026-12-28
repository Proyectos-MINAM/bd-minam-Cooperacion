import type { ProjectExecutionRecord } from "../domain/ExecutionRecord";
import { trackingCatalog } from "./ogcaiSheet";

export const monitoringGroup = (kind: "general"|"evaluations") => trackingCatalog.filter(row =>
  kind==="evaluations" ? /^(4|6)\./.test(row.id) : !/^(4|6)\./.test(row.id));

export interface HistoricalReportReference { key:string; label:string; period:string; detail?:string; }
const meaningful = (value?:string) => !!value?.trim() && !/^(pendiente|n\/?a|[—-])$/i.test(value.trim());

// Keep historical document keys intact; show references rather than a duplicate report matrix.
export function historicalReportReferences(record:ProjectExecutionRecord, kind:"financial"|"physical", hasDocument:(key:string,label:string)=>boolean):HistoricalReportReference[] {
  const refs:HistoricalReportReference[]=[];
  if(kind==="financial"){
    record.monitoring.quarterlyFinancial.forEach((row,i)=>{
      const key="IX. Monitoreo|financiero|"+i;
      const submissionKey="IX. Monitoreo|remision|"+i;
      if(hasDocument(key,row.reportLabel)||meaningful(row.periodReported))refs.push({key,label:row.reportLabel,period:row.periodReported});
      if(hasDocument(submissionKey,row.submissionDoc)||meaningful(row.submissionDoc)||meaningful(row.agencySubmissionDate))refs.push({key:submissionKey,label:meaningful(row.submissionDoc)?row.submissionDoc:"Documento de remisión · "+row.reportLabel,period:row.periodReported,detail:row.agencySubmissionDate});
    });
  }else{
    const withKey=(row:ProjectExecutionRecord["monitoring"]["quarterlyPhysicalFinancial"][number],i:number)=>({...row,evidenceKey:row.evidenceKey||"IX. Monitoreo|fisico|"+i});
    const rows=[...record.monitoring.quarterlyPhysicalFinancial.map(withKey),...(record.historicalPhysicalReports||[]).map(withKey)];
    const seen=new Set<string>();
    rows.forEach(row=>{
      const key=row.evidenceKey;
      if(!key||seen.has(key))return;
      if(hasDocument(key,row.reportLabel)||meaningful(row.periodReported)){
        refs.push({key,label:row.reportLabel,period:row.periodReported,detail:row.source});
        seen.add(key);
      }
    });
  }
  return refs;
}
