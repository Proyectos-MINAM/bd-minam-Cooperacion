import type { ContractAddendum } from "../domain/ExecutionRecord";

export function ExecutionAddendumList({ items, renderLink }: {
  items: ContractAddendum[];
  renderLink: (label: string, url: string | undefined, id: string) => React.ReactNode;
}) {
  if (!items.length) return null;
  return <div className="execution-subsection">
    <strong>Adendas contractuales</strong>
    <table className="apec-cell-table"><thead><tr><th>N° / Tipo</th><th>Fecha</th><th>Documento</th><th>Descripción y modificaciones</th></tr></thead>
      <tbody>{items.map(a => <tr key={a.id}><td>{a.number} · {a.type}</td><td className="execution-mono">{a.approvalDate}</td><td>{renderLink(a.documentCode, a.documentUrl, a.id)}</td><td>{a.description}{a.newEndDate && <div>Nueva fecha de término: {a.newEndDate}</div>}{a.additionalAmount && <div>Monto adicional: {a.additionalAmount}</div>}</td></tr>)}</tbody>
    </table>
  </div>;
}
