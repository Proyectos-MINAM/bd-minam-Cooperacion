import { useState } from "react";
import type { ContractAddendum } from "../domain/ExecutionRecord";

export function ExecutionAddendumForm({ items, editing, onAdd, renderLink }: {
  items: ContractAddendum[];
  editing: boolean;
  onAdd: (item: ContractAddendum) => void;
  renderLink: (label: string, url?: string) => React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<ContractAddendum["type"]>("Plazo");
  return <div className="execution-subsection">
    <strong>Adendas contractuales</strong>
    {items.length === 0 ? <p>Sin adendas registradas.</p> : <table className="apec-cell-table"><thead><tr><th>N° / Tipo</th><th>Fecha</th><th>Documento</th><th>Descripción y modificaciones</th></tr></thead><tbody>{items.map(a => <tr key={a.id}><td>{a.number} · {a.type}</td><td className="execution-mono">{a.approvalDate}</td><td>{renderLink(a.documentCode, a.documentUrl)}</td><td>{a.description}{a.newEndDate && <div>Nueva fecha de término: {a.newEndDate}</div>}{a.additionalAmount && <div>Monto adicional: {a.additionalAmount}</div>}</td></tr>)}</tbody></table>}
    {editing && !open && <button type="button" className="btn btn-secondary btn-sm" onClick={() => setOpen(true)}>+ Registrar Adenda</button>}
    {editing && open && <form className="execution-form" onSubmit={e => {
      e.preventDefault();
      const data = new FormData(e.currentTarget);
      const get = (key: string) => String(data.get(key) ?? "").trim();
      if (!get("code") || !get("description")) return;
      onAdd({ id: crypto.randomUUID(), number: Math.max(0, ...items.map(a => a.number)) + 1, type, approvalDate: get("date"), documentCode: get("code"), documentUrl: get("url") || undefined, description: get("description"), newEndDate: get("end") || undefined, additionalAmount: get("amount") || undefined });
      setOpen(false);
    }}>
      <label>Tipo<select className="execution-field" value={type} onChange={e => setType(e.target.value as ContractAddendum["type"])}>{["Plazo", "Monto", "Obligaciones/Alcance", "Mixta"].map(t => <option key={t}>{t}</option>)}</select></label>
      <label>Fecha de aprobación<input className="execution-field" type="date" name="date" required/></label>
      <label>Código de documento<input className="execution-field" name="code" required/></label>
      <label>Enlace al documento (https://)<input className="execution-field" type="url" pattern="https?://.+" name="url"/></label>
      <label>Descripción<textarea className="execution-field" name="description" required/></label>
      {(type === "Plazo" || type === "Mixta") && <label>Nueva fecha de término<input className="execution-field" type="date" name="end" required={type === "Plazo"}/></label>}
      {(type === "Monto" || type === "Mixta") && <label>Monto adicional (indicar moneda)<input className="execution-field" name="amount" required={type === "Monto"}/></label>}
      <div><button type="submit" className="btn btn-primary btn-sm">Registrar adenda</button>{" "}<button type="button" className="btn btn-secondary btn-sm" onClick={() => setOpen(false)}>Cancelar</button></div>
    </form>}
  </div>;
}
