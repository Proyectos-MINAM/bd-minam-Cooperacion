import React, { useState } from "react";
import {
  Search,
  RotateCcw,
  Tag,
  FileText,
  Bookmark,
  Calendar,
  Compass,
  Building2,
  Globe2,
  Activity,
  Scale,
} from "lucide-react";
import { useProjects } from "../application/ProjectsContext";
import { GEF_CYCLES } from "../domain/GefPhases";

const GEF_FOCAL_AREAS = [
  "Biodiversidad",
  "Cambio Climático",
  "Aguas Internacionales",
  "Degradación de Tierras",
  "Productos Químicos y Desechos",
];

const GEF_TREATIES = [
  "CBD",
  "CMNUCC",
  "CNULD",
  "ESTOCOLMO",
  "MINAMATA",
  "BBNJ",
];

// Organismos Públicos Técnicos Especializados adscritos al MINAM
const LEADING_ENTITIES = [
  "MINAM",
  "SERNANP",
  "OEFA",
  "SENAMHI",
  "SENACE",
  "IIAP",
  "IGP",
  "INAIGEM",
];

const PROJECT_SCOPES = ["Nacional", "Regional", "Global"];
const PROJECT_STATUSES = ["Diseño", "Ejecución", "Cierre"];

export const GefBasicFilterForm: React.FC = () => {
  const { setFilters, clearFilters } = useProjects();

  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [acronym, setAcronym] = useState("");
  const [gefPhase, setGefPhase] = useState("");
  const [treaty, setTreaty] = useState("");
  const [focal, setFocal] = useState("");
  const [entity, setEntity] = useState("");
  const [scope, setScope] = useState("");
  const [status, setStatus] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFilters({
      code: code || undefined,
      name: name || undefined,
      acronym: acronym || undefined,
      gefPhase: gefPhase || undefined,
      treaty: treaty || undefined,
      focal: focal || undefined,
      entity: entity || undefined,
      scope: scope || undefined,
      status: status || undefined,
    });
  };

  const handleReset = () => {
    setCode("");
    setName("");
    setAcronym("");
    setGefPhase("");
    setTreaty("");
    setFocal("");
    setEntity("");
    setScope("");
    setStatus("");
    clearFilters();
  };

  const hasActiveFilters = Boolean(
    code || name || acronym || gefPhase || treaty || focal || entity || scope || status
  );

  return (
    <div
      style={{
        background: "#ffffff",
        border: "1.5px solid #b8c7ce",
        borderRadius: "8px",
        padding: "20px 22px",
        marginBottom: "22px",
        boxShadow: "0 2px 8px rgba(0, 90, 54, 0.04)",
      }}
    >
      <form onSubmit={handleSubmit}>
        {/* 9-Field Grid: ID - Reposición - Acrónimo - Nombre, luego los demás */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))",
            gap: "14px",
            marginBottom: "18px",
          }}
        >
          {/* 1. ID */}
          <div className="form-group" style={{ margin: 0 }}>
            <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", fontWeight: "700", color: "#1e293b" }}>
              <Tag size={13} color="#005a36" />
              <span>ID:</span>
            </label>
            <input
              type="text"
              placeholder="Ej: GEF8_PE_01, GEF7_PE_01..."
              value={code}
              onChange={(e) => setCode(e.target.value)}
              style={{
                width: "100%",
                padding: "8px 10px",
                border: "1px solid #cbd5e1",
                borderRadius: "5px",
                fontSize: "13px",
                fontFamily: "var(--font-mono)",
              }}
            />
          </div>

          {/* 2. Reposición GEF */}
          <div className="form-group" style={{ margin: 0 }}>
            <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", fontWeight: "700", color: "#1e293b" }}>
              <Calendar size={13} color="#005a36" />
              <span>Reposición GEF:</span>
            </label>
            <select
              value={gefPhase}
              onChange={(e) => setGefPhase(e.target.value)}
              style={{
                width: "100%",
                padding: "8px 10px",
                border: "1px solid #cbd5e1",
                borderRadius: "5px",
                fontSize: "13px",
                background: "#ffffff",
              }}
            >
              <option value="">Todos los ciclos</option>
              {GEF_CYCLES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.id}
                </option>
              ))}
            </select>
          </div>

          {/* 3. Acrónimo */}
          <div className="form-group" style={{ margin: 0 }}>
            <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", fontWeight: "700", color: "#1e293b" }}>
              <Bookmark size={13} color="#005a36" />
              <span>Acrónimo:</span>
            </label>
            <input
              type="text"
              placeholder="Ej: AMAZONIA, CLIMA, ANDES..."
              value={acronym}
              onChange={(e) => setAcronym(e.target.value)}
              style={{
                width: "100%",
                padding: "8px 10px",
                border: "1px solid #cbd5e1",
                borderRadius: "5px",
                fontSize: "13px",
              }}
            />
          </div>

          {/* 4. Nombre */}
          <div className="form-group" style={{ margin: 0 }}>
            <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", fontWeight: "700", color: "#1e293b" }}>
              <FileText size={13} color="#005a36" />
              <span>Nombre:</span>
            </label>
            <input
              type="text"
              placeholder="Ej: Conservación, Ecosistemas..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={{
                width: "100%",
                padding: "8px 10px",
                border: "1px solid #cbd5e1",
                borderRadius: "5px",
                fontSize: "13px",
              }}
            />
          </div>

          {/* 5. Área focal */}
          <div className="form-group" style={{ margin: 0 }}>
            <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", fontWeight: "700", color: "#1e293b" }}>
              <Compass size={13} color="#005a36" />
              <span>Área focal:</span>
            </label>
            <select
              value={focal}
              onChange={(e) => setFocal(e.target.value)}
              style={{
                width: "100%",
                padding: "8px 10px",
                border: "1px solid #cbd5e1",
                borderRadius: "5px",
                fontSize: "13px",
                background: "#ffffff",
              }}
            >
              <option value="">Todas las áreas focales</option>
              {GEF_FOCAL_AREAS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>

          {/* 6. Tratado */}
          <div className="form-group" style={{ margin: 0 }}>
            <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", fontWeight: "700", color: "#1e293b" }}>
              <Scale size={13} color="#005a36" />
              <span>Tratado:</span>
            </label>
            <select
              value={treaty}
              onChange={(e) => setTreaty(e.target.value)}
              style={{
                width: "100%",
                padding: "8px 10px",
                border: "1px solid #cbd5e1",
                borderRadius: "5px",
                fontSize: "13px",
                background: "#ffffff",
              }}
            >
              <option value="">Todos los tratados</option>
              {GEF_TREATIES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          {/* 7. Entidad del Sector Ambiente */}
          <div className="form-group" style={{ margin: 0 }}>
            <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", fontWeight: "700", color: "#1e293b" }}>
              <Building2 size={13} color="#005a36" />
              <span>Entidad del Sector Ambiente:</span>
            </label>
            <select
              value={entity}
              onChange={(e) => setEntity(e.target.value)}
              style={{
                width: "100%",
                padding: "8px 10px",
                border: "1px solid #cbd5e1",
                borderRadius: "5px",
                fontSize: "13px",
                background: "#ffffff",
              }}
            >
              <option value="">Todas las entidades</option>
              {LEADING_ENTITIES.map((ent) => (
                <option key={ent} value={ent}>
                  {ent}
                </option>
              ))}
            </select>
          </div>

          {/* 8. Alcance */}
          <div className="form-group" style={{ margin: 0 }}>
            <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", fontWeight: "700", color: "#1e293b" }}>
              <Globe2 size={13} color="#005a36" />
              <span>Alcance:</span>
            </label>
            <select
              value={scope}
              onChange={(e) => setScope(e.target.value)}
              style={{
                width: "100%",
                padding: "8px 10px",
                border: "1px solid #cbd5e1",
                borderRadius: "5px",
                fontSize: "13px",
                background: "#ffffff",
              }}
            >
              <option value="">Todos los alcances</option>
              {PROJECT_SCOPES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {/* 9. Etapa */}
          <div className="form-group" style={{ margin: 0 }}>
            <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", fontWeight: "700", color: "#1e293b" }}>
              <Activity size={13} color="#005a36" />
              <span>Etapa:</span>
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              style={{
                width: "100%",
                padding: "8px 10px",
                border: "1px solid #cbd5e1",
                borderRadius: "5px",
                fontSize: "13px",
                background: "#ffffff",
              }}
            >
              <option value="">Todas las etapas</option>
              {PROJECT_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Filter Buttons */}
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            alignItems: "center",
            gap: "10px",
            borderTop: "1px solid #f1f5f9",
            paddingTop: "14px",
          }}
        >
          {hasActiveFilters && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleReset}
              style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
            >
              <RotateCcw size={13} />
              <span>Limpiar Filtros</span>
            </button>
          )}

          <button
            type="submit"
            className="btn btn-primary btn-sm"
            style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "8px 18px" }}
          >
            <Search size={14} />
            <span>Filtrar</span>
          </button>
        </div>
      </form>
    </div>
  );
};
