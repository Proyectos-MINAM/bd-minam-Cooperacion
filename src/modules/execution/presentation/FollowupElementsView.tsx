import type { ReactNode } from "react";
import type { ExecutionCoreIndicator } from "../domain/ExecutionRecord";
import {followupRows, followupText, type FollowupKind} from "../application/followupElements";
import {FormattedText} from "./FormattedText";

export function FollowupElementsView({rows,componentTitles,edit,document}:{rows:ExecutionCoreIndicator[];componentTitles:readonly string[];edit:(focus:string,label:string)=>ReactNode;document:(label:string,key:string)=>ReactNode}) {
  return <>{(["indicator","component"] as FollowupKind[]).map(kind=>{
    const indicator=kind==="indicator";
    const label=indicator?"Indicadores básicos":"Componentes";
    const items=followupRows(rows,kind,componentTitles);
    return <section key={kind} className="execution-followup-group" aria-label={label}>
      <table className={`apec-cell-table execution-followup-table ${indicator?"execution-followup-indicators":"execution-followup-components"}`}>
        <thead>
          <tr>
            <th scope="col"><div className="execution-followup-th"><span>{label}</span>{edit(kind,label)}</div></th>
            {!indicator&&<th scope="col">Resultados</th>}
            <th scope="col">Evidencia (archivo o enlace)</th>
          </tr>
        </thead>
        <tbody>{items.length?items.map(({item,index})=>indicator
          ?<tr key={item.code}>
            <td>
              <div className="execution-followup-name">{item.componentOrIndicator}</div>
              {hasText(item.targets)&&<FormattedText value={followupText(item.targets)}/>}
              {edit("row:"+index,item.componentOrIndicator)}
            </td>
            <td>{document(`Evidencia ${item.code}`,`I. Indicadores|${item.code}|evidencia`)}</td>
          </tr>
          :<tr key={item.code}>
            <td><div className="execution-followup-name">{item.componentOrIndicator}</div>{edit("row:"+index,item.componentOrIndicator)}</td>
            <td><FormattedText value={followupText(item.results)}/></td>
            <td>{document(`Evidencia ${item.code}`,`I. Indicadores|${item.code}|evidencia`)}</td>
          </tr>
        ):<tr><td colSpan={indicator?2:3} className="execution-followup-empty">Sin registros.</td></tr>}</tbody>
      </table>
    </section>;
  })}</>;
}
const hasText=(value?:string)=>Boolean(value&&value.trim());
