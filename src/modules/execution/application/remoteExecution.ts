import {supabase} from "../../../core/infrastructure/supabase";
import type {Project} from "../../projects/domain/Project";
import type {ProjectExecutionRecord} from "../domain/ExecutionRecord";
import {buildDefaultExecutionRecord} from "./mockExecutionData";
import {normalizeExecutionDates} from "./executionDates";
import {migrateExecutionDocumentKeys} from "./executionDocumentKeys";
import {migrateGovernance} from "./governanceMigration";
import {migrateDocumentCatalog} from "./documentCatalog";
import {migrateOgcaiSheet} from "./ogcaiSheet";
import {defaultFinancialYears,validateFinancialYears} from "./financialExecution";
import {defaultIndicatorExecution,validateIndicatorExecution} from "./indicatorExecution";
export type LoadedExecution={record:ProjectExecutionRecord;revision:number|null};
export async function readExecution(project:Project):Promise<LoadedExecution>{
 const {data,error}=await supabase.from("execution_records").select("record,revision").eq("project_id",project.id).maybeSingle();
 if(error)throw error;
 const record=migrateOgcaiSheet(migrateDocumentCatalog(migrateGovernance(normalizeExecutionDates(migrateExecutionDocumentKeys(data?data.record as ProjectExecutionRecord:buildDefaultExecutionRecord(project))))));
 record.monitoring.financialExecution??=defaultFinancialYears(project);
 record.monitoring.indicatorExecution??=defaultIndicatorExecution(project.id);
 return {record,revision:data?.revision??null};
}
export async function writeExecution(record:ProjectExecutionRecord,revision:number|null):Promise<{revision:number;record:ProjectExecutionRecord}>{
 const validation=record.monitoring.financialExecution&&validateFinancialYears(record.monitoring.financialExecution);
 if(validation)throw new Error(validation);
 const indicatorError=record.monitoring.indicatorExecution&&validateIndicatorExecution(record.monitoring.indicatorExecution);
 if(indicatorError)throw new Error(indicatorError);
 const q=revision===null?supabase.from("execution_records").insert({project_id:record.projectId,record}):supabase.from("execution_records").update({record}).eq("project_id",record.projectId).eq("revision",revision);
 const {data,error}=await q.select("revision,record").maybeSingle();
 if(error)throw error;
 if(!data)throw new Error("El seguimiento cambió o no tiene permiso. Recargue la ficha.");
 return {revision:data.revision,record:data.record as ProjectExecutionRecord};
}
