import React, { useMemo } from "react";
import { PieChart, X, Printer, Layers, Building2, FileSpreadsheet, CheckCircle2 } from "lucide-react";
import { useProjects } from "../../projects/application/ProjectsContext";

export const ExecutiveReportModal: React.FC = () => {
  const { isExecutiveReportOpen, closeExecutiveReport, visibleProjects } = useProjects();

  const stats = useMemo(() => {
    const total = visibleProjects.length;
    let totalUSD = 0;

    visibleProjects.forEach((p) => {
      const amt = p.amountUSD || (p.amount ? parseInt(p.amount.replace(/\D/g, ""), 10) : 0);
      totalUSD += amt;
    });

    const execProjects = visibleProjects.filter((p) => p.status === "Ejecución");
    const disenoProjects = visibleProjects.filter((p) => p.status === "Diseño");
    const cierreProjects = visibleProjects.filter((p) => p.status === "Cierre");

    const execRate = total > 0 ? Math.round((execProjects.length / total) * 100) : 0;
    const regions = new Set(visibleProjects.map((p) => p.region).filter(Boolean));

    // Agency money and counts map
    const agencyData: Record<string, { count: number; totalUSD: number }> = {};
    visibleProjects.forEach((p) => {
      const a = p.agency || "Otras";
      const amt = p.amountUSD || (p.amount ? parseInt(p.amount.replace(/\D/g, ""), 10) : 0);
      if (!agencyData[a]) {
        agencyData[a] = { count: 0, totalUSD: 0 };
      }
      agencyData[a].count += 1;
      agencyData[a].totalUSD += amt;
    });

    // Focal area money and counts map
    const focalData: Record<string, { count: number; totalUSD: number }> = {};
    visibleProjects.forEach((p) => {
      const f = p.focal || "Otras áreas";
      const amt = p.amountUSD || (p.amount ? parseInt(p.amount.replace(/\D/g, ""), 10) : 0);
      if (!focalData[f]) {
        focalData[f] = { count: 0, totalUSD: 0 };
      }
      focalData[f].count += 1;
      focalData[f].totalUSD += amt;
    });

    // Top projects sorted by budget
    const topProjects = [...visibleProjects].sort((a, b) => {
      const amtA = a.amountUSD || (a.amount ? parseInt(a.amount.replace(/\D/g, ""), 10) : 0);
      const amtB = b.amountUSD || (b.amount ? parseInt(b.amount.replace(/\D/g, ""), 10) : 0);
      return amtB - amtA;
    });

    return {
      total,
      totalUSD,
      totalUSDFormatted: `US$ ${(totalUSD / 1000000).toFixed(1)} M`,
      execCount: execProjects.length,
      disenoCount: disenoProjects.length,
      cierreCount: cierreProjects.length,
      execRate: `${execRate}%`,
      regionsCount: regions.size,
      agencyData,
      focalData,
      topProjects,
    };
  }, [visibleProjects]);

  if (!isExecutiveReportOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const today = new Date().toLocaleDateString("es-PE", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="modal-overlay" onClick={closeExecutiveReport}>
      <div
        className="modal-content print-executive-report"
        style={{ maxWidth: "900px", width: "95vw" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="modal-header">
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{ width: "36px", height: "36px", borderRadius: "8px", background: "#e8f5ee", display: "grid", placeItems: "center" }}>
              <PieChart size={20} color="#005a36" />
            </div>
            <div>
              <h3 style={{ fontSize: "17px", fontWeight: "800", color: "#0f172a" }}>
                Reporte Ejecutivo de Cartera de Cooperación Internacional
              </h3>
              <span style={{ fontSize: "12px", color: "#64748b" }}>
                Oficina General de Cooperación y Asuntos Internacionales — MINAM · Emisión: {today}
              </span>
            </div>
          </div>
          <button
            type="button"
            className="preview-close-btn"
            onClick={closeExecutiveReport}
            aria-label="Cerrar reporte"
          >
            <X size={18} />
          </button>
        </div>

        {/* KPI Summary Cards */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
            gap: "12px",
            marginBottom: "20px",
          }}
        >
          <div style={{ background: "#f8fafc", border: "1px solid #cbd5e1", borderLeft: "4px solid #005a36", padding: "14px", borderRadius: "8px" }}>
            <span style={{ fontSize: "11px", fontWeight: "700", color: "#64748b", textTransform: "uppercase" }}>Total Cartera Activa</span>
            <div style={{ fontSize: "24px", fontWeight: "800", color: "#005a36", marginTop: "2px" }}>{stats.total} proyectos</div>
            <span style={{ fontSize: "11px", color: "#64748b" }}>Iniciativas aprobadas y en diseño</span>
          </div>

          <div style={{ background: "#f8fafc", border: "1px solid #cbd5e1", borderLeft: "4px solid #0284c7", padding: "14px", borderRadius: "8px" }}>
            <span style={{ fontSize: "11px", fontWeight: "700", color: "#64748b", textTransform: "uppercase" }}>Financiamiento No Reembolsable</span>
            <div style={{ fontSize: "24px", fontWeight: "800", color: "#0284c7", marginTop: "2px" }}>{stats.totalUSDFormatted}</div>
            <span style={{ fontSize: "11px", color: "#64748b" }}>Fondos de donación exterior</span>
          </div>

          <div style={{ background: "#f8fafc", border: "1px solid #cbd5e1", borderLeft: "4px solid #16a34a", padding: "14px", borderRadius: "8px" }}>
            <span style={{ fontSize: "11px", fontWeight: "700", color: "#64748b", textTransform: "uppercase" }}>Tasa de Ejecución Activa</span>
            <div style={{ fontSize: "24px", fontWeight: "800", color: "#16a34a", marginTop: "2px" }}>{stats.execRate}</div>
            <span style={{ fontSize: "11px", color: "#64748b" }}>{stats.execCount} proyectos en campo</span>
          </div>

          <div style={{ background: "#f8fafc", border: "1px solid #cbd5e1", borderLeft: "4px solid #d97706", padding: "14px", borderRadius: "8px" }}>
            <span style={{ fontSize: "11px", fontWeight: "700", color: "#64748b", textTransform: "uppercase" }}>Departamentos Atendidos</span>
            <div style={{ fontSize: "24px", fontWeight: "800", color: "#d97706", marginTop: "2px" }}>{stats.regionsCount} regiones</div>
            <span style={{ fontSize: "11px", color: "#64748b" }}>Presencia territorial nacional</span>
          </div>
        </div>

        {/* Desglose Financiero por Agencias Cooperantes y Áreas Focales */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "20px" }}>
          {/* Desglose Financiero por Agencias */}
          <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "8px", padding: "16px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "14px" }}>
              <Building2 size={16} color="#005a36" />
              <h4 style={{ fontSize: "13.5px", fontWeight: "800", color: "#0f172a" }}>
                Presupuesto por Agencia Cooperante (US$)
              </h4>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {Object.entries(stats.agencyData).map(([agency, data]) => {
                const millions = (data.totalUSD / 1000000).toFixed(1);
                const pct = stats.totalUSD > 0 ? Math.round((data.totalUSD / stats.totalUSD) * 100) : 0;
                return (
                  <div key={agency}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", fontSize: "12.5px", marginBottom: "4px" }}>
                      <span><strong>{agency}</strong> <span style={{ fontSize: "11px", color: "#64748b" }}>({data.count} proyectos)</span></span>
                      <strong style={{ color: "#005a36" }}>US$ {millions} M ({pct}%)</strong>
                    </div>
                    <div style={{ height: "7px", background: "#f1f5f9", borderRadius: "4px", overflow: "hidden" }}>
                      <div style={{ height: "100%", background: "#005a36", width: `${pct}%`, borderRadius: "4px" }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Desglose Financiero por Áreas Focales GEF */}
          <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "8px", padding: "16px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "14px" }}>
              <Layers size={16} color="#0284c7" />
              <h4 style={{ fontSize: "13.5px", fontWeight: "800", color: "#0f172a" }}>
                Presupuesto por Área Focal GEF (US$)
              </h4>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {Object.entries(stats.focalData).map(([focal, data]) => {
                const millions = (data.totalUSD / 1000000).toFixed(1);
                const pct = stats.totalUSD > 0 ? Math.round((data.totalUSD / stats.totalUSD) * 100) : 0;
                return (
                  <div key={focal}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", fontSize: "12.5px", marginBottom: "4px" }}>
                      <span><strong>{focal}</strong> <span style={{ fontSize: "11px", color: "#64748b" }}>({data.count} proy.)</span></span>
                      <strong style={{ color: "#0284c7" }}>US$ {millions} M ({pct}%)</strong>
                    </div>
                    <div style={{ height: "7px", background: "#f1f5f9", borderRadius: "4px", overflow: "hidden" }}>
                      <div style={{ height: "100%", background: "#0284c7", width: `${pct}%`, borderRadius: "4px" }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Tabla Resumen de los Principales Proyectos de la Cartera */}
        <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "8px", padding: "16px", marginBottom: "20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <FileSpreadsheet size={16} color="#005a36" />
              <h4 style={{ fontSize: "13.5px", fontWeight: "800", color: "#0f172a" }}>
                Cartera Estratégica de Proyectos (Ordenada por Monto de Inversión)
              </h4>
            </div>
            <span style={{ fontSize: "11.5px", color: "#64748b" }}>
              {stats.topProjects.length} iniciativas registradas
            </span>
          </div>

          <div className="data-table-wrap" style={{ maxHeight: "300px", overflowY: "auto" }}>
            <table className="data-table" style={{ fontSize: "12px" }}>
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Nombre del Proyecto</th>
                  <th>Agencia</th>
                  <th>Región</th>
                  <th>Período</th>
                  <th>Estado</th>
                  <th style={{ textAlign: "right" }}>Presupuesto Estimado</th>
                </tr>
              </thead>
              <tbody>
                {stats.topProjects.map((p) => {
                  const statusClass = p.status.toLowerCase().replace(/ó/g, "o");
                  return (
                    <tr key={p.id}>
                      <td style={{ fontFamily: "var(--font-mono)", fontWeight: "700", color: "#334155" }}>
                        {p.id}
                      </td>
                      <td>
                        <strong style={{ color: "#0f172a" }}>{p.name}</strong>
                      </td>
                      <td>{p.agency}</td>
                      <td>{p.region || "Multiregional"}</td>
                      <td style={{ fontSize: "11px", color: "#64748b", whiteSpace: "nowrap" }}>
                        {p.start ? `${p.start.slice(0, 4)} - ${p.end ? p.end.slice(0, 4) : ""}` : p.year}
                      </td>
                      <td>
                        <span className={`status-pill ${statusClass}`} style={{ fontSize: "10.5px", padding: "2px 7px" }}>
                          {p.status}
                        </span>
                      </td>
                      <td style={{ textAlign: "right", fontWeight: "800", color: "#005a36", whiteSpace: "nowrap" }}>
                        {p.amount}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer Actions */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid #e2e8f0", paddingTop: "14px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "11px", color: "#94a3b8" }}>
            <CheckCircle2 size={13} color="#16a34a" />
            <span>Datos consolidados oficialmente para toma de decisiones y reportes a Alta Dirección</span>
          </div>

          <div style={{ display: "flex", gap: "10px" }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={closeExecutiveReport}
            >
              Cerrar
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handlePrint}
            >
              <Printer size={13} />
              <span>Imprimir / Exportar Reporte Ejecutivo</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
