import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

export type ContextField = { key: string; label: string; value: string; kind?: "date" | "text" | "multiline"; options?: string[] };

export function ExecutionContextEditor({ title, section, fields, onClose, onAccept }: {
  title: string; section: string; fields: ContextField[]; onClose: () => void; onAccept: (values: Record<string,string>) => void;
}) {
  const [draft,setDraft] = useState(()=>Object.fromEntries(fields.map(f=>[f.key,f.value])));
  const form = useRef<HTMLFormElement>(null);
  useEffect(()=>{
    const previous = document.activeElement as HTMLElement | null;
    form.current?.querySelector<HTMLElement>("input,textarea,select")?.focus();
    return ()=>previous?.focus();
  },[]);
  const changed = fields.some(f=>draft[f.key]!==f.value);
  return <div className="modal-overlay" onKeyDown={e=>{if(e.key==="Escape")onClose();}}>
    <div className="modal-content execution-context-dialog" role="dialog" aria-modal="true" aria-labelledby="execution-context-title">
      <div className="modal-header"><div><small className="execution-context-kicker">{section}</small><h3 id="execution-context-title">Editar {title}</h3></div><button type="button" className="preview-close-btn" aria-label="Cerrar" onClick={onClose}><X size={18}/></button></div>
      <form ref={form} className="execution-context-body" onSubmit={e=>{e.preventDefault();onAccept(draft);}}>
        <div className="execution-context-fields">
          {fields.map(f=><label key={f.key} className={f.kind==="multiline"?"execution-context-wide":""}>
            <span>{f.label}</span>
            {f.options ? <select className="execution-field" value={draft[f.key]} onChange={e=>setDraft(p=>({...p,[f.key]:e.target.value}))}>{Array.from(new Set([f.value,...f.options])).map(v=><option key={v}>{v}</option>)}</select> :
             f.kind==="multiline" ? <textarea className="execution-field" rows={3} value={draft[f.key]} onChange={e=>setDraft(p=>({...p,[f.key]:e.target.value}))}/> :
             <input className="execution-field" type={f.kind==="date" && (!draft[f.key] || /^\d{4}-\d{2}-\d{2}$/.test(draft[f.key]))?"date":"text"} value={draft[f.key]} onChange={e=>setDraft(p=>({...p,[f.key]:e.target.value}))}/>}
          </label>)}
        </div>
        <div className="execution-context-footer"><small>Los cambios se guardan desde la ficha.</small><button className="btn btn-secondary" type="button" onClick={onClose}>Cancelar</button><button className="btn btn-primary" type="submit" disabled={!changed}>Aceptar</button></div>
      </form>
    </div>
  </div>;
}
