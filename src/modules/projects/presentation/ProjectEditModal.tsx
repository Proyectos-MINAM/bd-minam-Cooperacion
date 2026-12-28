import React, { useState, useEffect } from "react";
import { Edit3, PlusCircle, X, MapPin } from "lucide-react";
import { useProjects } from "../application/ProjectsContext";
import { DEPARTMENT_COORDS, DEPARTMENTS_LIST, GEF_FOCAL_AREAS, COOPERATING_AGENCIES } from "../../gis/domain/coordinates";
import { PROJECT_TYPE_OPTIONS, type Project, type ProjectStatus, type ProjectType, type ProjectScope } from "../domain/Project";
import { formatProjectStage, formatProjectType } from "../domain/technicalSheetFormatting";
import {useUnsavedChanges,confirmNavigation} from "../../../core/unsavedChanges";

export const ProjectEditModal: React.FC = () => {
  const { isEditModalOpen, closeEditModal, editingProject, saveProject, projects, showToast } = useProjects();

  const isEditing = Boolean(editingProject);

  const [id, setId] = useState("");
  const [name, setName] = useState("");
  const [acronym, setAcronym] = useState("");
  const [year, setYear] = useState<number | "">("");
  const [type, setType] = useState<ProjectType>("Proyecto Individual");
  const [scope, setScope] = useState<ProjectScope>("Nacional");
  const [status, setStatus] = useState<ProjectStatus>("Ejecución");
  const [approved, setApproved] = useState(false);
  const [region, setRegion] = useState("");
  const [country, setCountry] = useState("");
  const [entity, setEntity] = useState("");
  const [agency, setAgency] = useState("");
  const [focal, setFocal] = useState("");
  const [amount, setAmount] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [description, setDescription] = useState("");
  const [fund,setFund]=useState("");
  const [gefPhase,setGefPhase]=useState("");
  const [dirty,setDirty]=useState(false);
  useUnsavedChanges(isEditModalOpen&&dirty);
  const requestClose=()=>{if(confirmNavigation())closeEditModal();};

  useEffect(() => {
    setDirty(false);
    if (editingProject) {
      setId(editingProject.id);
      setName(editingProject.name);
      setAcronym(editingProject.acronym || "");
      setYear(editingProject.year);
      setType((formatProjectType(editingProject.type, editingProject.id) || "Proyecto Individual") as ProjectType);
      setScope(editingProject.scope as ProjectScope);
      setStatus(formatProjectStage(editingProject.status));
      setApproved(editingProject.approved);
      setRegion(editingProject.region || "");
      setCountry(editingProject.country || "");
      setEntity(editingProject.entity || "");
      setAgency(editingProject.agency || "");
      setFocal(editingProject.focal || "");
      setAmount(editingProject.amount || "");
      setStart(editingProject.start || "");
      setEnd(editingProject.end || "");
      setDescription(editingProject.description || "");
      setFund(editingProject.fund || "");
      setGefPhase(editingProject.gefPhase || "");
    } else {
      setId("");
      setName("");
      setAcronym("");
      setYear("");
      setType("Proyecto Individual");
      setScope("Nacional");
      setStatus("Ejecución");
      setApproved(false);
      setRegion("");
      setCountry("");
      setEntity("");
      setAgency("");
      setFocal("");
      setAmount("");
      setStart("");
      setEnd("");
      setDescription("");
      setFund("");
      setGefPhase("");
    }
  }, [editingProject, isEditModalOpen]);

  const [saving,setSaving] = useState(false);
  if (!isEditModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving || !id.trim() || !name.trim()) return;
    if (!isEditing && projects.some(p=>p.id===id.trim())) {showToast("El ID ya existe. Edite el expediente existente.",false); return;}
    if (start && end && end < start) {showToast("La fecha final no puede ser anterior al inicio.",false);return;}
    if (!year || !Number.isInteger(Number(year))) {showToast("Ingrese el año real del proyecto.",false);return;}

    const coords: [number,number] = editingProject?.region === region ? editingProject.coords : DEPARTMENT_COORDS[region] || [0,0];

    const rawAmount = amount.trim().replace(/^US\$\s*|^USD\s*/i,"").replace(/\s/g,"");
    const validAmount = /^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(rawAmount);
    const amountUSD = amount === editingProject?.amount ? editingProject.amountUSD : rawAmount ? Number(rawAmount.replace(/,/g,"")) : undefined;
    if (amount !== editingProject?.amount && rawAmount && (!validAmount || !Number.isFinite(amountUSD))) {showToast("Ingrese un presupuesto USD válido (ej. 1234.56).",false);return;}

    const projectData: Project = {
      ...editingProject,
      id: id.trim(),
      name,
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
      description,
      fund: fund.trim() || undefined,
      gefPhase: gefPhase.trim() || undefined,
      treaty: editingProject?.treaty,
      coords,
      docs: editingProject ? editingProject.docs : [],
      finance: editingProject?.finance,
      governance: editingProject?.governance,
      impact: editingProject?.impact,
    };

    setSaving(true);
    try { await saveProject(projectData); } catch { /* el contexto muestra el error; se conserva el formulario */ } finally {setSaving(false);}
  };

  return (
    <div className="modal-overlay" onClick={requestClose}>
      <div className="modal-content" style={{ maxWidth: "680px" }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            {isEditing ? <Edit3 size={18} color="#005a36" /> : <PlusCircle size={18} color="#005a36" />}
            <h3>{isEditing ? `Editar Proyecto (${id})` : "Registrar Nuevo Proyecto"}</h3>
          </div>
          <button
            type="button"
            className="preview-close-btn"
            onClick={requestClose}
            aria-label="Cerrar modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} onChangeCapture={()=>setDirty(true)}>
          <div className="form-row">
            <div className="form-group"><label htmlFor="modalFund">Fondo</label><input id="modalFund" value={fund} onChange={e=>setFund(e.target.value)} placeholder="Ej. GEF"/></div>
            <div className="form-group"><label htmlFor="modalGefPhase">Reposición GEF</label><input id="modalGefPhase" value={gefPhase} onChange={e=>setGefPhase(e.target.value)} placeholder="Ej. GEF-7"/></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label htmlFor="modalEntity">Entidad del Sector Ambiente</label><input id="modalEntity" value={entity} onChange={e=>setEntity(e.target.value)}/></div>
            <div className="form-group"><label htmlFor="modalCountry">País</label><input id="modalCountry" value={country} onChange={e=>setCountry(e.target.value)}/></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label htmlFor="modalScope">Ámbito</label><select id="modalScope" value={scope} onChange={e=>setScope(e.target.value as ProjectScope)}><option>Nacional</option><option>Regional</option><option>Global</option></select></div>
            <div className="form-group"><label htmlFor="modalType">Tipo</label><select id="modalType" value={type} onChange={e=>setType(e.target.value as ProjectType)}>{PROJECT_TYPE_OPTIONS.map(opt=><option key={opt} value={opt}>{opt}</option>)}</select></div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="modalProjId">ID</label>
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
            <div className="form-group"><label htmlFor="modalProjYear">Año</label><input id="modalProjYear" type="number" min="1900" max="2100" required value={year} onChange={e=>setYear(e.target.value ? Number(e.target.value) : "")}/></div>
            <div className="form-group">
              <label htmlFor="modalProjStatus">Etapa del Proyecto</label>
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

          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="modalProjRegion">Ubicación / Departamento (Georreferenciación)</label>
              <select
                id="modalProjRegion"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
              >
                {!DEPARTMENTS_LIST.includes(region) && <option value={region}>{region || "Sin registrar"}</option>}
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
                {!COOPERATING_AGENCIES.includes(agency) && <option value={agency}>{agency || "Sin registrar"}</option>}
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
                {!GEF_FOCAL_AREAS.includes(focal) && <option value={focal}>{focal || "Sin registrar"}</option>}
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
                onClick={requestClose}
              >
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {isEditing ? "Guardar Cambios" : "Crear Proyecto"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
