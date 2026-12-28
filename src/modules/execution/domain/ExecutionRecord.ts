import type {FinancialYear} from "../application/financialExecution";
import type {IndicatorExecution} from "../application/indicatorExecution";
export interface ExecutionCoreIndicator {
  code: string;
  kind?: "indicator" | "component";
  componentOrIndicator: string;
  targets: string;
  results: string;
}

export interface ExecutionBaseDocument {
  catalogId?: string;
  legacyTitle?: string;
  document: string;
  date: string; // YYYY-MM-DD or "N/A"
  comments: string;
  documentUrl?: string;
  attachment?: { name: string; data: string };
}

export interface ContractAddendum {
  id: string;
  number: number;
  type: "Plazo" | "Monto" | "Obligaciones/Alcance" | "Mixta";
  approvalDate: string;
  documentCode: string;
  documentUrl?: string;
  description: string;
  newEndDate?: string;
  additionalAmount?: string;
}

export interface ExecutionGovernanceDoc {
  document: string;
  date: string;
  comments: string;
}

export type GovernanceCommitteeKind = "directivo" | "tecnico" | "consultivo";
export type GovernanceEvidenceKind = "convocatoria" | "agenda" | "acta" | "materiales" | "registro";
export interface GovernanceSession {
  id: string;
  name: string;
  date: string;
  summary: string;
  /** Historical free text is retained for lossless migration. */
  legacyAgenda?: string;
  legacyMinutes?: string;
}
export interface GovernanceCommittee {
  members: string;
  leader: string;
  designationDocuments: { id: string; title: string }[];
  sessions: GovernanceSession[];
}

export interface ExecutionGovernance {
  committees?: Record<GovernanceCommitteeKind, GovernanceCommittee>;
  steeringCommitteeMembers: string;
  committeeChair: string;
  lastSessionDate: string;
  pfoParticipation: "Voz y voto" | "Solo voz" | "N/A" | "Pendiente";
  documents: ExecutionGovernanceDoc[];
  sessions?: { id: string; effectiveDate: string; agenda: string; minutes: string; comments: string }[];
  agreementAddendums?: { id: string; number: number; approvalDate: string; agreement: string; documentCode: string; comments: string }[];
}

export interface ExecutionPlanningInstrument {
  catalogId?: string;
  legacyTitle?: string;
  legacyComments?: string;
  directorApprovalDate?: string;
  committeeApprovalDate?: string;
  instrument: string;
  approvalDate: string;
  comments: string;
}

export interface ExecutionChangeControl {
  id: string;
  number: number;
  descriptionAndJustification: string;
  impact: string;
  requesterName: string;
  requesterRole: string;
  requestDate: string;
  requestDoc: string;
  approverName: string;
  approverRole: string;
  approvalDate: string;
  approvalDoc: string;
  currentStatus:
    | "Solicitado"
    | "En evaluación"
    | "Aprobado"
    | "Rechazado"
    | "En implementación"
    | "Implementado";
  statusDate: string;
  verifiedBy: string;
  verifierRole: string;
  verificationDoc: string;
}

export interface ExecutionUgpStaff {
  addendums?: ContractAddendum[];
  id: string;
  positionTitle: string;
  tdrDnpDate: string;
  tdrDnpComments: string;
  tdrPfoValidationDate: string;
  tdrPfoComments: string;
  evalCommitteeDate: string;
  evalCommitteeComments: string;
  basesApprovedDate: string;
  basesApprovedComments: string;
  callPublishedDate: string;
  callPublishedComments: string;
  evalReportDate: string;
  evalReportComments: string;
  resultsPublishedDate: string;
  resultsPublishedComments: string;
  contractingEntity: string;
  contractNumberAndDate: string;
  contractedPerson: string;
  contractStartDate: string;
  contractEndDate: string;
  comments: string;
}

export interface ServiceDeliverable {
  number: number;
  description: string;
  deadline: string;
  approvedBy: string;
  approvalDate: string;
  approvalDoc: string;
  digitalSignatureVerification: string; // Nombre, fecha, hora, minuto, segundo
  paymentRequestedBy: string;
  paymentRequestDate: string;
  paymentRequestDoc: string;
  amount: string;
  paymentSignatureVerification: string;
  paymentStatus: "Pagado" | "Pendiente" | "N/A";
}

export interface ExecutionGoodsServiceContract {
  addendums?: ContractAddendum[];
  id: string;
  serviceType:
    | "Consultoría"
    | "Alimentación"
    | "Alojamiento"
    | "Pasajes, transporte"
    | "Producción de evento"
    | "Contratación de bienes"
    | "Equipos informáticos"
    | "Materiales comunicacionales (Merchandising)";
  serviceName: string;
  tdrDnpDate: string;
  tdrViceministry: "VMDERN" | "VMGA" | "N/A";
  tdrViceministryDate: string;
  tdrOgcaiDate: string;
  supervisionUnit: string;
  supervisorName: string;
  supervisorRole: string;
  evalCommitteeDate: string;
  basesApprovedDate: string;
  callPublishedDate: string;
  evalReportDate: string;
  resultsPublishedDate: string;
  contractingEntity: string;
  contractDoc: string;
  contractedSupplier: string;
  contractStartDate: string;
  contractEndDate: string;
  serviceLocation: string;
  modality: "Presencial" | "Virtual" | "Híbrido";
  deliverables: ServiceDeliverable[];
  receiptType: "Recibo por honorarios" | "Factura" | "N/A";
  sunatValidation: string;
  custodyUnit: string;
  comments: string;
}

