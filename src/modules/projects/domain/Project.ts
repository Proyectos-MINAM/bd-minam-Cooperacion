import type { ProjectDocument } from "../../documents/domain/Document";

export type ProjectStatus = "Ejecución" | "Diseño" | "Cierre" | "Pendiente";
export const PROJECT_TYPE_OPTIONS = [
  "Proyecto Individual",
  "Actividad Habilitante",
  "Programa Integrado",
  "Programa de Impacto",
] as const;
export type ProjectType =
  | (typeof PROJECT_TYPE_OPTIONS)[number]
  | "Proyecto individual"
  | "Programa integrado"
  | "Actividad habilitante"
  | "Otro";
export type ProjectScope = "Nacional" | "Regional" | "Global";
export type ProjectVisibility = "public" | "restricted";

// Contact Person (Staff Contact)
export interface StaffContact {
  name: string;
  contactPerson?: string;
  email?: string;
  role?: string;
  phone?: string;
}

// Project Team Member (Permanent Project Staff)
export interface ProjectTeamMember {
  name: string;
  role: string;
  organization?: string;
  isPermanent?: boolean;
  email?: string;
}

// Project Technical Component
export interface ProjectComponent {
  number: number | string;
  title: string;
  description?: string;
  budgetUSD?: number;
}
export interface OfficialProjectData {
  indicators: { label: string; target: string }[];
  indicatorNote?: string;
  focalAreas: string[];
  treaties: string[];
  locations: { region: string; province: string; district: string; coords: [number, number]; altitude?: number }[];
  pmcUSD?: number;
  sources: string[];
}

// Financial details if project is Nacional
export interface NationalFinanceDetails {
  ppgUSD?: number; // PPG (Project Preparation Grant)
  ppgFeeUSD?: number; // FEE del PPG (Comisión de la Agencia Implementadora)
  executionBudgetUSD?: number; // Presupuesto de Ejecución
  executionFeeUSD?: number; // FEE de la Ejecución (Comisión de la Agencia Implementadora)
  adminCostsExecutingEntityUSD?: number; // Costos administrativos de Entidad Ejecutora, si corresponde
  cofinancingCountryUSD?: number; // Cofinanciamiento País
}

// Financial details if project is Regional or Global
export interface RegionalGlobalFinanceDetails {
  totalExecutionBudgetUSD?: number; // Presupuesto de Ejecución total
  peruExecutionBudgetUSD?: number; // Presupuesto de Ejecución Perú
  adminCostsExecutingEntityUSD?: number; // Costos administrativos de Entidad Ejecutora, si corresponde
  cofinancingCountryUSD?: number; // Cofinanciamiento País
}

// Comprehensive Financial Structure
export interface FinancialDetails {
  donationUSD?: number; // Donación neta principal no reembolsable
  feeBreakdownUSD?: number[];
  sourceNote?: string;
  totalProjectUSD?: number; // Monto total de inversión (Donación + Contrapartida)
  national?: NationalFinanceDetails;
  regionalGlobal?: RegionalGlobalFinanceDetails;

  // Compatibility fields
  ppgUSD?: number;
  feeUSD?: number;
  cofinancingUSD?: number;
  otherCofinancingUSD?: number;
  peruBudgetUSD?: number;
}

// Institutional Governance & Stakeholders
export interface GovernanceDetails {
  leadingEntity?: string; // MINAM o Sector
  leadingSector?: string; // De ser otro sector, precisar Sector (ej. PRODUCE, MIDAGRI)
  minamDirection: string; // Dirección General encargada (ej. DGDB, DGCCD, DGCA, DGRS)
  executionSupportEntity?: string; // Entidad de apoyo en la ejecución
  executingEntity?: string; // Entidad ejecutora (compatibilidad)
  nationalDirector?: StaffContact | string; // Director Nacional (Nombre, correo, cargo)
  specialist?: StaffContact | string; // Especialista encargado (Nombre, correo, cargo)
  implementingAgencyContacts?: StaffContact[];
  implementingAgencyContact?: StaffContact; // Agencia Implementadora y punto de contacto
  executingEntityContact?: StaffContact; // Entidad Ejecutora y punto de contacto
  projectTeam?: ProjectTeamMember[]; // Equipo del Proyecto (staff contratado permanente)

