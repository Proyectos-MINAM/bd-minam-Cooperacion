import React from "react";
import { ExternalLink, Lock, LogOut, User } from "lucide-react";
import { useAuth } from "../../modules/auth/application/AuthContext";
import {confirmNavigation} from '../unsavedChanges';

export const Header: React.FC = () => {
  const { currentUser, logout, openAuthModal } = useAuth();

  return (
    <>
      <a className="skip-link" href="#main-content">Saltar al contenido</a>
      <div className="peru-topbar" />
      <header className="app-header">
        <div className="header-inner">
          <div className="header-brand">
            <img
              src="/assets/logo-minam.png"
              alt="República del Perú - Ministerio del Ambiente"
            />
            <div className="brand-text">
              <h1>Base de Datos de Cooperación Internacional en el sector Ambiente</h1>
              <span>Oficina General de Cooperación y Asuntos Internacionales</span>
            </div>
          </div>
          <div className="header-links" style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <a
              href="https://www.gob.pe/minam"
              target="_blank"
              rel="noopener noreferrer"
              title="Abrir portal institucional de MINAM"
            >
              <span>Portal institucional MINAM</span>
              <ExternalLink size={13} />
            </a>

            <span style={{ color: "#cbd5e1" }}>|</span>

            {!currentUser ? (
              <button
                type="button"
                onClick={openAuthModal}
                title="Acceso para funcionarios y administradores de OGCAI"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  background: "transparent",
                  border: "1px solid #cbd5e1",
                  borderRadius: "4px",
                  padding: "5px 10px",
                  fontSize: "12px",
                  color: "#005a36",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                <Lock size={12} />
                <span>Acceso institucional</span>
              </button>
            ) : (
              <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "12px" }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: "5px", color: "var(--primary)", fontWeight: 700 }}>
                  <User size={13} />
                  {currentUser.name}
                </span>
                <button
                  type="button"
                  onClick={()=>{if(confirmNavigation())logout();}}
                  title="Cerrar sesión institucional"
                  style={{
                    background: "none",
                    border: "none",
                    color: "#dc2626",
                    cursor: "pointer",
                    padding: "2px 4px",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "4px",
                    fontSize: "11px",
                    fontWeight: 600,
                  }}
                >
                  <LogOut size={12} />
                  <span>Salir</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>
    </>
  );
};
