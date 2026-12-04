import type { Project } from "../../projects/domain/Project";
import type { ProjectExecutionRecord } from "../domain/ExecutionRecord";
import { normalizeExecutionDates } from "./executionDates";
import { createPirPeriods } from "./pirPeriods";
import { migrateExecutionDocumentKeys } from "./executionDocumentKeys";
import { migrateGovernance } from "./governanceMigration";
import { migrateDocumentCatalog } from "./documentCatalog";
import { migrateOgcaiSheet } from "./ogcaiSheet";

const STORAGE_PREFIX = "minam_execution_tracking_v1_";

export function buildDefaultExecutionRecord(project: Project): ProjectExecutionRecord {
  const isClosure = project.status === "Cierre";
  const isDesign = project.status === "Diseño";
  const agency = project.agency || "PNUD";
  const execEntity = project.governance?.executingEntity || "SERNANP";
  const directorName =
    typeof project.governance?.nationalDirector === "object" && project.governance?.nationalDirector !== null
      ? project.governance.nationalDirector.name
      : String(project.governance?.nationalDirector || "Director General MINAM");
  const direction = project.governance?.minamDirection || "Dirección General de Diversidad Biológica (DGDB)";
  const startYear = Number((project.start || "2024").slice(0, 4)) || 2024;
  const endYear = Number((project.end || "").slice(0, 4));
  const durationYears = Number.isFinite(endYear) && endYear >= startYear
    ? Math.min(30, Math.max(1, endYear - startYear + 1)) : 5;

  return {
    projectId: project.id,
    coreIndicators: [
      {
        code: "1",
        componentOrIndicator:
          "Indicadores básicos del Fondo para el Medio Ambiente Mundial (FMAM) (Core indicators)",
        targets: `${project.impact?.targetHectares || "850,000 ha"} bajo manejo sostenible; ${project.impact?.co2Reduction || "2.4 Mt CO2eq"} mitigadas`,
        results: isDesign
          ? "En etapa de línea base (PPG)"
          : isClosure
          ? "Meta superada al 104% según Evaluación Final (TE)"
          : "Avance acumulado del 62% al último PIR aprobado",
      },
      {
        code: "2",
        componentOrIndicator:
          project.components?.[0]?.title ||
          "Componente 1: Fortalecimiento institucional, gobernanza y marco normativo",
        targets: "3 instrumentos normativos aprobados y 18 comités de gestión fortalecidos",
        results: isDesign
          ? "Por iniciar con primer desembolso"
          : "2 instrumentos aprobados; 14 comités operativos",
      },
      {
        code: "3",
        componentOrIndicator:
          project.components?.[1]?.title ||
          "Componente 2: Restauración de paisajes, conservación y cadenas de valor sostenibles",
        targets: `${project.impact?.directBeneficiaries || "24,500 personas"}; ${project.impact?.communitiesCount || "28 comunidades"}`,
        results: isDesign
          ? "Planificación territorial en curso"
          : "16,800 beneficiarios directos y 21 comunidades con planes de vida implementados",
      },
      {
        code: "4",
        componentOrIndicator:
          project.components?.[2]?.title ||
          "Componente 3: Monitoreo, gestión del conocimiento y lecciones aprendidas",
        targets: "Sistema interoperable integrado al SINIA y 4 publicaciones técnicas",
        results: isDesign
          ? "Pendiente de inicio"
          : "Módulo de monitoreo en marcha; 2 notas técnicas publicadas",
      },
    ],
    baseDocuments: [
      {
        document: "Documento de aval del Director Ejecutivo (CEO Endorsement Document)",
        date: isDesign ? "Pendiente" : `${startYear - 1}-11-18`,
        comments: isDesign ? "En revisión técnica ante Secretaría FMAM" : "Validado por Punto Focal Operativo GEF",
      },
      {
        document: "Carta del Director Ejecutivo (CEO) de aprobación del proyecto",
        date: isDesign ? "Pendiente" : `${startYear - 1}-12-04`,
        comments: isDesign ? "A la espera de endoso formal" : "Oficio de aprobación recibido por OGCAI",
      },
      {
        document: "Aval del Director Ejecutivo (CEO Endorsement)",
        date: isDesign ? "Pendiente" : `${startYear - 1}-12-06`,
        comments: "Expediente archivado en repositorio SGD MINAM",
      },
      {
        document: "Aprobación del Director Ejecutivo (CEO Approval)",
        date: "N/A",
        comments: "Aplica CEO Endorsement por modalidad Full-Sized / Medium-Sized",
      },
      {
        document: "Documento aprobado por el Director Ejecutivo del FMAM y anexos",
        date: isDesign ? "Pendiente" : `${startYear - 1}-12-10`,
        comments: "Incluye matriz de marco lógico y salvaguardas ambientales y sociales",
      },
      {
        document: "Documento de Proyecto (PRODOC) y anexos",
        date: isDesign ? "En formulación" : `${startYear}-02-15`,
        comments: `Versión oficial suscrita entre MINAM y ${agency}`,
      },
      {
        document: "Convenio entre MINAM y Agencia Implementadora",
        date: isDesign ? "En revisión legal" : `${startYear}-03-10`,
        comments: `Convenio marco de cooperación técnica con ${agency}`,
      },
      {
        document: "Convenio entre MINAM y entidad de apoyo a la ejecución",
        date: isDesign ? "Pendiente" : `${startYear}-03-22`,
        comments: `Suscrito con ${execEntity}`,
      },
      {
        document: "Convenio entre Agencia Implementadora y entidad de apoyo",
        date: isDesign ? "Pendiente" : `${startYear}-04-02`,
        comments: `Acuerdo de implementación operativa ${agency} — ${execEntity}`,
      },
    ],
    governance: {
      steeringCommitteeMembers: `MINAM (${direction} / OGCAI), ${agency}, ${execEntity}, MEF y Representantes de Gobiernos Regionales`,
      committeeChair: directorName,
      lastSessionDate: isDesign ? "Pendiente de instalación" : `${startYear + 1}-09-18`,
      pfoParticipation: "Voz y voto",
      documents: [
        {
          document: "Acta de instalación del Comité Directivo",
          date: isDesign ? "Pendiente" : `${startYear}-05-12`,
          comments: "Sesión de instalación celebrada en sede central MINAM",
        },
        {
          document: "Designación de miembros del Comité Directivo",
          date: isDesign ? "Pendiente" : `${startYear}-04-28`,
          comments: "Resolución Ministerial / Oficios de designación de titulares y alternos",
        },
        {
          document: "Sesión N° 1 del Comité Directivo (Convocatoria, Agenda, Acta, Remisión)",
          date: isDesign ? "Pendiente" : `${startYear}-05-12`,
          comments: "Sumilla: Aprobación de POA Año 1, Manual de Operaciones y arranque UGP",
        },
        {
          document: "Sesión N° 2 del Comité Directivo (Convocatoria, Agenda, Acta, Remisión)",
          date: isDesign ? "N/A" : `${startYear + 1}-09-18`,
          comments: "Sumilla: Revisión de avances del PIR 1, aprobación de POA Año 2 y ajuste presupuestal",
        },
      ],
    },
    planningInstruments: [
      { instrument: "Plan de gestión del proyecto", approvalDate: isDesign ? "Pendiente" : `${startYear}-05-12`, comments: "Aprobado en Sesión N° 1 del Comité Directivo" },
      { instrument: "Matriz de resultados", approvalDate: isDesign ? "En revisión" : `${startYear}-02-15`, comments: "Alineada al PRODOC y Core Indicators GEF" },
      { instrument: "Plan multianual", approvalDate: isDesign ? "Pendiente" : `${startYear}-05-12`, comments: `Horizonte ${startYear}–${startYear + 4}` },
      { instrument: "POA del año 1", approvalDate: isDesign ? "Pendiente" : `${startYear}-05-12`, comments: "Presupuesto operativo anual aprobado" },
      { instrument: "Plan de Adquisiciones y Contrataciones (PAC) y anexos", approvalDate: isDesign ? "Pendiente" : `${startYear}-05-20`, comments: "Incluye TDR clave UGP y consultorías prioritarias" },
      { instrument: "Cronograma del proyecto", approvalDate: isDesign ? "En revisión" : `${startYear}-05-12`, comments: "Actualizado trimestralmente por UGP" },
      { instrument: "Presupuesto y programación de desembolsos", approvalDate: isDesign ? "Pendiente" : `${startYear}-05-15`, comments: "Programación semestral validada por Agencia Implementadora" },
      { instrument: "Plan de monitoreo y evaluación", approvalDate: isDesign ? "Pendiente" : `${startYear}-06-01`, comments: "Incluye hitos PIR, MTR y TE" },
      { instrument: "Plan de comunicaciones", approvalDate: isDesign ? "Pendiente" : `${startYear}-07-10`, comments: "Con opinión favorable de OCII MINAM" },
      { instrument: "Manual de operaciones", approvalDate: isDesign ? "Pendiente" : `${startYear}-05-12`, comments: "Define flujos de conformidad, TDR y adquisiciones" },
      { instrument: "Plan de gestión de riesgos", approvalDate: isDesign ? "Pendiente" : `${startYear}-06-15`, comments: "Matriz de salvaguardas sociales, climáticas y operativas" },
      { instrument: "Plan de gestión del conocimiento", approvalDate: isDesign ? "Pendiente" : `${startYear}-08-05`, comments: "Vinculado al SINIA para sistematización de experiencias" },
    ],
    changeControls: isDesign
      ? []
      : [
          {
            id: "cc-1",
            number: 1,
            descriptionAndJustification:
              "Reasignación presupuestal interna de la partida de eventos presenciales hacia equipamiento técnico de monitoreo en campo debido a optimización de talleres híbridos.",
            impact:
              "Actualización de POA Año 2 y PAC sin incremento del monto total de donación GEF ni variación de la fecha de término.",
            requesterName: "Lic. Miguel Ángel Vásquez",
            requesterRole: "Coordinador General de Proyecto (UGP)",
            requestDate: `${startYear + 1}-03-14`,
            requestDoc: `INF-TEC-014-${startYear + 1}-UGP`,
            approverName: directorName,
            approverRole: "Director Nacional del Proyecto (DNP)",
            approvalDate: `${startYear + 1}-03-28`,
            approvalDoc: `ACTA-CD-02-${startYear + 1}`,
            currentStatus: "Implementado",
            statusDate: `${startYear + 1}-04-10`,
            verifiedBy: "Ing. Carmen Rosa Benítez",
            verifierRole: "Especialista OGCAI — MINAM",
            verificationDoc: `MEMO-OGCAI-102-${startYear + 1}`,
          },
        ],
    ugpStaff: isDesign
      ? []
      : [
          {
            id: "ugp-1",
            positionTitle: "Coordinador General del Proyecto (UGP)",
            tdrDnpDate: `${startYear}-04-15`,
            tdrDnpComments: "TDR aprobados por Dirección Nacional",
            tdrPfoValidationDate: `${startYear}-04-19`,
            tdrPfoComments: "Validado por PFO GEF — OGCAI",
            evalCommitteeDate: `${startYear}-04-22`,
            evalCommitteeComments: `Comité integrado por ${direction}, OGCAI y ${agency}`,
            basesApprovedDate: `${startYear}-04-25`,
            basesApprovedComments: "Bases estándar de selección aprobadas",
            callPublishedDate: `${startYear}-04-28`,
            callPublishedComments: `Publicado en portal institucional MINAM y ${agency}`,
            evalReportDate: `${startYear}-05-18`,
            evalReportComments: "Informe final con terna de candidatos calificados",
            resultsPublishedDate: `${startYear}-05-20`,
            resultsPublishedComments: "Acta de adjudicación publicada",
            contractingEntity: agency,
            contractNumberAndDate: `CTR-UGP-001-${startYear} (${startYear}-05-25)`,
            contractedPerson: "Lic. Miguel Ángel Vásquez",
            contractStartDate: `${startYear}-06-01`,
            contractEndDate: `${startYear + 2}-05-31`,
            comments: "Dedicación exclusiva a tiempo completo",
          },
          {
            id: "ugp-2",
            positionTitle: "Especialista Administrativo y de Adquisiciones",
            tdrDnpDate: `${startYear}-04-15`,
            tdrDnpComments: "TDR aprobados por DNP",
            tdrPfoValidationDate: `${startYear}-04-19`,
            tdrPfoComments: "Validado por PFO GEF",
            evalCommitteeDate: `${startYear}-04-22`,
            evalCommitteeComments: "Comité técnico conformado",
            basesApprovedDate: `${startYear}-04-25`,
            basesApprovedComments: "Aprobadas sin observaciones",
            callPublishedDate: `${startYear}-04-28`,
            callPublishedComments: "Convocatoria pública 15 días calendario",
            evalReportDate: `${startYear}-05-21`,
            evalReportComments: "Evaluación curricular y entrevista completada",
            resultsPublishedDate: `${startYear}-05-23`,
            resultsPublishedComments: "Publicado en portal",
            contractingEntity: agency,
            contractNumberAndDate: `CTR-UGP-002-${startYear} (${startYear}-05-28)`,
            contractedPerson: "Econ. Patricia Morales Wong",
            contractStartDate: `${startYear}-06-01`,
            contractEndDate: `${startYear + 2}-05-31`,
            comments: "Responsable de seguimiento PAC y reportes trimestrales",
          },
        ],
    goodsAndServices: isDesign
      ? []
      : [
          {
            id: "gs-1",
            serviceType: "Consultoría",
            serviceName: "Elaboración de línea base técnica y mapeo de actores territoriales",
            tdrDnpDate: `${startYear}-06-10`,
            tdrViceministry: "VMDERN",
            tdrViceministryDate: `${startYear}-06-14`,
            tdrOgcaiDate: `${startYear}-06-18`,
            supervisionUnit: direction,
            supervisorName: "Ing. Carmen Rosa Benítez",
            supervisorRole: "Especialista Sectorial MINAM",
            evalCommitteeDate: `${startYear}-06-22`,
            basesApprovedDate: `${startYear}-06-25`,
            callPublishedDate: `${startYear}-06-28`,
            evalReportDate: `${startYear}-07-18`,
            resultsPublishedDate: `${startYear}-07-20`,
            contractingEntity: agency,
            contractDoc: `OS-CONS-004-${startYear}`,
            contractedSupplier: "Consorcio Ambiental Andino S.A.C.",
            contractStartDate: `${startYear}-08-01`,
            contractEndDate: `${startYear}-11-30`,
            serviceLocation: project.region || "Lima y regiones de intervención",
            modality: "Híbrido",
            deliverables: [
              {
                number: 1,
                description: "Plan de trabajo y metodología participativa",
                deadline: `${startYear}-08-20`,
                approvedBy: directorName,
                approvalDate: `${startYear}-08-24`,
                approvalDoc: `INF-CONF-001-${startYear}`,
                digitalSignatureVerification: `${directorName} | ${startYear}-08-24 16:42:18`,
                paymentRequestedBy: "Lic. Miguel Ángel Vásquez",
                paymentRequestDate: `${startYear}-08-25`,
                paymentRequestDoc: `SOL-PAG-001-${startYear}`,
                amount: "US$ 12,000.00",
                paymentSignatureVerification: `Econ. Patricia Morales | ${startYear}-08-26 11:15:04`,
                paymentStatus: "Pagado",
              },
              {
                number: 2,
                description: "Informe final de línea base, cartografía GIS y actores clave",
                deadline: `${startYear}-11-25`,
                approvedBy: directorName,
                approvalDate: `${startYear}-11-29`,
                approvalDoc: `INF-CONF-002-${startYear}`,
                digitalSignatureVerification: `${directorName} | ${startYear}-11-29 17:08:52`,
                paymentRequestedBy: "Lic. Miguel Ángel Vásquez",
                paymentRequestDate: `${startYear}-11-30`,
                paymentRequestDoc: `SOL-PAG-002-${startYear}`,
                amount: "US$ 28,000.00",
                paymentSignatureVerification: `Econ. Patricia Morales | ${startYear}-12-01 09:34:27`,
                paymentStatus: "Pagado",
              },
            ],
            receiptType: "Factura",
            sunatValidation: "Comprobantes F001-00241 y F001-00289 validados en Portal SUNAT",
            custodyUnit: `${direction} / Archivo Central OGCAI`,
            comments: "Entregables cargados al repositorio documental",
          },
        ],
    inceptionWorkshop: [
      { aspect: "TDR del consultor o facilitador", date: isDesign ? "Pendiente" : `${startYear}-06-05`, comment: "Aprobado por UGP y DNP" },
      { aspect: "Documentos de selección y contratación del consultor o facilitador", date: isDesign ? "Pendiente" : `${startYear}-06-25`, comment: "Orden de servicio emitida" },
      { aspect: "Programación del taller (Agenda, Lugar, Fecha(s), Modalidad)", date: isDesign ? "Pendiente" : `${startYear}-07-15`, comment: "Lima / Modalidad Híbrida (2 días)" },
      { aspect: "Entidad organizadora", date: isDesign ? "Pendiente" : `${startYear}-07-15`, comment: `MINAM (${direction}) con apoyo de ${agency}` },
      { aspect: "Invitaciones, confirmaciones y lista de participantes", date: isDesign ? "Pendiente" : `${startYear}-07-16`, comment: "68 participantes registrados (48% mujeres)" },
      { aspect: "Documentación logística: local, alimentación, traslados y materiales", date: isDesign ? "Pendiente" : `${startYear}-07-18`, comment: "Rendición completa archivada" },
      { aspect: "Presupuesto, gastos y comprobantes de pago", date: isDesign ? "Pendiente" : `${startYear}-07-25`, comment: "US$ 14,500.00 ejecutados y conciliados" },
      { aspect: "Registro fotográfico y/o audiovisual", date: isDesign ? "Pendiente" : `${startYear}-07-16`, comment: "Repositorio multimedia en carpeta compartida OGCAI" },
      { aspect: "Memoria del taller", date: isDesign ? "Pendiente" : `${startYear}-08-02`, comment: "Acuerdos y aportes técnicos sistematizados" },
      { aspect: "Informe del taller de inicio", date: isDesign ? "Pendiente" : `${startYear}-08-10`, comment: "Validado por Comité Directivo y remitido al FMAM" },
      { aspect: "Ajustes acordados (copia en control integrado de cambios)", date: "N/A", comment: "Sin modificaciones estructurales requeridas en inicio" },
    ],
    monitoring: {
      pir: {
        durationYears,
        pirPeriod: `Julio ${startYear - 1} – Junio ${startYear}`,
        actualExecutionStart: isDesign ? "Pendiente" : `${startYear}-06-01`,
        firstDisbursement: isDesign ? "Pendiente" : `${startYear}-06-18 (Transferencia confirmada)`,
        mtrPlannedDate: `${startYear + 2}-06-30`,
        mtrActualDateAndReport: isClosure ? `${startYear + 2}-07-15 (Informe MTR aprobado)` : "Programado según cronograma",
        operationalCompletionPlanned: project.end || `${startYear + 4}-06-30`,
        operationalCompletionActual: isClosure ? project.end : "En ejecución",
        closurePlanned: `${startYear + 4}-12-30`,
        closureReport: isClosure ? "Informe final de cierre en revisión" : "Pendiente de cierre",
        terminalEvaluation: isClosure ? `${startYear + 4}-10-15 (Documento TE final)` : "Programada al finalizar ejecución operativa",
        pirDocuments: createPirPeriods(startYear, durationYears).map((p, index) => index === 0 && durationYears > 1
          ? { ...p, date: isDesign ? "Pendiente" : `${startYear}-07-20`, summary: "Calificación general: Satisfactorio (S)" }
          : index === 1 && durationYears > 2
            ? { ...p, date: isClosure ? `${startYear + 1}-07-22` : "Programado", summary: isClosure ? "Calificación general: Satisfactorio (S)" : "En preparación" }
            : p),
      },
      quarterlyFinancial: [
        { reportLabel: "Reporte financiero 1", periodReported: `Q3 ${startYear}`, agencySubmissionDate: isDesign ? "Pendiente" : `${startYear}-10-15`, submissionDoc: `OF-MINAM-OGCAI-312-${startYear}` },
        { reportLabel: "Reporte financiero 2", periodReported: `Q4 ${startYear}`, agencySubmissionDate: isDesign ? "Pendiente" : `${startYear + 1}-01-18`, submissionDoc: `OF-MINAM-OGCAI-024-${startYear + 1}` },
        { reportLabel: "Reporte financiero 3", periodReported: `Q1 ${startYear + 1}`, agencySubmissionDate: isDesign ? "Pendiente" : `${startYear + 1}-04-16`, submissionDoc: `OF-MINAM-OGCAI-145-${startYear + 1}` },
        { reportLabel: "Reporte financiero 4", periodReported: `Q2 ${startYear + 1}`, agencySubmissionDate: isDesign ? "Pendiente" : `${startYear + 1}-07-15`, submissionDoc: `OF-MINAM-OGCAI-260-${startYear + 1}` },
      ],
      quarterlyPhysicalFinancial: [
        {
          source: "UO",
          reportLabel: "Reporte de ejecución trimestral 1 - UO",
          periodReported: `Q3 ${startYear}`,
          issuesAndActions: "Retraso inicial en habilitación de cuentas; subsanado con coordinación MEF.",
          alertsRequiringAttention: "Ninguna pendiente.",
        },
        {
          source: "UO",
          reportLabel: "Reporte de ejecución trimestral 2 - UO",
          periodReported: `Q4 ${startYear}`,
          issuesAndActions: "Ajuste estacional de visitas de campo por lluvias en zona amazónica.",
          alertsRequiringAttention: "Seguimiento a TDR de consultorías del POA Año 2.",
        },
        {
          source: "OGCAI",
          reportLabel: "Informe consolidado OGCAI 1",
          periodReported: `Semestre II ${startYear}`,
          issuesAndActions: "Ejecución física 18% / Ejecución financiera 16% acorde a curva S.",
          alertsRequiringAttention: "Mantener ritmo de certificaciones presupuestales.",
        },
      ],
      mtr: [
        { milestone: "TDR del evaluador externo", dateOrStatus: isClosure ? `${startYear + 2}-02-10` : "Programado", comments: "Formato estándar FMAM" },
        { milestone: "Evaluador contratado", dateOrStatus: isClosure ? `${startYear + 2}-03-20` : "Programado", comments: "Consultor internacional independiente" },
        { milestone: "Plan de trabajo y cronograma", dateOrStatus: isClosure ? `${startYear + 2}-04-05` : "Programado", comments: "Validado por UGP y OGCAI" },
        { milestone: "Programación de entrevistas y visitas de campo", dateOrStatus: isClosure ? `${startYear + 2}-04-25` : "Programado", comments: "Incluye actores locales e indígenas" },
        { milestone: "Borrador de informe final", dateOrStatus: isClosure ? `${startYear + 2}-06-10` : "Programado", comments: "Remitido para comentarios sectoriales" },
        { milestone: "Reunión de presentación y recepción de comentarios", dateOrStatus: isClosure ? `${startYear + 2}-06-22` : "Programado", comments: "Con Comité Directivo" },
        { milestone: "Informe final MTR", dateOrStatus: isClosure ? `${startYear + 2}-07-15` : "Programado", comments: "Respuesta gerencial (Management Response) registrada" },
      ],
      terminalEvaluation: [
        { milestone: "TDR del evaluador externo", dateOrStatus: isClosure ? `${startYear + 4}-05-12` : "Pendiente", comments: "6 meses previos al cierre operativo" },
        { milestone: "Evaluador contratado", dateOrStatus: isClosure ? `${startYear + 4}-06-20` : "Pendiente", comments: "Selección independiente por Agencia Implementadora" },
        { milestone: "Plan de trabajo y cronograma", dateOrStatus: isClosure ? `${startYear + 4}-07-02` : "Pendiente", comments: "Aprobado en reunión de arranque TE" },
        { milestone: "Programación de entrevistas y visitas de campo", dateOrStatus: isClosure ? `${startYear + 4}-07-20` : "Pendiente", comments: "Verificación de sostenibilidad" },
        { milestone: "Borrador de informe final", dateOrStatus: isClosure ? `${startYear + 4}-09-05` : "Pendiente", comments: "Revisión conjunta MINAM / OGCAI" },
        { milestone: "Reunión de presentación y recepción de comentarios", dateOrStatus: isClosure ? `${startYear + 4}-09-18` : "Pendiente", comments: "Taller de cierre técnico" },
        { milestone: "Informe final TE", dateOrStatus: isClosure ? `${startYear + 4}-10-15` : "Pendiente", comments: "Remitido a IEO del FMAM" },
      ],
    },
    communications: [
      { document: "Plan de comunicaciones", comments: isDesign ? "En elaboración" : `Aprobado (${startYear}-07-10)` },
      { document: "Documento de validación u opinión favorable de la OCII", comments: isDesign ? "Pendiente" : `Memorando OCII-MINAM favorable (${startYear}-07-08)` },
      { document: "Reportes de verificación del cumplimiento de la identidad visual (Reportes 1, 2 y 3)", comments: isDesign ? "Sin reportes aún" : "Reporte 1 verificado con uso correcto de logos Perú / MINAM / FMAM" },
    ],
    riskManagement: {
      planApprovalDate: isDesign ? "Pendiente" : `${startYear}-06-15`,
      mainRisksSummary:
        "1) Eventos climáticos extremos en zonas de intervención amazónica y andina; 2) Rotación de autoridades subnacionales tras elecciones regionales; 3) Demoras en procesos administrativos de adquisición.",
      riskResponsesSummary:
        "1) Reprogramación flexible de calendarios de campo; 2) Mesas técnicas permanentes con equipos de planta de GORE; 3) Seguimiento quincenal al PAC entre UGP, OGCAI y Agencia Implementadora.",
    },
    knowledgeManagement: {
      planApprovalDate: isDesign ? "Pendiente" : `${startYear}-08-05`,
      lessonsLearnedSummary:
        "La articulación temprana con comunidades nativas y direcciones regionales agrarias/ambientales acelera la adopción de acuerdos de conservación.",
      systematizationDoc: isClosure ? `SYS-MINAM-${project.id}.pdf` : "En elaboración durante ejecución de Componente 3",
      exitStrategy: "Transferencia de capacidades y plataformas de monitoreo a Unidades Ejecutoras regionales y GORE.",
      minamSustainabilityCommitments: `Incorporación de indicadores de seguimiento dentro del PEI/POI de ${direction} y ${execEntity}.`,
      siniaLink: `https://sinia.minam.gob.pe/proyectos/${project.id.toLowerCase()}`,
    },
    closure: {
      items: [
        { aspect: "Acta del Comité Directivo que aprueba el inicio del proceso de cierre administrativo y financiero", comments: isClosure ? "Acta CD-CIERRE-01 aprobada" : "Pendiente de culminación operativa" },
        { aspect: "Informe final del uso de los recursos GEF", comments: isClosure ? "Conciliación al 99.4% de ejecución" : "En ejecución" },
        { aspect: "Documento con información del acervo documentario entregado y verificado", comments: isClosure ? "Acta de entrega a Archivo Central MINAM" : "En actualización continua" },
        { aspect: "Inventario detallado de bienes adquiridos con recursos del proyecto", comments: isClosure ? "42 bienes patrimoniales inventariados" : "Registro patrimonial activo en UGP" },
        { aspect: "Documentación de transferencia de bienes (actas, acuerdos y entidad destinataria)", comments: isClosure ? `Transferido a ${execEntity} y GORE` : "Pendiente de etapa de cierre" },
        { aspect: "Comunicación formal de la Agencia implementadora al FMAM del cierre del proyecto", comments: isClosure ? `Nota oficial remitida por ${agency}` : "Pendiente" },
        { aspect: "Fecha oficial de cierre comunicada por el FMAM / publicada en su portal", comments: isClosure ? project.end : "Pendiente" },
      ],
      operationalCompletionReport: isClosure ? `INF-FIN-OP-${project.id}` : "Pendiente",
      operationalCompletionApprovalDoc: isClosure ? `ACTA-CD-FIN-${project.id}` : "Pendiente",
      closureStartApprovalDate: isClosure ? project.end : "Pendiente",
      gefClosureNoticeDate: isClosure ? `${startYear + 4}-11-15` : "Pendiente",
      officialGefClosureDate: isClosure ? `${startYear + 4}-12-30` : "Pendiente",
    },
    alerts: [
      {
        id: "al-1",
        number: 1,
        alertDescription: isDesign
          ? "Pendiente recepción formal de Carta CEO Endorsement para habilitación de convenios."
          : "Próxima remisión de Reporte Trimestral consolidado a la Agencia Implementadora.",
        requiredAction: isDesign
          ? "Seguimiento con Punto Focal Operativo GEF ante Secretaría FMAM."
          : "Validar avance financiero de la UO y emitir oficio de remisión OGCAI.",
        responsible: "Especialista OGCAI / Coordinador UGP",
        deadline: `${startYear + 1}-10-30`,
        status: isClosure ? "Atendido" : "Pendiente",
      },
      {
        id: "al-2",
        number: 2,
        alertDescription: "Verificación de identidad visual OCII en materiales de talleres regionales.",
        requiredAction: "Adjuntar evidencia del Reporte de verificación N° 2.",
        responsible: "Especialista en Comunicaciones UGP",
        deadline: `${startYear + 1}-11-15`,
        status: isDesign ? "N/A" : "En proceso",
      },
    ],
    validation: {
      preparedBy: "Ing. Carmen Rosa Benítez",
      preparedRole: "Especialista en Seguimiento de Proyectos — OGCAI",
      preparedDate: new Date().toISOString().slice(0, 10),
      reviewedBy: directorName,
      reviewedRole: "Director Nacional del Proyecto / Jefatura OGCAI",
      reviewedDate: new Date().toISOString().slice(0, 10),
      approvalSignature: "Pendiente de firma física / digital",
      auditTrail: [
        {
          timestamp: `${startYear}-06-01 09:15:00`,
          user: "Ing. Carmen Rosa Benítez",
          role: "Especialista OGCAI",
          section: "I–IV. Marco Base y Gobernanza",
          action: "Apertura inicial de ficha de seguimiento operativo con datos del PRODOC y Sesión N° 1 del Comité Directivo.",
        },
        {
          timestamp: `${startYear + 1}-04-10 15:40:12`,
          user: "Lic. Miguel Ángel Vásquez",
          role: "Coordinador UGP",
          section: "V. Control Integrado de Cambios",
          action: "Registro de implementación y verificación del Control de Cambio N° 1.",
        },
      ],
    },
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

