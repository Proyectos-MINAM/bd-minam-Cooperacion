import React, { useState } from "react";
import { Search, RotateCcw, SlidersHorizontal, Layers, MapPin, Building2, Calendar, FileText } from "lucide-react";
import { useProjects } from "../application/ProjectsContext";
import { DEPARTMENTS_LIST, GEF_FOCAL_AREAS, COOPERATING_AGENCIES } from "../../gis/domain/coordinates";

import { PROJECT_TYPE_OPTIONS } from "../domain/Project";

const PARTICIPATING_COUNTRIES = ["Perú", "Colombia", "Ecuador", "Bolivia", "Brasil"];
const PROJECT_TYPES = [...PROJECT_TYPE_OPTIONS];
const PROJECT_SCOPES = ["Nacional", "Regional", "Global"];
const PROJECT_STATUSES = ["Diseño", "Ejecución", "Cierre"];
const LEADING_ENTITIES = ["MINAM", "Otro sector"];
const AVAILABLE_YEARS = [2026, 2025, 2024, 2023, 2022, 2021, 2020];

export const SearchTabSwitcher: React.FC = () => {
  const { activeCategory, setActiveCategory } = useProjects();

  return (
    <div style={{ display: "flex", gap: "10px", marginBottom: "16px", borderBottom: "1px solid #e2e8f0", paddingBottom: "10px" }}>
      <button
        type="button"
        className={`btn btn-sm ${activeCategory === "basic_search" ? "btn-primary" : "btn-secondary"}`}
        onClick={() => setActiveCategory("basic_search")}
      >
        <Search size={13} />
        <span>Búsqueda básica</span>
      </button>

      <button
        type="button"
        className={`btn btn-sm ${activeCategory === "adv_search" ? "btn-primary" : "btn-secondary"}`}
        onClick={() => setActiveCategory("adv_search")}
      >
        <SlidersHorizontal size={13} />
        <span>Búsqueda avanzada</span>
      </button>
    </div>
  );
};

