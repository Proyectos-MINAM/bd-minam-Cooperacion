import React, { useState } from "react";
import { Lock, X, Mail, KeyRound, Building2 } from "lucide-react";
import { useAuth } from "../application/AuthContext";

export const LoginModal: React.FC = () => {
  const { isAuthModalOpen, closeAuthModal, login } = useAuth();
  const [email, setEmail] = useState("");
  const [password,setPassword]=useState("");
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); if(busy)return; setBusy(true);setError("");
    try {await login(email,password);setPassword("");} catch(e){setError(e instanceof Error?e.message:"No se pudo iniciar sesión.");} finally{setBusy(false);}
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

            <div className="form-group" style={{ marginBottom: "18px" }}>
              <label htmlFor="authPass" style={{ fontSize: "12px", fontWeight: 600, display: "flex", alignItems: "center", gap: "5px" }}>
                <KeyRound size={12} />
                Contraseña
              </label>
              <input
                id="authPass"
                type="password"
                value={password}
                onChange={e=>setPassword(e.target.value)}
                autoComplete="current-password"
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
                disabled={busy}
                className="btn btn-primary"
                style={{ fontSize: "12.5px", padding: "8px 18px" }}
              >
                {busy?"Ingresando…":"Ingresar al Sistema"}
              </button>
            </div>
            {error&&<p role="alert" style={{color:"#b91c1c"}}>{error}</p>}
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
