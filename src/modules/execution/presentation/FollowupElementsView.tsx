import type { ReactNode } from "react";
import type { ExecutionCoreIndicator } from "../domain/ExecutionRecord";
import {followupRows, followupText, type FollowupKind} from "../application/followupElements";
import {FormattedText} from "./FormattedText";

export function FollowupElementsView({rows,componentTitles,edit,document}:{rows:ExecutionCoreIndicator[];componentTitles:readonly string[];edit:(focus:string,label:string)=>ReactNode;document:(label:string,key:string)=>ReactNode}) {
  return <>{(["indicator","component"] as FollowupKind[]).map(kind=>{
    const indicator=kind==="indicator";
    const label=indicator?"A. Indicadores FMAM":"B. Componentes";
    const items=followupRows(rows,kind,componentTitles);
    return <section key={kind} className="execution-followup-group" aria-label={label}>
      <div className="execution-followup-heading"><h4>{label}</h4>{edit(kind,label)}</div>
      <table className="apec-cell-table execution-followup-table">
        <thead><tr><th scope="col">{indicator?"Indicador / Core indicators FMAM":"Componente"}</th><th scope="col">{indicator?"Indicadores y metas":"Resultados"}</th><th scope="col">Evidencia (archivo o enlace)</th></tr></thead>
        <tbody>{items.length?items.map(({item,index})=><tr key={item.code}>
          <td><div className="execution-followup-name">{item.componentOrIndicator.trim()}</div>{edit("row:"+index,item.componentOrIndicator)}</td>
          <td><FormattedText value={followupText(indicator?item.targets:item.results)}/></td>
          <td>{document(`Evidencia ${item.code}`,`I. Indicadores|${item.code}|evidencia`)}</td>
        </tr>):<tr><td colSpan={3} className="execution-followup-empty">Sin registros.</td></tr>}</tbody>
      </table>
    </section>;
  })}</>;
}
