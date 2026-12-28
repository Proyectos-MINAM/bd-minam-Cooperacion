import type { Project } from "../../projects/domain/Project";
import type { ProjectExecutionRecord } from "../domain/ExecutionRecord";
import { normalizeExecutionDates } from "./executionDates";
import { migrateExecutionDocumentKeys } from "./executionDocumentKeys";
import { migrateGovernance } from "./governanceMigration";
import { migrateDocumentCatalog } from "./documentCatalog";
import { migrateOgcaiSheet } from "./ogcaiSheet";
import {defaultFinancialYears} from "./financialExecution";
import {defaultIndicatorExecution} from "./indicatorExecution";

const STORAGE_PREFIX = "minam_execution_tracking_v1_";

export function buildDefaultExecutionRecord(project: Project): ProjectExecutionRecord {
  const pending = "Pendiente";
  const committee = () => ({members:pending,leader:pending,designationDocuments:[],sessions:[]});
  return {
    projectId:project.id,
    coreIndicators:[
      {code:"1",kind:"indicator",componentOrIndicator:"Indicadores básicos del FMAM (Core indicators)",targets:"",results:""},
      ...(project.components || []).map((c,i)=>({code:String(i+2),kind:"component" as const,componentOrIndicator:c.title,targets:"",results:""})),
    ],
    baseDocuments:[],planningInstruments:[],
    governance:{steeringCommitteeMembers:pending,committeeChair:pending,lastSessionDate:pending,pfoParticipation:pending,documents:[],committees:{directivo:committee(),tecnico:committee(),consultivo:committee()}},
    changeControls:[],ugpStaff:[],goodsAndServices:[],inceptionWorkshop:[],
    monitoring:{
      financialExecution:defaultFinancialYears(project),
      indicatorExecution:defaultIndicatorExecution(project.id),
      pir:{pirPeriod:pending,actualExecutionStart:pending,firstDisbursement:pending,mtrPlannedDate:pending,mtrActualDateAndReport:pending,operationalCompletionPlanned:pending,operationalCompletionActual:pending,closurePlanned:pending,closureReport:pending,terminalEvaluation:pending,pirDocuments:[]},
      quarterlyFinancial:Array.from({length:4},(_,i)=>({reportLabel:"Reporte financiero "+(i+1),periodReported:"",agencySubmissionDate:pending,submissionDoc:""})),
      quarterlyPhysicalFinancial:[],quarterlyChecklist:[],mtr:[],terminalEvaluation:[]
    },
    communications:[],riskManagement:{planApprovalDate:pending,mainRisksSummary:"",riskResponsesSummary:"",alertHistory:[]},
    knowledgeManagement:{planApprovalDate:pending,lessonsLearnedSummary:"",systematizationDoc:"",exitStrategy:"",minamSustainabilityCommitments:"",siniaLink:""},
    closure:{items:[],operationalCompletionReport:pending,operationalCompletionApprovalDoc:"",closureStartApprovalDate:pending,gefClosureNoticeDate:pending,officialGefClosureDate:pending},
    alerts:[],validation:{preparedBy:pending,preparedRole:pending,preparedDate:pending,reviewedBy:pending,reviewedRole:pending,reviewedDate:pending,approvalSignature:pending,auditTrail:[]},
    documentAttachments:{},documentLinks:{}
  };
}

export function loadExecutionRecord(project: Project): ProjectExecutionRecord {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${project.id}`);
    if (raw) {
      return migrateOgcaiSheet(migrateDocumentCatalog(migrateGovernance(normalizeExecutionDates(migrateExecutionDocumentKeys(JSON.parse(raw) as ProjectExecutionRecord)))));
    }
  } catch {
    // Fallback to default seed
  }
  return migrateOgcaiSheet(migrateDocumentCatalog(migrateGovernance(normalizeExecutionDates(buildDefaultExecutionRecord(project)))));
}

export function saveExecutionRecord(record: ProjectExecutionRecord): void {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${record.projectId}`, JSON.stringify(record));
  } catch (e) {
    console.warn("No se pudo persistir el registro de seguimiento:", e);
    throw e;
  }
}

