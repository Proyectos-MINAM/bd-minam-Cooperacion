import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  ArrowLeft,
  PieChart,
  RotateCcw,
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
} from "lucide-react";
import L from "leaflet";
import { useProjects } from "../../projects/application/ProjectsContext";
import {
  PERU_CENTER,
  DEFAULT_ZOOM,
  DEPARTMENTS_LIST,
  GEF_FOCAL_AREAS,
  COOPERATING_AGENCIES,
  DEPARTMENT_COORDS,
} from "../domain/coordinates";
import type { Project } from "../../projects/domain/Project";

export const FullscreenGisView: React.FC = () => {
  const {
    visibleProjects,
    closeGisView,
    openExecutiveReport,
    selectProject,
  } = useProjects();

  const [isDrawerCollapsed, setIsDrawerCollapsed] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("");
  const [selectedRegion, setSelectedRegion] = useState<string>("");
  const [selectedFocal, setSelectedFocal] = useState<string>("");
  const [selectedAgency, setSelectedAgency] = useState<string>("");
  const [previewProject, setPreviewProject] = useState<Project | null>(null);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const leafletMapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  // Filter projects for GIS
  const filteredGisProjects = useMemo(() => {
    return visibleProjects.filter((p) => {
      if (selectedStatus && p.status !== selectedStatus) return false;
      if (selectedRegion && !(p.officialData?.locations.length ? p.officialData.locations.map(l=>l.region) : [p.region]).includes(selectedRegion)) return false;
      if (selectedFocal && !(p.officialData?.focalAreas || [p.focal]).includes(selectedFocal)) return false;
      if (selectedAgency && !p.agency.includes(selectedAgency)) return false;
      if (searchTerm) {
        const q = searchTerm.toLowerCase().trim();
        const full = `${p.name} ${p.acronym} ${p.region} ${p.id}`.toLowerCase();
        if (!full.includes(q)) return false;
      }
      return true;
    });
  }, [visibleProjects, selectedStatus, selectedRegion, selectedFocal, selectedAgency, searchTerm]);

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!leafletMapRef.current) {
      const m = L.map(mapContainerRef.current, {
        center: PERU_CENTER,
        zoom: DEFAULT_ZOOM,
        minZoom: 4,
        maxZoom: 14,
        zoomControl: true,
      });

      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>',
        maxZoom: 18,
      }).addTo(m);

      const markers = L.layerGroup().addTo(m);
      leafletMapRef.current = m;
      markersLayerRef.current = markers;
    }

    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
        markersLayerRef.current = null;
      }
    };
  }, []);

  // Update Markers when filtered list changes
  useEffect(() => {
    if (!leafletMapRef.current || !markersLayerRef.current) return;

    const markersLayer = markersLayerRef.current;
    markersLayer.clearLayers();

    const bounds: [number, number][] = [];

    filteredGisProjects.forEach((p) => {
      for (const coords of (p.officialData?.locations.length ? p.officialData.locations.filter(l=>!selectedRegion||l.region===selectedRegion).map(l=>l.coords) : [p.coords?.some(Boolean) ? p.coords : DEPARTMENT_COORDS[p.region]].filter(Boolean))) {
      if (!coords || !coords.every(Number.isFinite) || !coords.some(Boolean)) continue;
      bounds.push(coords);

      const statusClass = ["Ejecución","Diseño","Cierre","Pendiente"].includes(p.status) ? p.status.toLowerCase().replace(/ó/g, "o") : "pendiente";
      const pinHtml = document.createElement("div");
      pinHtml.className = "custom-map-pin pin-" + statusClass;
      pinHtml.title = p.name;
      for(const className of ["pin-pulse","pin-core"]){const span=document.createElement("span");span.className=className;pinHtml.appendChild(span);}

      const customIcon = L.divIcon({
        className: "leaflet-custom-marker",
        html: pinHtml,
        iconSize: [26, 26],
        iconAnchor: [13, 13],
        popupAnchor: [0, -13],
      });

      const marker = L.marker(coords, { icon: customIcon });

      marker.on("click", () => {
        setPreviewProject(p);
      });

      marker.addTo(markersLayer);
      }
    });

    // Auto-fit if user filtered and results exist
    if (bounds.length > 0 && (selectedRegion || searchTerm || selectedStatus)) {
      try {
        leafletMapRef.current.fitBounds(bounds, { padding: [60, 60], maxZoom: 9 });
      } catch {
        // ignore bounds fit error
      }
    }
  }, [filteredGisProjects, selectedRegion, searchTerm, selectedStatus]);

  const handleCenterPeru = () => {
    if (leafletMapRef.current) {
      leafletMapRef.current.setView(PERU_CENTER, DEFAULT_ZOOM);
    }
  };

  const handleClearFilters = () => {
    setSearchTerm("");
    setSelectedStatus("");
    setSelectedRegion("");
    setSelectedFocal("");
    setSelectedAgency("");
    handleCenterPeru();
  };

  const handleOpenFullDetail = (p: Project) => {
    closeGisView();
    selectProject(p);
  };

  return (
    <section className="gis-fullscreen-wrapper">
      {/* Topbar */}
      <div className="gis-topbar">
        <div className="gis-topbar-left">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={closeGisView}
          >
            <ArrowLeft size={14} />
            <span>Volver a Búsqueda y Tablas</span>
          </button>
          <div className="gis-topbar-title">
            <strong>Visor Georreferenciado de Proyectos (GIS · MINAM)</strong>
            <span>Oficina General de Cooperación y Asuntos Internacionales</span>
          </div>
        </div>

        <div className="gis-search-wrap">
          <Search size={14} className="gis-search-icon" />
          <input
            type="search"
            placeholder="Buscar proyecto, región o palabra clave..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="gis-topbar-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={openExecutiveReport}
          >
            <PieChart size={14} />
            <span>Reporte ejecutivo</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleCenterPeru}
            title="Centrar mapa en Perú"
          >
            <RotateCcw size={13} />
            <span>Centrar en Perú ⟲</span>
          </button>
        </div>
      </div>

      {/* Stage */}
      <div className="gis-stage">
        {/* Map Canvas */}
        <div ref={mapContainerRef} className="gis-map-canvas" />

        {/* LISA Drawer - 100% Height */}
        <div className={`gis-filter-card ${isDrawerCollapsed ? "collapsed" : ""}`}>
          <button
            type="button"
            className="gis-collapse-btn"
            onClick={() => setIsDrawerCollapsed(!isDrawerCollapsed)}
            title={isDrawerCollapsed ? "Mostrar panel de filtros" : "Ocultar panel de filtros"}
          >
            {isDrawerCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>

          <div className="gis-filter-header">
            <div>
              <strong style={{ fontSize: "14px", color: "#0f172a" }}>Filtros Cartográficos</strong>
              <span style={{ fontSize: "11px", color: "#64748b", display: "block" }}>Estilo LISA / GIS</span>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleClearFilters}
              style={{ fontSize: "11px", padding: "3px 8px" }}
            >
              Limpiar
            </button>
          </div>

          <div className="gis-filter-body">
            {/* Status Pills */}
            <div className="gis-filter-group">
              <label>Estado del Proyecto</label>
              <div className="gis-pill-row">
                <button
                  type="button"
                  className={`gis-pill-btn ${selectedStatus === "" ? "active" : ""}`}
                  onClick={() => setSelectedStatus("")}
                >
                  Todos
                </button>
                <button
                  type="button"
                  className={`gis-pill-btn ${selectedStatus === "Ejecución" ? "active" : ""}`}
                  onClick={() => setSelectedStatus("Ejecución")}
                >
                  Ejecución
                </button>
                <button
                  type="button"
                  className={`gis-pill-btn ${selectedStatus === "Diseño" ? "active" : ""}`}
                  onClick={() => setSelectedStatus("Diseño")}
                >
                  Diseño
                </button>
                <button
                  type="button"
                  className={`gis-pill-btn ${selectedStatus === "Cierre" ? "active" : ""}`}
                  onClick={() => setSelectedStatus("Cierre")}
                >
                  Cierre
                </button>
              </div>
            </div>

            {/* Department */}
            <div className="gis-filter-group">
              <label htmlFor="gisRegionSelect">Ubicación / Departamento</label>
              <select
                id="gisRegionSelect"
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
              >
                <option value="">Todos los departamentos</option>
                {DEPARTMENTS_LIST.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            {/* GEF Focal Area */}
            <div className="gis-filter-group">
              <label htmlFor="gisFocalSelect">Área Focal GEF</label>
              <select
                id="gisFocalSelect"
                value={selectedFocal}
                onChange={(e) => setSelectedFocal(e.target.value)}
              >
                <option value="">Todas las áreas focales</option>
                {GEF_FOCAL_AREAS.map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>

            {/* Cooperating Agency */}
            <div className="gis-filter-group">
              <label htmlFor="gisAgencySelect">Agencia Cooperante</label>
              <select
                id="gisAgencySelect"
                value={selectedAgency}
                onChange={(e) => setSelectedAgency(e.target.value)}
              >
                <option value="">Todas las agencias</option>
                {COOPERATING_AGENCIES.map((a) => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Top-Right Badges */}
        <div className="gis-topright-stack">
          <div className="gis-counter-pill">
            <strong>{filteredGisProjects.length}</strong>
            <div>
              <span>proyectos ubicados</span>
              <small>Haga clic en un pin para ver el detalle</small>
            </div>
          </div>

          <div className="gis-legend-card">
            <strong>Leyenda de Estados</strong>
            <div className="legend-items">
              <div className="legend-item">
                <span className="legend-dot dot-ejecucion" />
                <span>Ejecución activa</span>
              </div>
              <div className="legend-item">
                <span className="legend-dot dot-diseno" />
                <span>Diseño y formulación</span>
              </div>
              <div className="legend-item">
                <span className="legend-dot dot-cierre" />
                <span>Cierre y evaluación</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom-Right Preview Card */}
        {previewProject && (
          <div className="gis-project-preview">
            <button
              type="button"
              className="preview-close-btn"
              onClick={() => setPreviewProject(null)}
              aria-label="Cerrar detalle rápido"
            >
              <X size={16} />
            </button>

            <span className={`status-pill ${previewProject.status.toLowerCase().replace(/ó/g, "o")}`}>
              {previewProject.status}
            </span>

            <h4 style={{ fontSize: "14px", fontWeight: "800", color: "#0f172a", marginTop: "8px", lineHeight: "1.3" }}>
              {previewProject.name}
            </h4>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "#64748b", margin: "3px 0 8px" }}>
              ID: {previewProject.id}
            </div>

            <div className="preview-grid">
              <div>
                <small>Departamento</small>
                <strong>{previewProject.region || "Multiregional"}</strong>
              </div>
              <div>
                <small>Presupuesto</small>
                <strong style={{ color: "#005a36" }}>{previewProject.amount}</strong>
              </div>
              <div>
                <small>Agencia</small>
                <strong>{previewProject.agency}</strong>
              </div>
              <div>
                <small>Área Focal</small>
                <strong>{previewProject.focal}</strong>
              </div>
            </div>

            <button
              type="button"
              className="btn btn-primary btn-sm"
              style={{ width: "100%" }}
              onClick={() => handleOpenFullDetail(previewProject)}
            >
              <span>Ver Ficha Técnica Completa</span>
              <ExternalLink size={13} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
