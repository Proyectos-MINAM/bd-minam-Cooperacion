import type { ProjectExecutionRecord } from "../domain/ExecutionRecord";
const dateKeys=new Set(["date","dateOrStatus","deadline","actualExecutionStart","operationalCompletionActual","operationalCompletionPlanned","closurePlanned"]);
const combinedKeys=new Set(["contractNumberAndDate","firstDisbursement","mtrActualDateAndReport"]);
/** Normalize date-only data, without changing operational statuses or document content. */
export function normalizeExecutionDates(record:ProjectExecutionRecord):ProjectExecutionRecord {
  const visit=(node:unknown)=>{
    if(!node||typeof node!=="object")return;
    if(Array.isArray(node)){node.forEach(visit);return;}
    const row=node as Record<string,unknown>;
    for(const [key,value] of Object.entries(row)){
      if(key==="documentAttachments"||key==="documentLinks"||key==="auditTrail")continue;
      if(typeof value==="string"&&(dateKeys.has(key)||key.endsWith("Date"))){
        if(!/\b\d{4}-\d{2}-\d{2}\b/.test(value))row[key]="Pendiente";
      }else if(typeof value==="string"&&combinedKeys.has(key)&&!/\b\d{4}-\d{2}-\d{2}\b/.test(value)){
        if(!value.trim()||/^(Pendiente|N\/A|Programado(?: según cronograma)?|Por definir|En formulación|—)$/i.test(value.trim()))row[key]="Pendiente";
        else if(!/^Pendiente\b/i.test(value))row[key]="Pendiente ("+value+")";
      }else visit(value);
    }
  };
  for(const row of record.monitoring.terminalEvaluation){
    if(!row.status)row.status=/^\d{4}-\d{2}-\d{2}$/.test(row.dateOrStatus)?"Pendiente":row.dateOrStatus||"Pendiente";
  }
  visit(record);
  return record;
}
