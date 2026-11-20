import React from "react";
import { ArrowLeft, Printer, FileSpreadsheet, Building2 } from "lucide-react";
import type { Project } from "../domain/Project";
import { formatGefCycleWithPeriod } from "../domain/GefPhases";

interface ProposalBudgetViewProps {
  project: Project;
  onBack: () => void;
}

export const ProposalBudgetView: React.FC<ProposalBudgetViewProps> = ({
  project,
  onBack,
}) => {
  const finance = project.finance || {
    donationUSD: project.amountUSD || 4500000,
    ppgUSD: 150000,
    feeUSD: Math.round((project.amountUSD || 4500000) * 0.09),
    cofinancingUSD: (project.amountUSD || 4500000) * 2.5,
    peruBudgetUSD: project.amountUSD || 4500000,
  };

  const donation = finance.donationUSD || project.amountUSD || 4500000;
  const ppg = finance.ppgUSD || 150000;
  const fee = finance.feeUSD || Math.round(donation * 0.09);
  const cofin = finance.cofinancingUSD || donation * 2.5;
  const total = donation + ppg + fee + cofin;

  const formatUSD = (n: number) => {
    return Math.round(n).toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  // Desglose de Rubros de Gasto estándar GEF / APEC
  const budgetItems = [
    {
      category: "Personal Técnico y Consultorías (Direct Labour)",
      detail: "Coordinador de proyecto, especialistas técnicos UGP, asistentes temáticos y consultores clave.",
      gefRatio: 0.32,
      cofinRatio: 0.28,
    },
    {
      category: "Honorarios de Especialistas y Asesores (Speaker's / Expert Honorarium)",
      detail: "Asesorías especializadas para elaboración de diagnósticos, líneas base y marco normativo.",
      gefRatio: 0.12,
      cofinRatio: 0.10,
    },
    {
      category: "Viajes y Pasajes para Misiones de Campo (Travel - Specialists & Supervision)",
      detail: "Misiones de monitoreo, supervisión técnica de campo OGCAI-MINAM y evaluación de avances.",
      gefRatio: 0.11,
      cofinRatio: 0.08,
    },
    {
      category: "Viáticos y Gastos Locales de Participantes (Travel - Local Communities)",
      detail: "Movilidad, alojamiento y alimentación de líderes comunales y autoridades regionales.",
      gefRatio: 0.09,
      cofinRatio: 0.07,
    },
    {
      category: "Costos de Eventos, Talleres y Logística (Project Event Costs, Hosting)",
      detail: "Salas de reuniones, talleres participativos multiactor, traducción intercultural y hosting.",
      gefRatio: 0.10,
      cofinRatio: 0.12,
    },
    {
      category: "Publicaciones, Sistematización y Difusión (Publication / Distribution)",
      detail: "Edición de informes, guías técnicas, materiales bilingües y plataforma de gestión del conocimiento.",
      gefRatio: 0.05,
      cofinRatio: 0.06,
    },
    {
      category: "Equipamiento Especializado y Bienes de Capital (Specialized Equipment)",
      detail: "Equipos de campo, drones de monitoreo satelital, instrumental de muestreo y puestos de control.",
      gefRatio: 0.14,
      cofinRatio: 0.20,
    },
    {
      category: "Otros Gastos Operativos y Administrativos UGP (Other Operational Costs)",
      detail: "Auditorías independientes, servicios generales, software especializado y soporte administrativo.",
      gefRatio: 0.07,
      cofinRatio: 0.09,
    },
  ];

  // Cronograma multianual estimado de desembolsos (desembolsos a ejecutarse en años 1 a 5)
  const disbursalSchedule = [
    {
      source: "Donación Neta GEF (USD)",
      entity: `${project.agency} / Fondo GEF`,
      y1: donation * 0.18,
      y2: donation * 0.32,
      y3: donation * 0.28,
      y4: donation * 0.15,
      y5: donation * 0.07,
      total: donation,
    },
    {
      source: "Subvención de Preparación (PPG) (USD)",
      entity: "GEF Secretariat / Donación",
      y1: ppg,
      y2: 0,
      y3: 0,
      y4: 0,
      y5: 0,
      total: ppg,
    },
    {
      source: "Tarifa / Fee de Agencia Implementadora (USD)",
      entity: project.agency,
      y1: fee * 0.35,
      y2: fee * 0.25,
      y3: fee * 0.20,
      y4: fee * 0.12,
      y5: fee * 0.08,
      total: fee,
    },
    {
      source: "Cofinanciamiento / Contrapartida Nacional (USD)",
      entity: "MINAM / Aliados Estratégicos",
      y1: cofin * 0.18,
      y2: cofin * 0.30,
      y3: cofin * 0.28,
      y4: cofin * 0.16,
      y5: cofin * 0.08,
      total: cofin,
    },
  ];

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    const csvContent =
      "data:text/csv;charset=utf-8," +
      `REPORTE OFICIAL DE PRESUPUESTO - PROPOSAL BUDGET FORM\n` +
      `Proyecto:,[${project.id}] ${project.name}\n` +
      `Ciclo GEF:,${formatGefCycleWithPeriod(project.gefPhase)}\n` +
      `Agencia Implementadora:,${project.agency}\n` +
      `Entidad Ejecutora:,${project.entity}\n\n` +
      `RUBRO DE GASTO,FINANCIAMIENTO GEF (USD),COFINANCIAMIENTO (USD),TOTAL COMBINADO (USD),DETALLE / NOTAS\n` +
      budgetItems
        .map(
          (b) =>
            `"${b.category}",${(donation * b.gefRatio).toFixed(2)},${(cofin * b.cofinRatio).toFixed(2)},${(donation * b.gefRatio + cofin * b.cofinRatio).toFixed(2)},"${b.detail}"`
        )
        .join("\n") +
      `\n"TOTAL CONSOLIDADO",${donation.toFixed(2)},${cofin.toFixed(2)},${(donation + cofin).toFixed(2)},"Asignación aprobada por el GEF y contrapartida nacional"\n\n` +
      `CRONOGRAMA ESTIMADO DE DESEMBOLSOS\n` +
      `Fuente Financiera,Año 1,Año 2,Año 3,Año 4,Año 5,Total USD\n` +
      disbursalSchedule
        .map(
          (s) =>
            `"${s.source}",${s.y1.toFixed(2)},${s.y2.toFixed(2)},${s.y3.toFixed(2)},${s.y4.toFixed(2)},${s.y5.toFixed(2)},${s.total.toFixed(2)}`
        )
        .join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Formulario_Presupuestal_${project.id}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div style={{ width: "100%", marginTop: "12px" }}>
      {/* Barra de Acciones Superior Estilo APEC */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "12px",
          paddingBottom: "8px",
          borderBottom: "1px solid #c2ded0",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onBack}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "5px 12px",
              fontSize: "12px",
              fontWeight: 600,
              background: "#ffffff",
              border: "1px solid #005a36",
              color: "#005a36",
              borderRadius: "3px",
              cursor: "pointer",
            }}
          >
            <ArrowLeft size={13} />
            <span>Volver a la Propuesta / Ficha Técnica</span>
          </button>
          <span style={{ fontSize: "12px", color: "#64748b" }}>
            (Retornar al documento general del proyecto)
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleExportCSV}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "5px",
              padding: "5px 10px",
              fontSize: "11.5px",
            }}
            title="Descargar presupuesto estructurado en formato CSV / Excel"
          >
            <FileSpreadsheet size={13} color="#005a36" />
            <span>Exportar CSV</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handlePrint}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "5px",
              padding: "5px 10px",
              fontSize: "11.5px",
            }}
            title="Imprimir hoja presupuestal institucional"
          >
            <Printer size={13} color="#005a36" />
            <span>Imprimir</span>
          </button>
        </div>
      </div>

      {/* Título Institucional de la Ficha Presupuestal */}
      <div
        style={{
          background: "#f0f7f3",
          border: "1px solid #9bc2b1",
          borderLeft: "4px solid #005a36",
          padding: "8px 14px",
          marginBottom: "16px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div>
          <span
            style={{
              fontSize: "13px",
              fontWeight: 700,
              color: "#005a36",
              letterSpacing: "0.02em",
              textTransform: "uppercase",
            }}
          >
            Formulario Presupuestal Oficial (Proposal Budget Form)
          </span>
          <span style={{ marginLeft: "10px", fontSize: "12px", color: "#334155" }}>
            — Desglose estructurado de financiamiento y contrapartida nacional
          </span>
        </div>
        <div style={{ fontSize: "11.5px", color: "#005a36", fontWeight: 600 }}>
          <Building2 size={13} style={{ display: "inline", marginRight: "4px" }} />
          Punto Focal Operativo GEF - MINAM / OGCAI
        </div>
      </div>

      {/* =========================================================================
          TABLA 1: DESGLOSE PRESUPUESTAL POR RUBROS (All Figures in USD)
          Idéntico al formato oficial APEC Proposal Budget Form
          ========================================================================= */}
      <div style={{ overflowX: "auto", marginBottom: "22px" }}>
        <table className="apec-doc-table" style={{ width: "100%", margin: 0 }}>
          <thead>
            <tr>
              <th
                style={{
                  width: "42%",
                  fontStyle: "italic",
                  textDecoration: "underline",
                  fontSize: "12px",
                  color: "#005a36",
                }}
              >
                All Figures in USD (Todos los montos en USD)
              </th>
              <th
                style={{
                  width: "16%",
                  textAlign: "right",
                  fontSize: "12px",
                  color: "#005a36",
                }}
              >
                Financiamiento GEF (USD)
              </th>
              <th
                style={{
                  width: "16%",
                  textAlign: "right",
                  fontSize: "12px",
                  color: "#005a36",
                }}
              >
                Cofinanciamiento (USD)
              </th>
              <th
                style={{
                  width: "26%",
                  fontSize: "12px",
                  color: "#005a36",
                }}
              >
                Notas / Desglose de Cálculo
              </th>
            </tr>
          </thead>
          <tbody>
            {budgetItems.map((item, index) => {
              const gefVal = donation * item.gefRatio;
              const cofinVal = cofin * item.cofinRatio;
              return (
                <tr key={index} style={{ background: index % 2 === 0 ? "#ffffff" : "#fbfdfc" }}>
                  <td style={{ padding: "6px 10px", fontSize: "12px", color: "#1e293b", fontWeight: 500 }}>
                    {item.category}
                  </td>
                  <td
                    style={{
                      padding: "6px 10px",
                      textAlign: "right",
                      fontFamily: "var(--font-mono, monospace)",
                      fontSize: "12px",
                      color: "#0f172a",
                    }}
                  >
                    {formatUSD(gefVal)}
                  </td>
                  <td
                    style={{
                      padding: "6px 10px",
                      textAlign: "right",
                      fontFamily: "var(--font-mono, monospace)",
                      fontSize: "12px",
                      color: "#0f172a",
                    }}
                  >
                    {formatUSD(cofinVal)}
                  </td>
                  <td style={{ padding: "6px 10px", fontSize: "11px", color: "#475569" }}>
                    {item.detail}
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr
              style={{
                background: "#e8f4ed",
                borderTop: "2px solid #005a36",
                fontWeight: 700,
              }}
            >
              <td style={{ padding: "8px 10px", fontSize: "12.5px", color: "#005a36" }}>
                Total Presupuesto de Ejecución
              </td>
              <td
                style={{
                  padding: "8px 10px",
                  textAlign: "right",
                  fontFamily: "var(--font-mono, monospace)",
                  fontSize: "12.5px",
                  color: "#005a36",
                }}
              >
                {formatUSD(donation)}
              </td>
              <td
                style={{
                  padding: "8px 10px",
                  textAlign: "right",
                  fontFamily: "var(--font-mono, monospace)",
                  fontSize: "12.5px",
                  color: "#005a36",
                }}
              >
                {formatUSD(cofin)}
              </td>
              <td style={{ padding: "8px 10px", fontSize: "11px", color: "#005a36" }}>
                Total Combinado: <strong>US$ {formatUSD(donation + cofin)}</strong>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* =========================================================================
          TABLA 2: CRONOGRAMA MULTIANUAL ESTIMADO DE DESEMBOLSOS (Estimated Disbursal Schedule)
          Idéntico al formato oficial APEC (Estimated Disbursal Schedule over calendar years)
          ========================================================================= */}
      <div style={{ overflowX: "auto", marginBottom: "16px" }}>
        <table className="apec-doc-table" style={{ width: "100%", margin: 0 }}>
          <thead>
            <tr>
              <th
                style={{
                  width: "36%",
                  fontSize: "12px",
                  color: "#005a36",
                }}
              >
                <div>
                  <strong>Fondos GEF: Cronograma Estimado de Desembolsos</strong>
                </div>
                <div style={{ fontSize: "10.5px", fontStyle: "italic", fontWeight: 400, color: "#475569" }}>
                  (fondos a ejecutarse a lo largo del periodo plurianual de intervención)
                </div>
              </th>
              <th style={{ width: "11%", textAlign: "right", fontSize: "12px", color: "#005a36" }}>
                Año 1
              </th>
              <th style={{ width: "11%", textAlign: "right", fontSize: "12px", color: "#005a36" }}>
                Año 2
              </th>
              <th style={{ width: "11%", textAlign: "right", fontSize: "12px", color: "#005a36" }}>
                Año 3
              </th>
              <th style={{ width: "11%", textAlign: "right", fontSize: "12px", color: "#005a36" }}>
                Año 4
              </th>
              <th style={{ width: "10%", textAlign: "right", fontSize: "12px", color: "#005a36" }}>
                Año 5
              </th>
              <th style={{ width: "10%", textAlign: "right", fontSize: "12px", color: "#005a36" }}>
                Total (USD)
              </th>
            </tr>
          </thead>
          <tbody>
            {disbursalSchedule.map((row, index) => (
              <tr key={index} style={{ background: index % 2 === 0 ? "#ffffff" : "#fbfdfc" }}>
                <td style={{ padding: "6px 10px", fontSize: "12px", color: "#1e293b" }}>
                  <strong>{row.source}</strong>
                  <div style={{ fontSize: "10.5px", color: "#64748b" }}>Entidad: {row.entity}</div>
                </td>
                <td style={{ padding: "6px 10px", textAlign: "right", fontFamily: "var(--font-mono, monospace)", fontSize: "12px" }}>
                  {formatUSD(row.y1)}
                </td>
                <td style={{ padding: "6px 10px", textAlign: "right", fontFamily: "var(--font-mono, monospace)", fontSize: "12px" }}>
                  {formatUSD(row.y2)}
                </td>
                <td style={{ padding: "6px 10px", textAlign: "right", fontFamily: "var(--font-mono, monospace)", fontSize: "12px" }}>
                  {formatUSD(row.y3)}
                </td>
                <td style={{ padding: "6px 10px", textAlign: "right", fontFamily: "var(--font-mono, monospace)", fontSize: "12px" }}>
                  {formatUSD(row.y4)}
                </td>
                <td style={{ padding: "6px 10px", textAlign: "right", fontFamily: "var(--font-mono, monospace)", fontSize: "12px" }}>
                  {formatUSD(row.y5)}
                </td>
                <td
                  style={{
                    padding: "6px 10px",
                    textAlign: "right",
                    fontFamily: "var(--font-mono, monospace)",
                    fontSize: "12px",
                    fontWeight: 700,
                    color: "#005a36",
                  }}
                >
                  {formatUSD(row.total)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr
              style={{
                background: "#e8f4ed",
                borderTop: "2px solid #005a36",
                fontWeight: 700,
              }}
            >
              <td style={{ padding: "8px 10px", fontSize: "12px", color: "#005a36" }}>
                TOTAL DESEMBOLSOS CONSOLIDADOS
              </td>
              <td style={{ padding: "8px 10px", textAlign: "right", fontFamily: "var(--font-mono, monospace)", fontSize: "12px", color: "#005a36" }}>
                {formatUSD(disbursalSchedule.reduce((acc, r) => acc + r.y1, 0))}
              </td>
              <td style={{ padding: "8px 10px", textAlign: "right", fontFamily: "var(--font-mono, monospace)", fontSize: "12px", color: "#005a36" }}>
                {formatUSD(disbursalSchedule.reduce((acc, r) => acc + r.y2, 0))}
              </td>
              <td style={{ padding: "8px 10px", textAlign: "right", fontFamily: "var(--font-mono, monospace)", fontSize: "12px", color: "#005a36" }}>
                {formatUSD(disbursalSchedule.reduce((acc, r) => acc + r.y3, 0))}
              </td>
              <td style={{ padding: "8px 10px", textAlign: "right", fontFamily: "var(--font-mono, monospace)", fontSize: "12px", color: "#005a36" }}>
                {formatUSD(disbursalSchedule.reduce((acc, r) => acc + r.y4, 0))}
              </td>
              <td style={{ padding: "8px 10px", textAlign: "right", fontFamily: "var(--font-mono, monospace)", fontSize: "12px", color: "#005a36" }}>
                {formatUSD(disbursalSchedule.reduce((acc, r) => acc + r.y5, 0))}
              </td>
              <td
                style={{
                  padding: "8px 10px",
                  textAlign: "right",
                  fontFamily: "var(--font-mono, monospace)",
                  fontSize: "12.5px",
                  color: "#005a36",
                }}
              >
                {formatUSD(total)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Nota institucional y Botón inferior Back to Proposal */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "10px 14px",
          background: "#f8fafc",
          border: "1px solid #e2e8f0",
          borderRadius: "3px",
          marginTop: "14px",
        }}
      >
        <div style={{ fontSize: "11px", color: "#64748b", maxWidth: "75%" }}>
          * Las cifras corresponden a la formulación aprobada por el Consejo del GEF (CEO Endorsement) y sujeta a los convenios de donación suscritos con {project.agency}. El cofinanciamiento incluye compromisos en efectivo y valorizados en especie por el Estado Peruano.
        </div>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onBack}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            padding: "5px 14px",
            fontSize: "12px",
            fontWeight: 600,
            background: "#005a36",
            border: "1px solid #005a36",
            color: "#ffffff",
            borderRadius: "3px",
            cursor: "pointer",
          }}
        >
          <ArrowLeft size={13} />
          <span>Volver a la Propuesta</span>
        </button>
      </div>
    </div>
  );
};
