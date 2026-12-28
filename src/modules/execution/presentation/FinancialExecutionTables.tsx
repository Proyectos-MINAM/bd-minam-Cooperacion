import type {ReactNode} from "react";
import {Plus} from "lucide-react";
import {type Amount,type FinancialYear,type FinancialRow,type PhysicalYear,appendQuarter,nextFinancialYear,emptyFinancialRow,emptyPhysical,emptyPhysicalQuarter,quarterLabels,quarterMonths,financialTotals,effectiveBudget,effectiveTotalBudget,annualExecuted,percentage,sumAmounts,money,percent,financialEvidenceKey,fourthQuarterRemaining} from "../application/financialExecution";
import "./financialExecution.css";

type Props={years:FinancialYear[];kind:"financial"|"physical";onChange?:(years:FinancialYear[])=>void;document:(key:string,label:string)=>ReactNode;hasEvidence?:(key:string)=>boolean};
const inputAmount=(value:Amount,onChange:(v:Amount)=>void,label:string,integer=false)=><input aria-label={label} className="execution-field quarterly-number" type="number" min="0" step={integer?1:"0.01"} value={value??""} onChange={e=>onChange(e.target.value===""?null:e.target.valueAsNumber)}/>;
export function FinancialExecutionTables({years,kind,onChange,document,hasEvidence}:Props){
 const editing=!!onChange;
 const update=(id:string,next:FinancialYear)=>onChange?.(years.map(y=>y.id===id?next:y));
 const financial=kind==="financial";
 return <div className="quarterly-execution">
 {years.map(y=>{
  const physical=y.physical??emptyPhysical(y.quarters);
  const rowUpdate=(id:string,patch:Partial<FinancialRow>)=>update(y.id,{...y,rows:y.rows.map(r=>r.id===id?{...r,...patch}:r)});
  const physicalUpdate=(patch:Partial<PhysicalYear>)=>update(y.id,{...y,physical:{...physical,...patch}});
  const totals=financialTotals(y);
  const field=(v:Amount,set:(v:Amount)=>void,label:string,integer=false)=>editing?inputAmount(v,set,label,integer):integer?(v??""):money(v);
  const textField=(v:string,set:(v:string)=>void,label:string,multiline=false)=>editing?(multiline?<textarea className="execution-field" rows={2} aria-label={label} value={v} onChange={e=>set(e.target.value)}/>:<input className="execution-field" aria-label={label} value={v} onChange={e=>set(e.target.value)}/>):<span className="quarterly-text">{v}</span>;
  const rowEvidence=(r:FinancialRow)=>{
   const verificationKey=financialEvidenceKey(y.id,r.id,"verification"),poaKey=financialEvidenceKey(y.id,r.id,"poa");
   const verification=editing||!!r.verification?.trim()||!!hasEvidence?.(verificationKey),poa=editing||!!r.poa?.trim()||!!hasEvidence?.(poaKey);
   if(!verification&&!poa)return null;
   return <details className="quarterly-row-evidence" open={editing||undefined}><summary>Medios de verificación y POA</summary>
    {verification&&<div><strong>Medio de verificación</strong>{textField(r.verification,v=>rowUpdate(r.id,{verification:v}),r.label+" · Medio de verificación",true)}{(editing||hasEvidence?.(verificationKey))&&document(verificationKey,"Archivo de verificación")}</div>}
    {poa&&<div><strong>POA o equivalente</strong>{textField(r.poa,v=>rowUpdate(r.id,{poa:v}),r.label+" · POA",true)}{(editing||hasEvidence?.(poaKey))&&document(poaKey,"Archivo POA")}</div>}
   </details>;
  };
  const financialRow=(r:FinancialRow,total=false)=><tr key={r.id} className={total?"quarterly-total":undefined}>
   <th scope="row">{!total&&editing&&r.id.startsWith("custom-")?textField(r.label,v=>rowUpdate(r.id,{label:v}),"Componente o producto"):r.label}{!total&&rowEvidence(r)}</th>
   {(["accumulated","initialBudget","modifiedBudget"] as const).map((k,i)=><td key={k}>{total?money(r[k]):field(r[k],v=>rowUpdate(r.id,{[k]:v}),r.label+" · "+["Ejecución acumulada","Monto inicial POA","Monto modificado"][i])}</td>)}
   {y.quarters.map(q=>{const a=r.quarters[q]??{budget:null,executed:null};const set=(k:"budget"|"executed",v:Amount)=>rowUpdate(r.id,{quarters:{...r.quarters,[q]:{...a,[k]:v}}});return <QuarterCells key={q} values={[total?money(a.budget):field(a.budget,v=>set("budget",v),r.label+" · Presupuesto T"+q),total?money(a.executed):field(a.executed,v=>set("executed",v),r.label+" · Ejecución T"+q),percent(percentage(a.executed,a.budget))]}/>;})}
   <td>{money(annualExecuted(r,y.quarters))}</td><td>{percent(percentage(annualExecuted(r,y.quarters),total?effectiveTotalBudget(y):effectiveBudget(r)))}</td>
  </tr>;
  const physicalTotal=sumAmounts(y.quarters.map(q=>physical.quarters[q]?.executed??null));
  return <section key={y.id} className="quarterly-year">
   <div className="quarterly-year-header"><h5>Ejercicio {y.year??"sin año asignado"}</h5>{editing&&<div className="quarterly-actions">
    <label>Año <input className="execution-field quarterly-year-input" aria-label="Año de ejercicio" type="number" min="1900" max="2200" value={y.year??""} onChange={e=>update(y.id,{...y,year:e.target.value===""?null:e.target.valueAsNumber})}/></label>
    <button type="button" className="btn btn-secondary btn-sm" disabled={y.quarters.length===4} onClick={()=>update(y.id,appendQuarter(y))}><Plus size={14}/> Agregar trimestre</button>
   </div>}</div>
   {financial?<><div className="quarterly-meta" hidden={!editing&&![y.accumulatedThrough,y.preparedBy,y.preparedDate].some(v=>v?.trim())}>
    {(editing||y.accumulatedThrough?.trim())&&<label>Ejecución acumulada al {editing?<input type="date" className="execution-field" aria-label="Fecha de corte de ejecución acumulada" value={y.accumulatedThrough} onChange={e=>update(y.id,{...y,accumulatedThrough:e.target.value})}/>:y.accumulatedThrough}</label>}
    {(editing||y.preparedBy?.trim())&&<label>Autor(a) del llenado {textField(y.preparedBy??"",v=>update(y.id,{...y,preparedBy:v}),"Autor del llenado")}</label>}
    {(editing||y.preparedDate?.trim())&&<label>Fecha de llenado {editing?<input type="date" className="execution-field" aria-label="Fecha de llenado" value={y.preparedDate??""} onChange={e=>update(y.id,{...y,preparedDate:e.target.value})}/>:y.preparedDate}</label>}
   </div>
   <div className="execution-table-scroll quarterly-scroll" tabIndex={0} aria-label="Matriz de ejecución financiera"><table className="apec-cell-table quarterly-matrix quarterly-financial">
    <thead><tr><th rowSpan={2}>Componentes y/o productos</th><th rowSpan={2}>Ejecución acumulada en USD</th><th colSpan={2}>Presupuesto anual {y.year??""} (ene–dic)</th>{y.quarters.map(q=><th colSpan={3} key={q}>Avance de la ejecución financiera<br/>{quarterLabels[q]}</th>)}<th colSpan={2}>Ejecución anual {y.year??""}</th></tr>
    <tr><th>Monto inicial según POA (USD)</th><th>Monto modificado (USD)</th>{y.quarters.map(q=><QuarterHeaders key={q} values={["Presupuesto (USD)","Ejecución (USD)","% de ejecución"]} suffix={quarterMonths[q]}/>)}<th>Ejecutado (USD)</th><th>% de ejecución</th></tr></thead>
    <tbody>{y.rows.map(r=>financialRow(r))}{financialRow(totals,true)}</tbody>
   </table></div>
   {editing&&<button className="btn btn-secondary btn-sm" type="button" onClick={()=>{const row=emptyFinancialRow("custom-"+crypto.randomUUID(),"",y.quarters);const index=y.rows.findIndex(r=>r.id==="pmc");const rows=[...y.rows];rows.splice(index<0?rows.length:index,0,row);update(y.id,{...y,rows});}}><Plus size={14}/> Agregar componente o producto</button>}
   {editing&&y.quarters.includes(4)&&<button type="button" className="btn btn-secondary btn-sm" disabled={!y.rows.some(r=>r.quarters[4]?.budget===null&&fourthQuarterRemaining(r)!==null)} onClick={()=>update(y.id,{...y,rows:y.rows.map(r=>r.quarters[4]?.budget===null?{...r,quarters:{...r.quarters,4:{...r.quarters[4],budget:fourthQuarterRemaining(r)}}}:r)})}>Completar presupuesto T4 con saldo anual</button>}
   {editing&&<details className="quarterly-plan-detail"><summary>Desglose de programación presupuestal para reportería</summary>
    {editing&&<p className="quarterly-note">Registre únicamente el POA original y la reprogramación formal por trimestre. Estos montos no crean columnas de ejecución ni sustituyen los registros anteriores.</p>}
    <div className="execution-table-scroll quarterly-scroll"><table className="apec-cell-table quarterly-matrix"><thead><tr><th>Programación</th>{[1,2,3,4].map(q=><th key={q}>T{q} (USD)</th>)}<th>Fuente / documento</th></tr></thead><tbody>{(["originalPlan","revisedPlan"] as const).map(key=>{const plan=y[key]??{quarters:{},source:""};const label=key==="originalPlan"?"POA inicial":"POA reprogramado";return <tr key={key}><th scope="row">{label}</th>{([1,2,3,4] as const).map(q=><td key={q}>{field(plan.quarters[q]??null,v=>update(y.id,{...y,[key]:{...plan,quarters:{...plan.quarters,[q]:v}}}),label+" · T"+q)}</td>)}<td>{textField(plan.source,v=>update(y.id,{...y,[key]:{...plan,source:v}}),label+" · Fuente")}</td></tr>})}</tbody></table></div>
   </details>}
   </>:<>
   {(editing||physical.reprogrammedThrough?.trim())&&<label>Fecha de reprogramación {editing?<input type="date" className="execution-field" aria-label="Fecha de reprogramación" value={physical.reprogrammedThrough} onChange={e=>physicalUpdate({reprogrammedThrough:e.target.value})}/>:physical.reprogrammedThrough}</label>}
   <div className="execution-table-scroll quarterly-scroll" tabIndex={0} aria-label="Matriz de ejecución física"><table className="apec-cell-table quarterly-matrix quarterly-physical"><thead><tr><th rowSpan={2}>N.° de metas programadas según POA</th><th rowSpan={2}>N.° de metas reprogramadas</th>{y.quarters.map(q=><th colSpan={2} key={q}>Avance de ejecución física<br/>{quarterLabels[q]}</th>)}<th rowSpan={2}>N.° total de metas ejecutadas</th><th rowSpan={2}>% de avance total (respecto al año)</th><th rowSpan={2}>Medio de verificación</th></tr><tr>{y.quarters.map(q=><QuarterHeaders key={q} values={["N.° de metas programadas","N.° de metas ejecutadas"]} suffix={quarterMonths[q]}/>)}</tr></thead>
   <tbody><tr><td>{field(physical.planned,v=>physicalUpdate({planned:v}),"Metas programadas según POA",true)}</td><td>{field(physical.reprogrammed,v=>physicalUpdate({reprogrammed:v}),"Metas reprogramadas",true)}</td>{y.quarters.map(q=>{const a=physical.quarters[q]??emptyPhysicalQuarter();return <QuarterCells key={q} values={["planned","executed"].map(k=>field(a[k as "planned"|"executed"],v=>physicalUpdate({quarters:{...physical.quarters,[q]:{...a,[k]:v}}}),"Metas "+(k==="planned"?"programadas":"ejecutadas")+" T"+q,true))}/>;})}<td className="quarterly-physical-total">{physicalTotal??""}</td><td className="quarterly-physical-total">{percent(percentage(physicalTotal,physical.reprogrammed??physical.planned))}</td><td>{textField(physical.verification,v=>physicalUpdate({verification:v}),"Medio de verificación física",true)}{document("IX. Monitoreo|ejecucion-fisica|"+y.id,"Medio de verificación")}</td></tr></tbody></table></div>
   {y.quarters.map(q=>{const a=physical.quarters[q]??emptyPhysicalQuarter();const changeAchievements=(achievements:typeof a.achievements)=>physicalUpdate({quarters:{...physical.quarters,[q]:{...a,achievements}}});if(!editing&&!a.achievements.length)return null;return <div key={q}><h5>Principales logros obtenidos · {quarterLabels[q]}</h5><table className="apec-cell-table quarterly-comments"><thead><tr><th>Principales logros obtenidos</th><th>Indicador de la meta o producto</th></tr></thead><tbody>{a.achievements.map(l=><tr key={l.id}><td>{textField(l.description,v=>changeAchievements(a.achievements.map(x=>x.id===l.id?{...x,description:v}:x)),"Logro "+q,true)}</td><td>{textField(l.indicator,v=>changeAchievements(a.achievements.map(x=>x.id===l.id?{...x,indicator:v}:x)),"Indicador del logro "+q,true)}</td></tr>)}{!a.achievements.length&&<tr><td colSpan={2}>Sin logros registrados</td></tr>}</tbody></table>{editing&&<button type="button" className="btn btn-secondary btn-sm" onClick={()=>changeAchievements([...a.achievements,{id:crypto.randomUUID(),description:"",indicator:""}])}><Plus size={14}/> Agregar logro</button>}</div>;})}
   </>}
  </section>;
 })}
 {editing&&<button type="button" className="btn btn-secondary btn-sm" onClick={()=>onChange([...years,nextFinancialYear(years)])}><Plus size={14}/> Agregar ejercicio anual</button>}
 </div>;
}
function QuarterCells({values}:{values:ReactNode[]}){return <>{values.map((v,i)=><td key={i}>{v}</td>)}</>;}
function QuarterHeaders({values,suffix}:{values:string[];suffix:string}){return <>{values.map(v=><th key={v}>{v}<br/>{suffix}</th>)}</>;}
