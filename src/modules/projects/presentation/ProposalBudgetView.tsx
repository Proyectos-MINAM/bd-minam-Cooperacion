import type { Project } from "../domain/Project";
import { ArrowLeft } from "lucide-react";
import { printProjectTechSheet } from "./ProjectPrintSheet";

export function ProposalBudgetView({project,onBack}:{project:Project;onBack:()=>void}) {
 const f=project.finance;
 const rows:[string,number|undefined][]=[["Donación",f?.donationUSD],["PPG",f?.ppgUSD ?? f?.national?.ppgUSD],["FEE",f?.feeUSD ?? f?.national?.executionFeeUSD],["Cofinanciamiento",f?.cofinancingUSD ?? f?.national?.cofinancingCountryUSD],["Presupuesto total del proyecto",f?.totalProjectUSD]];
 const money=(v?:number)=>v===undefined||v===null?"—":v.toLocaleString("en-US",{style:"currency",currency:"USD"});
 return <div><div className="apec-toolbar"><button className="apec-toolbar-link" onClick={onBack}><ArrowLeft size={14}/> Volver</button><button className="apec-toolbar-link" onClick={()=>printProjectTechSheet(project)}>Imprimir ficha</button></div><h3>Presupuesto del proyecto</h3><table className="apec-cell-table"><thead><tr><th>Fuente de financiamiento</th><th>Monto (USD)</th></tr></thead><tbody>{rows.map(([label,v])=><tr key={label}><td>{label}</td><td>{money(v)}</td></tr>)}</tbody></table>{f?.sourceNote&&<p>{f.sourceNote}</p>}<h3>Presupuesto por componentes</h3><table className="apec-cell-table"><thead><tr><th>Componente</th><th>Monto (USD)</th></tr></thead><tbody>{project.components?.length?project.components.map(c=><tr key={c.number}><td>{c.title}</td><td>{money(c.budgetUSD)}</td></tr>):<tr><td colSpan={2}>Sin información registrada.</td></tr>}</tbody></table></div>;
}
