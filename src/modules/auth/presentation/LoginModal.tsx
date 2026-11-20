import React, { useState } from "react";
import { Lock, X, ShieldCheck, Mail, KeyRound, Building2 } from "lucide-react";
import { useAuth } from "../application/AuthContext";

export const LoginModal: React.FC = () => {
  const { isAuthModalOpen, closeAuthModal, login } = useAuth();
  const [email, setEmail] = useState("cooperacion@minam.gob.pe");
  const [name, setName] = useState("Oficina General de Cooperación (OGCAI)");

  if (!isAuthModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login(email, name);
  };

  const handleQuickLogin = () => {
    login("cooperacion@minam.gob.pe", "Equipo de Cooperación OGCAI");
  };

  return (
    <div className="modal-overlay" onClick={closeAuthModal}>
      <div
        className="modal-content"
        style={{ maxWidth: "480px", width: "95%", padding: 0, overflow: "hidden", borderRadius: "10px" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Franja Bicolor Institucional */}
        <div style={{ height: "4px", background: "linear-gradient(90deg, #dc2626 0%, #dc2626 50%, #ffffff 50%, #ffffff 100%)" }} />

        <div style={{ padding: "24px 28px" }}>
          {/* Cabecera del Modal */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "16px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "8px",
                  background: "var(--primary-light)",
                  border: "1px solid var(--primary-border)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Lock size={20} color="var(--primary)" />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: "16.5px", fontWeight: "700", color: "var(--ink-primary)" }}>
                  Acceso Institucional
                </h3>
                <span style={{ fontSize: "12px", color: "var(--ink-muted)", display: "flex", alignItems: "center", gap: "4px" }}>
                  <Building2 size={12} />
                  MINAM • OGCAI
                </span>
              </div>
            </div>

            <button
              type="button"
              className="preview-close-btn"
              onClick={closeAuthModal}
              aria-label="Cerrar modal"
            >
              <X size={18} />
            </button>
          </div>

          <p style={{ fontSize: "12.5px", color: "var(--ink-secondary)", lineHeight: "1.5", marginBottom: "20px" }}>
            Sistema de gestión y monitoreo de cooperación internacional ambiental. Ingrese con sus credenciales institucionales para registrar proyectos, actualizar presupuestos y expedientes oficiales.
          </p>

          {/* Opción 1: Acceso Directo con Cuenta Institucional (SSO) */}
          <button
            type="button"
            onClick={handleQuickLogin}
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              background: "#ffffff",
              border: "1.5px solid var(--primary)",
              color: "var(--primary)",
              padding: "10px 14px",
              borderRadius: "6px",
              fontSize: "13px",
              fontWeight: 700,
              cursor: "pointer",
              marginBottom: "18px",
              transition: "background 0.2s",
            }}
            onMouseOver={(e) => (e.currentTarget.style.background = "var(--primary-light)")}
            onMouseOut={(e) => (e.currentTarget.style.background = "#ffffff")}
          >
            <ShieldCheck size={16} />
            <span>Ingresar con cuenta @minam.gob.pe</span>
          </button>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              textAlign: "center",
              margin: "14px 0",
              color: "var(--ink-faint)",
              fontSize: "11px",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}
          >
            <div style={{ flex: 1, height: "1px", background: "var(--border)" }} />
            <span style={{ padding: "0 10px", color: "var(--ink-muted)" }}>o con credenciales</span>
            <div style={{ flex: 1, height: "1px", background: "var(--border)" }} />
          </div>

          {/* Formulario Tradicional */}
          <form onSubmit={handleSubmit}>
            <div className="form-group" style={{ marginBottom: "12px" }}>
              <label htmlFor="authEmail" style={{ fontSize: "12px", fontWeight: 600, display: "flex", alignItems: "center", gap: "5px" }}>
                <Mail size={12} />
                Correo Institucional
              </label>
              <input
                id="authEmail"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="usuario@minam.gob.pe"
                required
                style={{ fontSize: "13px" }}
              />
            </div>

            <div className="form-group" style={{ marginBottom: "12px" }}>
              <label htmlFor="authName" style={{ fontSize: "12px", fontWeight: 600, display: "flex", alignItems: "center", gap: "5px" }}>
                <Building2 size={12} />
                Área / Cargo
              </label>
              <input
                id="authName"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                style={{ fontSize: "13px" }}
              />
            </div>

            <div className="form-group" style={{ marginBottom: "18px" }}>
              <label htmlFor="authPass" style={{ fontSize: "12px", fontWeight: 600, display: "flex", alignItems: "center", gap: "5px" }}>
                <KeyRound size={12} />
                Contraseña
              </label>
              <input
                id="authPass"
                type="password"
                defaultValue="••••••••••••"
                required
                style={{ fontSize: "13px" }}
              />
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "22px" }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={closeAuthModal}
                style={{ fontSize: "12.5px" }}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                style={{ fontSize: "12.5px", padding: "8px 18px" }}
              >
                Ingresar al Sistema
              </button>
            </div>
          </form>

          {/* Nota de Seguridad */}
          <div
            style={{
              marginTop: "20px",
              paddingTop: "14px",
              borderTop: "1px solid var(--border)",
              fontSize: "11px",
              color: "var(--ink-muted)",
              textAlign: "center",
              lineHeight: "1.4",
            }}
          >
            Uso exclusivo para el personal de la Oficina General de Cooperación y Asuntos Internacionales. Toda actividad queda registrada bajo la normativa de seguridad de la información del Estado.
          </div>
        </div>
      </div>
    </div>
  );
};
