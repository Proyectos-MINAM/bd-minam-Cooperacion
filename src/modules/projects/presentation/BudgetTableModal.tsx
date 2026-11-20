import React from "react";
import { X, DollarSign, Printer, FileSpreadsheet } from "lucide-react";
import type { Project } from "../domain/Project";

interface BudgetTableModalProps {
  project: Project;
  isOpen: boolean;
  onClose: () => void;
}

export const BudgetTableModal: React.FC<BudgetTableModalProps> = ({
  project,
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  const finance = project.finance || {
    donationUSD: project.amountUSD || 4000000,
    ppgUSD: 150000,
    feeUSD: 320000,
    cofinancingUSD: (project.amountUSD || 4000000) * 2.5,
    peruBudgetUSD: project.amountUSD || 4000000,
  };

  const donation = finance.donationUSD;
  const ppg = finance.ppgUSD || 150000;
  const fee = finance.feeUSD || 320000;
  const cofin = finance.cofinancingUSD || donation * 2.5;
  const total = donation + ppg + fee + cofin;

  const formatUSD = (n: number) => {
    return "US$ " + Math.round(n).toLocaleString("es-PE");
  };

  // Multi-year distribution (simulated standard distribution 20%, 35%, 30%, 15%)
  const y1 = donation * 0.2;
  const y2 = donation * 0.35;
  const y3 = donation * 0.3;
  const y4 = donation * 0.15;

  const cofinY1 = cofin * 0.2;
  const cofinY2 = cofin * 0.35;
  const cofinY3 = cofin * 0.3;
  const cofinY4 = cofin * 0.15;

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    const csvContent =
      "data:text/csv;charset=utf-8," +
      `Rubro Presupuestal,Fuente Financiera,Año 1,Año 2,Año 3,Año 4,Total USD\n` +
      `"Donación Neta no Reembolsable","${project.agency}",${y1},${y2},${y3},${y4},${donation}\n` +
      `"Subvención Preparación (PPG)","${project.agency}",${ppg},0,0,0,${ppg}\n` +
      `"Fee de Agencia Cooperante","${project.agency}",${fee * 0.4},${fee * 0.3},${fee * 0.2},${fee * 0.1},${fee}\n` +
      `"Cofinanciamiento / Contrapartida","MINAM / Perú",${cofinY1},${cofinY2},${cofinY3},${cofinY4},${cofin}\n` +
      `"TOTAL GENERAL DEL PROYECTO","Consolidado",${y1 + ppg + fee * 0.4 + cofinY1},${y2 + fee * 0.3 + cofinY2},${y3 + fee * 0.2 + cofinY3},${y4 + fee * 0.1 + cofinY4},${total}\n`;

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Tabla_Presupuestal_${project.id}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        style={{ maxWidth: "920px", width: "95%" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "6px",
                background: "#e8f5ee",
                color: "#005a36",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <DollarSign size={20} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: "16px", color: "#0f172a" }}>
                Tabla Presupuestal Detallada (Budget Table)
              </h3>
              <p style={{ margin: "2px 0 0 0", fontSize: "12px", color: "#64748b" }}>
                [{project.id}] {project.name}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="preview-close-btn"
            onClick={onClose}
            aria-label="Cerrar modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Action Toolbar inside Modal */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "10px 16px",
            background: "#f8fafc",
            borderBottom: "1px solid #e2e8f0",
            fontSize: "12px",
          }}
        >
          <div style={{ color: "#475569" }}>
            <span>Moneda de Registro: <strong>Dólares Americanos (USD)</strong></span>
            <span style={{ margin: "0 8px" }}>·</span>
            <span>Agencia Administradora: <strong>{project.agency}</strong></span>
          </div>

          <div style={{ display: "flex", gap: "8px" }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleExportCSV}
              style={{ fontSize: "11px", padding: "4px 9px" }}
            >
              <FileSpreadsheet size={13} />
              <span>Exportar CSV</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handlePrint}
              style={{ fontSize: "11px", padding: "4px 9px" }}
            >
              <Printer size={13} />
              <span>Imprimir</span>
            </button>
          </div>
        </div>

        {/* Budget Breakdown Table */}
        <div style={{ padding: "18px", overflowX: "auto" }}>
          <table className="apec-data-table" style={{ margin: 0 }}>
            <thead>
              <tr>
                <th style={{ background: "#005a36", color: "#ffffff", padding: "8px 12px", fontSize: "12px" }}>
                  Rubro / Componente
                </th>
                <th style={{ background: "#005a36", color: "#ffffff", padding: "8px 12px", fontSize: "12px" }}>
                  Fuente de Fondos
                </th>
                <th style={{ background: "#005a36", color: "#ffffff", padding: "8px 12px", fontSize: "12px", textAlign: "right" }}>
                  Año 1
                </th>
                <th style={{ background: "#005a36", color: "#ffffff", padding: "8px 12px", fontSize: "12px", textAlign: "right" }}>
                  Año 2
                </th>
                <th style={{ background: "#005a36", color: "#ffffff", padding: "8px 12px", fontSize: "12px", textAlign: "right" }}>
                  Año 3
                </th>
                <th style={{ background: "#005a36", color: "#ffffff", padding: "8px 12px", fontSize: "12px", textAlign: "right" }}>
                  Año 4
                </th>
                <th style={{ background: "#003b22", color: "#ffffff", padding: "8px 12px", fontSize: "12px", textAlign: "right" }}>
                  Total (US$)
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ fontWeight: "700", color: "#1e293b", padding: "8px 12px", border: "1px solid #cbd5e1" }}>
                  1. Donación Neta de Proyecto
                </td>
                <td style={{ padding: "8px 12px", border: "1px solid #cbd5e1" }}>{project.agency} / Fondo GEF</td>
                <td style={{ textAlign: "right", padding: "8px 12px", border: "1px solid #cbd5e1" }}>{formatUSD(y1)}</td>
                <td style={{ textAlign: "right", padding: "8px 12px", border: "1px solid #cbd5e1" }}>{formatUSD(y2)}</td>
                <td style={{ textAlign: "right", padding: "8px 12px", border: "1px solid #cbd5e1" }}>{formatUSD(y3)}</td>
                <td style={{ textAlign: "right", padding: "8px 12px", border: "1px solid #cbd5e1" }}>{formatUSD(y4)}</td>
                <td style={{ textAlign: "right", fontWeight: "700", color: "#005a36", padding: "8px 12px", border: "1px solid #cbd5e1", background: "#f8fafc" }}>
                  {formatUSD(donation)}
                </td>
              </tr>
              <tr>
                <td style={{ fontWeight: "600", color: "#334155", padding: "8px 12px", border: "1px solid #cbd5e1" }}>
                  2. Subvención de Preparación (PPG)
                </td>
                <td style={{ padding: "8px 12px", border: "1px solid #cbd5e1" }}>Fondo Internacional</td>
                <td style={{ textAlign: "right", padding: "8px 12px", border: "1px solid #cbd5e1" }}>{formatUSD(ppg)}</td>
                <td style={{ textAlign: "right", padding: "8px 12px", border: "1px solid #cbd5e1" }}>—</td>
                <td style={{ textAlign: "right", padding: "8px 12px", border: "1px solid #cbd5e1" }}>—</td>
                <td style={{ textAlign: "right", padding: "8px 12px", border: "1px solid #cbd5e1" }}>—</td>
                <td style={{ textAlign: "right", fontWeight: "600", padding: "8px 12px", border: "1px solid #cbd5e1", background: "#f8fafc" }}>
                  {formatUSD(ppg)}
                </td>
              </tr>
              <tr>
                <td style={{ fontWeight: "600", color: "#334155", padding: "8px 12px", border: "1px solid #cbd5e1" }}>
                  3. Fee / Tarifa de la Agencia
                </td>
                <td style={{ padding: "8px 12px", border: "1px solid #cbd5e1" }}>{project.agency}</td>
                <td style={{ textAlign: "right", padding: "8px 12px", border: "1px solid #cbd5e1" }}>{formatUSD(fee * 0.4)}</td>
                <td style={{ textAlign: "right", padding: "8px 12px", border: "1px solid #cbd5e1" }}>{formatUSD(fee * 0.3)}</td>
                <td style={{ textAlign: "right", padding: "8px 12px", border: "1px solid #cbd5e1" }}>{formatUSD(fee * 0.2)}</td>
                <td style={{ textAlign: "right", padding: "8px 12px", border: "1px solid #cbd5e1" }}>{formatUSD(fee * 0.1)}</td>
                <td style={{ textAlign: "right", fontWeight: "600", padding: "8px 12px", border: "1px solid #cbd5e1", background: "#f8fafc" }}>
                  {formatUSD(fee)}
                </td>
              </tr>
              <tr>
                <td style={{ fontWeight: "700", color: "#d97706", padding: "8px 12px", border: "1px solid #cbd5e1" }}>
                  4. Cofinanciamiento / Contrapartida
                </td>
                <td style={{ padding: "8px 12px", border: "1px solid #cbd5e1" }}>MINAM / Gob. Reg. / SERNANP</td>
                <td style={{ textAlign: "right", padding: "8px 12px", border: "1px solid #cbd5e1" }}>{formatUSD(cofinY1)}</td>
                <td style={{ textAlign: "right", padding: "8px 12px", border: "1px solid #cbd5e1" }}>{formatUSD(cofinY2)}</td>
                <td style={{ textAlign: "right", padding: "8px 12px", border: "1px solid #cbd5e1" }}>{formatUSD(cofinY3)}</td>
                <td style={{ textAlign: "right", padding: "8px 12px", border: "1px solid #cbd5e1" }}>{formatUSD(cofinY4)}</td>
                <td style={{ textAlign: "right", fontWeight: "700", color: "#d97706", padding: "8px 12px", border: "1px solid #cbd5e1", background: "#f8fafc" }}>
                  {formatUSD(cofin)}
                </td>
              </tr>
            </tbody>
            <tfoot>
              <tr style={{ background: "#e8f5ee", fontWeight: "800" }}>
                <td colSpan={2} style={{ padding: "10px 12px", border: "1px solid #cbd5e1", color: "#005a36" }}>
                  TOTAL CONSOLIDADO DEL PROYECTO
                </td>
                <td style={{ textAlign: "right", padding: "10px 12px", border: "1px solid #cbd5e1" }}>
                  {formatUSD(y1 + ppg + fee * 0.4 + cofinY1)}
                </td>
                <td style={{ textAlign: "right", padding: "10px 12px", border: "1px solid #cbd5e1" }}>
                  {formatUSD(y2 + fee * 0.3 + cofinY2)}
                </td>
                <td style={{ textAlign: "right", padding: "10px 12px", border: "1px solid #cbd5e1" }}>
                  {formatUSD(y3 + fee * 0.2 + cofinY3)}
                </td>
                <td style={{ textAlign: "right", padding: "10px 12px", border: "1px solid #cbd5e1" }}>
                  {formatUSD(y4 + fee * 0.1 + cofinY4)}
                </td>
                <td style={{ textAlign: "right", padding: "10px 12px", border: "1px solid #cbd5e1", color: "#005a36", fontSize: "14px" }}>
                  {formatUSD(total)}
                </td>
              </tr>
            </tfoot>
          </table>

          {/* Ratios footnote */}
          <div
            style={{
              marginTop: "16px",
              padding: "12px 16px",
              background: "#f1f5f9",
              borderRadius: "6px",
              fontSize: "12px",
              color: "#475569",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <strong>Ratio de Apalancamiento:</strong> Por cada US$ 1.00 de donación no reembolsable, el Perú y sus aliados aportan{" "}
              <strong>US$ {(cofin / donation).toFixed(2)}</strong> de contrapartida técnica y financiera.
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onClose}
              style={{ fontSize: "11px" }}
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