export interface ExecutionInceptionWorkshopRow {
  evidenceKey?: string;
  aspect: string;
  date: string;
  comment: string;
}

export interface ExecutionPirSummary {
  mtrActualDate?: string;
  mtrFinalReport?: string;
  operationalFinalReport?: string;
  terminalPlannedDate?: string;
  terminalActualDate?: string;
  terminalFinalReport?: string;
  trackingComments?: Record<string,string>;
  durationYears?: number;
  pirStartYear?: number;
  archivedPirDocuments?: { label: string; date: string; summary: string }[];
  pirPeriod: string;
  actualExecutionStart: string;
  firstDisbursement: string;
  mtrPlannedDate: string;
  mtrActualDateAndReport: string;
  operationalCompletionPlanned: string;
  operationalCompletionActual: string;
  closurePlanned: string;
  closureReport: string;
  terminalEvaluation: string;
  pirDocuments: { label: string; date: string; summary: string }[];
}

export interface ExecutionQuarterlyFinancial {
  reportLabel: string;
  periodReported: string;
  agencySubmissionDate: string;
  submissionDoc: string;
}

export interface ExecutionQuarterlyPhysicalFinancial {
  evidenceKey?: string;
  source: "UO" | "OGCAI";
  reportLabel: string;
  periodReported: string;
  issuesAndActions: string;
  alertsRequiringAttention: string;
}

export interface ExecutionMilestoneRow {
  milestone: string;
  dateOrStatus: string;
  status?: string;
  comments: string;
}

export interface ExecutionCommunicationsRow {
  document: string;
  comments: string;
}

export interface ExecutionRiskManagement {
  planApprovalDate: string;
  mainRisksSummary: string;
  riskResponsesSummary: string;
  alertHistory?: { id: string; date: string; riskOrAlert: string; response: string; status: string }[];
}

export interface QuarterlyReportChecklistItem {
  id: string;
  level: "VM" | "DG" | "Proyecto";
  unit: string;
  period: string;
  report: string;
  received: boolean;
  receivedDate?: string;
}

export interface ExecutionKnowledgeManagement {
  planApprovalDate: string;
  lessonsLearnedSummary: string;
  systematizationDoc: string;
  exitStrategy: string;
  minamSustainabilityCommitments: string;
  siniaLink: string;
}

export interface ExecutionClosureItem {
  evidenceKey?: string;
  date?: string;
  aspect: string;
  comments: string;
}

export interface ExecutionClosure {
  items: ExecutionClosureItem[];
  operationalCompletionReport: string;
  operationalCompletionApprovalDoc: string;
  closureStartApprovalDate: string;
  gefClosureNoticeDate: string;
  officialGefClosureDate: string;
}

export interface ExecutionAlert {
  id: string;
  number: number;
  alertDescription: string;
  requiredAction: string;
  responsible: string;
  deadline: string;
  status: "Pendiente" | "En proceso" | "Atendido" | "N/A";
}

export interface ExecutionAuditEntry {
  timestamp: string;
  user: string;
  role: string;
  section: string;
  action: string;
}

export interface ExecutionValidation {
  preparedComments?: string;
  reviewedComments?: string;
  preparedBy: string;
  preparedRole: string;
  preparedDate: string;
  reviewedBy: string;
  reviewedRole: string;
  reviewedDate: string;
  approvalSignature: string;
  auditTrail: ExecutionAuditEntry[];
}

export interface ProjectExecutionRecord {
  ogcaiSheetVersion?: number;
  historicalWorkshop?: ExecutionInceptionWorkshopRow[];
  historicalClosure?: ExecutionClosureItem[];
  historicalPhysicalReports?: ExecutionQuarterlyPhysicalFinancial[];
  documentCatalogVersion?: number;
  historicalBaseDocuments?: (ExecutionBaseDocument & { evidenceKey: string })[];
  historicalPlanningInstruments?: (ExecutionPlanningInstrument & { evidenceKey: string })[];
  documentAttachments?: Record<string, { name: string; data: string }>;
  documentLinks?: Record<string, string>;
  projectId: string;
  coreIndicators: ExecutionCoreIndicator[];
  baseDocuments: ExecutionBaseDocument[];
  governance: ExecutionGovernance;
  planningInstruments: ExecutionPlanningInstrument[];
  changeControls: ExecutionChangeControl[];
  ugpStaff: ExecutionUgpStaff[];
  goodsAndServices: ExecutionGoodsServiceContract[];
  inceptionWorkshop: ExecutionInceptionWorkshopRow[];
  monitoring: {
    financialExecution?: FinancialYear[];
    indicatorExecution?: IndicatorExecution;
    pir: ExecutionPirSummary;
    quarterlyFinancial: ExecutionQuarterlyFinancial[];
    quarterlyPhysicalFinancial: ExecutionQuarterlyPhysicalFinancial[];
    quarterlyChecklist?: QuarterlyReportChecklistItem[];
    mtr: ExecutionMilestoneRow[];
    terminalEvaluation: ExecutionMilestoneRow[];
  };
  communications: ExecutionCommunicationsRow[];
  riskManagement: ExecutionRiskManagement;
  knowledgeManagement: ExecutionKnowledgeManagement;
  closure: ExecutionClosure;
  alerts: ExecutionAlert[];
  validation: ExecutionValidation;
}

