import { useState } from "react";
import type { ProjectExecutionRecord } from "../domain/ExecutionRecord";

const sectionNames: Record<string, string> = {
  coreIndicators: "I. Indicadores", baseDocuments: "II. Documentos base",
  governance: "III. Gobernanza", planningInstruments: "IV. Planificación",
  changeControls: "V. Control de cambios", ugpStaff: "VI. Personal UGP",
  goodsAndServices: "VII. Bienes y servicios", inceptionWorkshop: "VIII. Taller de inicio",
  monitoring: "IX. Monitoreo y evaluaciones", communications: "X. Comunicaciones",
  riskManagement: "XI. Gestión de riesgos", knowledgeManagement: "XII. Conocimiento",
  closure: "XIII. Cierre", alerts: "Alertas y asuntos pendientes",
};

const read = (value: unknown, path: (string | number)[]): unknown => path.reduce<unknown>(
  (entry, part) => entry && typeof entry === "object" ? (entry as Record<string, unknown>)[String(part)] : undefined, value);

function setAtPath(target: Record<string, unknown>, path: (string | number)[], value: string | number) {
  let current: Record<string, unknown> = target;
  path.slice(0, -1).forEach(segment => { current = current[String(segment)] as Record<string, unknown>; });
  current[String(path[path.length - 1])] = value;
}

const skip = new Set(["projectId", "id", "number", "code", "data", "attachment", "documentAttachments", "documentLinks", "auditTrail", "validation"]);

export function ExecutionRecordEditor({ record, onSave, onClose }: {
  record: ProjectExecutionRecord;
  onSave: (updated: ProjectExecutionRecord, changes: string[]) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState<ProjectExecutionRecord>(() => structuredClone(record));
  const [section, setSection] = useState("coreIndicators");
  const [changed, setChanged] = useState<string[]>([]);
  const update = (path: (string | number)[], value: string) => {
    const original = read(record, path);
    const parsed: string | number = typeof original === "number" && /^-?\d+(\.\d+)?$/.test(value)
      ? Number(value) : value;
    setDraft(prev => {
      const next = structuredClone(prev);
      setAtPath(next as unknown as Record<string, unknown>, path, parsed);
      return next;
    });
    const key = path.map(String).join(".");
    setChanged(prev => prev.includes(key) ? prev : [...prev, key]);
  };
  const render = (value: unknown, path: (string | number)[]): React.ReactNode => {
    if (typeof value === "string" || typeof value === "number") {
      const key = path.map(String).join(".");
      const label = String(path.at(-1));
      const valueString = String(value);
      const type = /^\d{4}-\d{2}-\d{2}$/.test(valueString) ? "date" : "text";
      return <label className="execution-record-editor-field" key={key}>
        <span>{label}</span>
        {valueString.length > 90 ? <textarea className="execution-field" value={valueString} rows={2} onChange={e=>update(path,e.target.value)}/>
          : <input className="execution-field" type={type} value={valueString} onChange={e=>update(path,e.target.value)}/>}
      </label>;
    }
    if (!value || typeof value !== "object") return null;
    if (Array.isArray(value)) return value.map((item,index)=><div className="execution-record-editor-group" key={[...path,index].join(".")}>
      <strong>Registro {index + 1}</strong>{render(item,[...path,index])}
    </div>);
    return Object.entries(value as Record<string, unknown>).filter(([key])=>!skip.has(key))
      .map(([key,item]) => <div key={[...path,key].join(".")}>
        {Boolean(item) && typeof item === "object" && <strong className="execution-record-editor-subheading">{key}</strong>}
        {render(item,[...path,key])}
      </div>);
  };

  return <div className="modal-overlay" onClick={onClose}>
    <div className="modal-content" role="dialog" aria-modal="true" aria-label="Editar información de seguimiento" style={{width:"min(950px,96vw)",maxWidth:"950px",maxHeight:"90vh",overflow:"auto"}} onClick={e=>e.stopPropagation()}>
      <div className="modal-header"><h3>Editar información de seguimiento</h3><button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>Cerrar</button></div>
      <div style={{padding:"16px"}}>
        <p>Seleccione una sección. Los cambios se incorporan a la ficha y quedan pendientes de guardar.</p>
        <label>Sección <select className="execution-field" value={section} onChange={e=>setSection(e.target.value)}>
          {Object.entries(sectionNames).map(([key,label])=><option key={key} value={key}>{label}</option>)}
        </select></label>
        <div className="execution-record-editor-list">{render(read(draft,[section]),[section])}</div>
        <div className="execution-print-actions"><span>{changed.length} campos modificados</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>Cancelar</button>
          <button type="button" className="btn btn-primary btn-sm" disabled={!changed.length} onClick={()=>onSave(draft,changed)}>Aplicar cambios</button>
        </div>
      </div>
    </div>
  </div>;
}
