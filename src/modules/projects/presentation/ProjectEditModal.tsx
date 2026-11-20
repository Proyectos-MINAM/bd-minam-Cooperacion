import React, { useState, useEffect } from "react";
import { Edit3, PlusCircle, X, MapPin } from "lucide-react";
import { useProjects } from "../application/ProjectsContext";
import { DEPARTMENT_COORDS, DEPARTMENTS_LIST, GEF_FOCAL_AREAS, COOPERATING_AGENCIES } from "../../gis/domain/coordinates";
import type { Project, ProjectStatus, ProjectType, ProjectScope } from "../domain/Project";

export const ProjectEditModal: React.FC = () => {
  const { isEditModalOpen, closeEditModal, editingProject, saveProject } = useProjects();

  const isEditing = Boolean(editingProject);

  const [id, setId] = useState("");
  const [name, setName] = useState("");
  const [acronym, setAcronym] = useState("");
  const [year, setYear] = useState(new Date().getFullYear());
  const [type, setType] = useState<ProjectType>("Proyecto individual");
  const [scope, setScope] = useState<ProjectScope>("Nacional");
  const [status, setStatus] = useState<ProjectStatus>("Ejecución");
  const [approved, setApproved] = useState(true); // Public vs Restricted
  const [region, setRegion] = useState("Loreto");
  const [country, setCountry] = useState("Perú");
  const [entity, setEntity] = useState("MINAM");
  const [agency, setAgency] = useState("PNUD");
  const [focal, setFocal] = useState("Biodiversidad");
  const [amount, setAmount] = useState("US$ 1 000 000");
  const [start, setStart] = useState("2026-01-01");
  const [end, setEnd] = useState("2029-12-31");
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (editingProject) {
      setId(editingProject.id);
      setName(editingProject.name);
      setAcronym(editingProject.acronym || "");
      setYear(editingProject.year);
      setType(editingProject.type as ProjectType);
      setScope(editingProject.scope as ProjectScope);
      setStatus(editingProject.status);
      setApproved(editingProject.approved);
      setRegion(editingProject.region || "Loreto");
      setCountry(editingProject.country || "Perú");
      setEntity(editingProject.entity || "MINAM");
      setAgency(editingProject.agency || "PNUD");
      setFocal(editingProject.focal || "Biodiversidad");
      setAmount(editingProject.amount || "US$ 1 000 000");
      setStart(editingProject.start || "");
      setEnd(editingProject.end || "");
      setDescription(editingProject.description || "");
    } else {
      setId(`PRJ-${Date.now().toString().slice(-4)}`);
      setName("");
      setAcronym("");
      setYear(new Date().getFullYear());
      setType("Proyecto individual");
      setScope("Nacional");
      setStatus("Ejecución");
      setApproved(true);
      setRegion("Loreto");
      setCountry("Perú");
      setEntity("MINAM");
      setAgency("PNUD");
      setFocal("Biodiversidad");
      setAmount("US$ 1 000 000");
      setStart("2026-01-01");
      setEnd("2029-12-31");
      setDescription("");
    }
  }, [editingProject, isEditModalOpen]);

  if (!isEditModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id.trim() || !name.trim()) return;

    const coords = DEPARTMENT_COORDS[region] || DEPARTMENT_COORDS.Multiregional;

    // Parse amount to USD approx
    const rawDigits = amount.replace(/\D/g, "");
    const amountUSD = rawDigits ? parseInt(rawDigits, 10) : 1000000;

    const projectData: Project = {
      id: id.trim(),
      name: name.trim(),
      acronym: acronym.trim(),
      year: Number(year),
      type,
      scope,
      status,
      approved,
      region,
      country,
      entity,
      agency,
      focal,
      amount,
      amountUSD,
      start,
      end,
      description: description.trim(),
      fund: editingProject?.fund,
      gefPhase: editingProject?.gefPhase,
      treaty: editingProject?.treaty,
      coords,
      docs: editingProject ? editingProject.docs : [],
      finance: editingProject?.finance || {
        donationUSD: amountUSD,
        ppgUSD: Math.round(amountUSD * 0.03),
        feeUSD: Math.round(amountUSD * 0.08),
        cofinancingUSD: amountUSD * 2.5,
        peruBudgetUSD: amountUSD,
      },
      governance: editingProject?.governance || {
        minamDirection: "Dirección General en el MINAM",
        nationalDirector: "Coordinador Nacional",
        specialist: "Especialista OGCAI",
        executingEntity: entity || "MINAM / Entidad Ejecutora",
        steeringCommittee: "Comité Directivo Multisectorial",
      },
      impact: editingProject?.impact || {
        targetHectares: "Cobertura de conservación y manejo sostenible",
        directBeneficiaries: "Población y comunidades locales",
        communitiesCount: "Comunidades y asociaciones participantes",
        co2Reduction: "Mitigación y adaptación climática",
      },
    };

    await saveProject(projectData);
  };

  return (
    <div className="modal-overlay" onClick={closeEditModal}>
      <div className="modal-content" style={{ maxWidth: "680px" }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            {isEditing ? <Edit3 size={18} color="#005a36" /> : <PlusCircle size={18} color="#005a36" />}
            <h3>{isEditing ? `Editar Proyecto (${id})` : "Registrar Nuevo Proyecto"}</h3>
          </div>
          <button
            type="button"
            className="preview-close-btn"
            onClick={closeEditModal}
            aria-label="Cerrar modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="modalProjId">Código Identificador</label>
              <input
                id="modalProjId"
                type="text"
                value={id}
                onChange={(e) => setId(e.target.value)}
                placeholder="Ej: GEF8_PE_01 o BID-022"
                required
                disabled={isEditing}
              />
            </div>
            <div className="form-group">
              <label htmlFor="modalProjAcronym">Acrónimo Institucional</label>
              <input
                id="modalProjAcronym"
                type="text"
                value={acronym}
                onChange={(e) => setAcronym(e.target.value)}
                placeholder="Ej: BOSQUES-SUR"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="modalProjName">Nombre Completo del Proyecto</label>
            <input
              id="modalProjName"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej: Conservación y restauración de ecosistemas de montaña..."
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="modalProjStatus">Estado del Proyecto</label>
              <select
                id="modalProjStatus"
                value={status}
                onChange={(e) => setStatus(e.target.value as ProjectStatus)}
              >
                <option value="Ejecución">Ejecución</option>
                <option value="Diseño">Diseño</option>
                <option value="Cierre">Cierre</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="modalProjVis">Visibilidad para el Público (Transparencia)</label>
              <select
                id="modalProjVis"
                value={approved ? "public" : "restricted"}
                onChange={(e) => setApproved(e.target.value === "public")}
                style={{
                  fontWeight: "600",
                  backgroundColor: approved ? "#f0fdf4" : "#fef2f2",
                  color: approved ? "#166534" : "#991b1b",
                }}
              >
                <option value="public">Público (Visible en la plataforma ciudadana)</option>
                <option value="restricted">Restringido (Solo consulta interna OGCAI)</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="modalProjRegion">Ubicación / Departamento (Georreferenciación)</label>
              <select
                id="modalProjRegion"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
              >
                {DEPARTMENTS_LIST.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="modalProjAgency">Agencia Cooperante</label>
              <select
                id="modalProjAgency"
                value={agency}
                onChange={(e) => setAgency(e.target.value)}
              >
                {COOPERATING_AGENCIES.map((a) => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="modalProjFocal">Área Focal GEF</label>
              <select
                id="modalProjFocal"
                value={focal}
                onChange={(e) => setFocal(e.target.value)}
              >
                {GEF_FOCAL_AREAS.map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="modalProjAmount">Presupuesto Estimado</label>
              <input
                id="modalProjAmount"
                type="text"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Ej: US$ 4 500 000"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="modalProjStart">Fecha de Inicio</label>
              <input
                id="modalProjStart"
                type="date"
                value={start}
                onChange={(e) => setStart(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="modalProjEnd">Fecha de Término</label>
              <input
                id="modalProjEnd"
                type="date"
                value={end}
                onChange={(e) => setEnd(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="modalProjDesc">Objetivo y Descripción General</label>
            <textarea
              id="modalProjDesc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Breve resumen de los componentes, metas y beneficiarios directos..."
            />
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "24px", borderTop: "1px solid #e2e8f0", paddingTop: "16px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", color: "#64748b" }}>
              <MapPin size={14} color="#005a36" />
              <span>Coordenadas asignadas automáticamente según departamento</span>
            </div>

            <div style={{ display: "flex", gap: "10px" }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={closeEditModal}
              >
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary">
                {isEditing ? "Guardar Cambios" : "Crear Proyecto"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