  // Governance Representatives
  minamRep?: string; // Representante de MINAM o Sector encargado
  agencyRep?: string; // Representante de Agencia Implementadora
  beneficiaryRep?: string; // Representante de Beneficiarios
  steeringCommittee?: string; // Órgano colegiado de gobernanza
}

export interface ImpactIndicators {
  targetHectares?: string; // Hectáreas bajo conservación / manejo
  directBeneficiaries?: string; // Beneficiarios directos (con desglose de género)
  communitiesCount?: string; // Comunidades indígenas / locales intervenidas
  co2Reduction?: string; // Toneladas de CO2eq mitigadas / evitadas
}

export interface Project {
  officialData?: OfficialProjectData;
  // 1. Identificación
  id: string; // ID de Proyecto
  name: string; // Nombre del Proyecto
  nameEn?: string; // Nombre en inglés
  acronym: string; // Acrónimo o siglas del Proyecto
  year: number;
  type: ProjectType | string; // Proyecto Individual | Programa Integrado | Actividad habilitante
  status: ProjectStatus; // Fase de Diseño | Fase de Ejecución | Fase de Cierre
  approved: boolean; // true = public, false = restricted / pending approval

  // Periodo de ejecución
  approvalDate?: string; // Fecha de aprobación
  start: string; // Fecha de inicio
  end: string; // Fecha de término esperado

  // Fondo & Clasificación GEF
  fund?: "GEF" | "Otros Fondos" | string;
  gefPhase?: "Fase Piloto" | "GEF-1" | "GEF-2" | "GEF-3" | "GEF-4" | "GEF-5" | "GEF-6" | "GEF-7" | "GEF-8" | "GEF-9" | string;
  focal: string; // Área/s focal GEF
  treaty?: "CBD" | "CMNUCC" | "CNULD" | "ESTOCOLMO" | "MINAMATA" | "BBNJ" | string; // Tratado internacional

  // Objetivo y Componentes (solicitado explícitamente)
  objective?: string; // Objetivo del Proyecto / Objetivo General
  expectedOutcome?: string; // Resultado esperado
  description?: string; // Resumen ejecutivo / descripción
  components?: ProjectComponent[]; // Lista de componentes desglosados

  // Alcance territorial
  scope: ProjectScope | string; // Nacional | Regional | Global
  region: string; // Departamento / Región
  province?: string; // Si es Nacional: Provincia
  district?: string; // Si es Nacional: Distrito
  country: string; // País
  participatingCountries?: string[]; // Si es Regional o Global: Países participantes
  transboundaryRegion?: string; // Si es Regional o Global: Región transfronteriza
  coords: [number, number];

  // Institucional y Gobernanza
  entity: string; // Entidad líder
  agency: string; // Agencia implementadora
  governance?: GovernanceDetails;

  // Financiamiento
  amount: string; // e.g. "US$ 4 500 000"
  amountUSD?: number;
  finance?: FinancialDetails;

  // Documentos e Indicadores
  docs: (ProjectDocument | string)[];
  impact?: ImpactIndicators;
}

export interface ProjectFilters {
  name?: string;
  code?: string;
  acronym?: string;
  gefPhase?: string;
  treaty?: string;
  fund?: string;
  search?: string;
  status?: string;
  region?: string;
  country?: string;
  focal?: string;
  agency?: string;
  type?: string;
  scope?: string;
  year?: string | number;
  entity?: string;
  words?: string;
  phrase?: string;
  any?: string;
  not?: string;
  yearFrom?: number;
  yearTo?: number;
}