export const BasicSearchForm: React.FC = () => {
  const { setFilters, clearFilters } = useProjects();

  // 8 relevant fields for Basic Search
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [type, setType] = useState("");
  const [year, setYear] = useState("");
  const [status, setStatus] = useState("");
  const [scope, setScope] = useState("");
  const [region, setRegion] = useState("");
  const [entity, setEntity] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFilters({
      name: name || undefined,
      code: code || undefined,
      type: type || undefined,
      year: year ? Number(year) : undefined,
      status: status || undefined,
      scope: scope || undefined,
      region: region || undefined,
      entity: entity || undefined,
    });
  };

  const handleReset = () => {
    setName("");
    setCode("");
    setType("");
    setYear("");
    setStatus("");
    setScope("");
    setRegion("");
    setEntity("");
    clearFilters();
  };

  return (
    <div style={{ background: "#ffffff", padding: "20px", borderRadius: "10px", border: "1px solid #cbd5e1", boxShadow: "0 2px 8px rgba(0,0,0,0.04)", marginBottom: "24px" }}>
      <SearchTabSwitcher />

      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "14px" }}>
        <Search size={17} color="#005a36" />
        <h3 style={{ fontSize: "15px", fontWeight: "800", color: "#005a36", letterSpacing: "-0.2px" }}>
          Búsqueda Básica de Proyectos
        </h3>
      </div>
      <p style={{ fontSize: "12.5px", color: "#64748b", marginBottom: "16px" }}>
        Filtre la cartera de proyectos institucionales utilizando los criterios principales de identificación y clasificación.
      </p>

      <form onSubmit={handleSubmit}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "14px", marginBottom: "18px" }}>
          {/* 1. Nombre o acrónimo */}
          <div className="form-group" style={{ margin: 0 }}>
            <label style={{ display: "flex", alignItems: "center", gap: "5px" }}>
              <FileText size={13} color="#005a36" />
              Nombre o acrónimo:
            </label>
            <input
              type="text"
              placeholder="Ej: Amazonía, Bosques, CLIMA..."
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          {/* 2. ID */}
          <div className="form-group" style={{ margin: 0 }}>
            <label style={{ display: "flex", alignItems: "center", gap: "5px" }}>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "11px", fontWeight: "700" }}>#</span>
              ID:
            </label>
            <input
              type="text"
              placeholder="Ej: GEF8_PE_01, BID-006..."
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
          </div>

          {/* 3. Tipo */}
          <div className="form-group" style={{ margin: 0 }}>
            <label style={{ display: "flex", alignItems: "center", gap: "5px" }}>
              <Layers size={13} color="#005a36" />
              Tipo:
            </label>
            <select value={type} onChange={(e) => setType(e.target.value)}>
              <option value="">Todos los tipos</option>
              {PROJECT_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          {/* 4. Año de inicio */}
          <div className="form-group" style={{ margin: 0 }}>
            <label style={{ display: "flex", alignItems: "center", gap: "5px" }}>
              <Calendar size={13} color="#005a36" />
              Año de inicio:
            </label>
            <select value={year} onChange={(e) => setYear(e.target.value)}>
              <option value="">Todos los años</option>
              {AVAILABLE_YEARS.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>

          {/* 5. Etapa actual */}
          <div className="form-group" style={{ margin: 0 }}>
            <label>Etapa:</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">Todas las etapas</option>
              {PROJECT_STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* 6. Alcance */}
          <div className="form-group" style={{ margin: 0 }}>
            <label>Alcance:</label>
            <select value={scope} onChange={(e) => setScope(e.target.value)}>
              <option value="">Todos los alcances</option>
              {PROJECT_SCOPES.map((sc) => (
                <option key={sc} value={sc}>{sc}</option>
              ))}
            </select>
          </div>

          {/* 7. Región / Departamento */}
          <div className="form-group" style={{ margin: 0 }}>
            <label style={{ display: "flex", alignItems: "center", gap: "5px" }}>
              <MapPin size={13} color="#005a36" />
              Región / Departamento:
            </label>
            <select value={region} onChange={(e) => setRegion(e.target.value)}>
              <option value="">Todos los departamentos</option>
              {DEPARTMENTS_LIST.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          {/* 8. Entidad del Sector Ambiente */}
          <div className="form-group" style={{ margin: 0 }}>
            <label style={{ display: "flex", alignItems: "center", gap: "5px" }}>
              <Building2 size={13} color="#005a36" />
              Entidad del Sector Ambiente:
            </label>
            <select value={entity} onChange={(e) => setEntity(e.target.value)}>
              <option value="">Todas las entidades</option>
              {LEADING_ENTITIES.map((ent) => (
                <option key={ent} value={ent}>{ent}</option>
              ))}
            </select>
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", borderTop: "1px solid #f1f5f9", paddingTop: "14px" }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleReset}>
            <RotateCcw size={13} />
            <span>Limpiar filtros</span>
          </button>
          <button type="submit" className="btn btn-primary btn-sm">
            <Search size={13} />
            <span>Buscar proyectos</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export const AdvancedSearchForm: React.FC = () => {
  const { setFilters, clearFilters } = useProjects();

  // Section 1: Palabras
  const [words, setWords] = useState("");
  const [phrase, setPhrase] = useState("");
  const [any, setAny] = useState("");
  const [not, setNot] = useState("");

  // Section 2: Clasificación y alcance
  const [focal, setFocal] = useState("");
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");
  const [scope, setScope] = useState("");

  // Section 3: Ubicación, fechas y organizaciones
  const [region, setRegion] = useState("");
  const [country, setCountry] = useState("");
  const [yearFrom, setYearFrom] = useState("");
  const [yearTo, setYearTo] = useState("");
  const [entity, setEntity] = useState("");
  const [agency, setAgency] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFilters({
      words: words || undefined,
      phrase: phrase || undefined,
      any: any || undefined,
      not: not || undefined,
      focal: focal || undefined,
      type: type || undefined,
      status: status || undefined,
      scope: scope || undefined,
      region: region || undefined,
      country: country || undefined,
      yearFrom: yearFrom ? parseInt(yearFrom, 10) : undefined,
      yearTo: yearTo ? parseInt(yearTo, 10) : undefined,
      entity: entity || undefined,
      agency: agency || undefined,
    });
  };

  const handleReset = () => {
    setWords("");
    setPhrase("");
    setAny("");
    setNot("");
    setFocal("");
    setType("");
    setStatus("");
    setScope("");
    setRegion("");
    setCountry("");
    setYearFrom("");
    setYearTo("");
    setEntity("");
    setAgency("");
    clearFilters();
  };

  return (
    <div style={{ background: "#ffffff", padding: "20px", borderRadius: "10px", border: "1px solid #cbd5e1", boxShadow: "0 2px 8px rgba(0,0,0,0.04)", marginBottom: "24px" }}>
      <SearchTabSwitcher />

      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "14px" }}>
        <SlidersHorizontal size={17} color="#005a36" />
        <h3 style={{ fontSize: "15px", fontWeight: "800", color: "#005a36", letterSpacing: "-0.2px" }}>
          Búsqueda Avanzada (Operadores Booleanos y Criterios Multidimensionales)
        </h3>
      </div>
      <p style={{ fontSize: "12.5px", color: "#64748b", marginBottom: "18px" }}>
        Combine operadores lógicos de coincidencia textual, áreas focales GEF, ventanas cronológicas y entidades cooperantes.
      </p>

      <form onSubmit={handleSubmit}>
        {/* Bloque 1: Búsqueda por palabras */}
        <div style={{ background: "#f8fafc", padding: "14px 16px", borderRadius: "8px", border: "1px solid #e2e8f0", marginBottom: "16px" }}>
          <h4 style={{ fontSize: "13px", fontWeight: "800", color: "#1e293b", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "10px" }}>
            1. Búsqueda por palabras y operadores
          </h4>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "12px" }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label>Todas estas palabras (AND)</label>
              <input
                type="text"
                placeholder="Ej. conservación biodiversidad"
                value={words}
                onChange={(e) => setWords(e.target.value)}
              />
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label>Frase exacta</label>
              <input
                type="text"
                placeholder="Ej. gestión sostenible"
                value={phrase}
                onChange={(e) => setPhrase(e.target.value)}
              />
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label>Cualquiera de estas palabras (OR)</label>
              <input
                type="text"
                placeholder="Ej. clima bosques aguas"
                value={any}
                onChange={(e) => setAny(e.target.value)}
              />
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label>Ninguna de estas palabras (NOT)</label>
              <input
                type="text"
                placeholder="Excluir palabras..."
                value={not}
                onChange={(e) => setNot(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Bloque 2: Clasificación y alcance */}
        <div style={{ background: "#f8fafc", padding: "14px 16px", borderRadius: "8px", border: "1px solid #e2e8f0", marginBottom: "16px" }}>
          <h4 style={{ fontSize: "13px", fontWeight: "800", color: "#1e293b", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "10px" }}>
            2. Clasificación temática y alcance
          </h4>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "12px" }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label>Área focal</label>
              <select value={focal} onChange={(e) => setFocal(e.target.value)}>
                <option value="">Todas las áreas focales</option>
                {GEF_FOCAL_AREAS.map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label>Tipo de proyecto</label>
              <select value={type} onChange={(e) => setType(e.target.value)}>
                <option value="">Todos los tipos</option>
                {PROJECT_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label>Etapa del proyecto</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="">Todas las etapas</option>
                {PROJECT_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label>Alcance</label>
              <select value={scope} onChange={(e) => setScope(e.target.value)}>
                <option value="">Todos los alcances</option>
                {PROJECT_SCOPES.map((sc) => (
                  <option key={sc} value={sc}>{sc}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Bloque 3: Ubicación, fechas y organizaciones */}
        <div style={{ background: "#f8fafc", padding: "14px 16px", borderRadius: "8px", border: "1px solid #e2e8f0", marginBottom: "18px" }}>
          <h4 style={{ fontSize: "13px", fontWeight: "800", color: "#1e293b", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "10px" }}>
            3. Ubicación territorial, período y entidades
          </h4>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "12px" }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label>Región / Departamento</label>
              <select value={region} onChange={(e) => setRegion(e.target.value)}>
                <option value="">Todas las regiones</option>
                {DEPARTMENTS_LIST.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label>País participante</label>
              <select value={country} onChange={(e) => setCountry(e.target.value)}>
                <option value="">Todos los países</option>
                {PARTICIPATING_COUNTRIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label>Año de inicio (Desde - Hasta)</label>
              <div style={{ display: "flex", gap: "6px" }}>
                <select value={yearFrom} onChange={(e) => setYearFrom(e.target.value)} style={{ flex: 1 }}>
                  <option value="">Desde</option>
                  {AVAILABLE_YEARS.slice().reverse().map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
                <select value={yearTo} onChange={(e) => setYearTo(e.target.value)} style={{ flex: 1 }}>
                  <option value="">Hasta</option>
                  {AVAILABLE_YEARS.map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label>Entidad del Sector Ambiente</label>
              <select value={entity} onChange={(e) => setEntity(e.target.value)}>
                <option value="">Todas las entidades</option>
                {LEADING_ENTITIES.map((ent) => (
                  <option key={ent} value={ent}>{ent}</option>
                ))}
              </select>
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label>Agencia implementadora / cooperante</label>
              <select value={agency} onChange={(e) => setAgency(e.target.value)}>
                <option value="">Todas las agencias</option>
                {COOPERATING_AGENCIES.map((ag) => (
                  <option key={ag} value={ag}>{ag}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", borderTop: "1px solid #f1f5f9", paddingTop: "14px" }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleReset}>
            <RotateCcw size={13} />
            <span>Limpiar todos los campos</span>
          </button>
          <button type="submit" className="btn btn-primary btn-sm">
            <Search size={13} />
            <span>Ejecutar búsqueda avanzada</span>
          </button>
        </div>
      </form>
    </div>
  );
};
