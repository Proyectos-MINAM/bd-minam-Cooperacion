import {useState} from "react";
import type {Amount,FinancialYear} from "../execution/application/financialExecution";
import {reportValue} from "./model";
import {financialSeries,quarterlyPeriods,annualPeriods,cumulativePeriods,positiveShare,knownSum,type Period} from "./financialChartsModel";
const usd=(v:Amount)=>v===null?"Sin dato":"USD "+reportValue(v,"money");
const pct=(v:Amount)=>v===null?"—":reportValue(v,"percent");
const quarterColors=["#165c91","#178a91","#ad477c","#8b7242"];
const seriesColors={planned:"#165c91",actual:"#13804b"};
const sum=(v:Amount[])=>knownSum(v)??0;
function Legend({items}:{items:{color:string;label:string}[]}){
 return <div className="financial-legend">{items.map(i=><span key={i.label}><i style={{background:i.color}}/>{i.label}</span>)}</div>;
}
function AnnualStrip({label,total,values,scale,source,unallocatedLabel}:{label:string;total:Amount;values:Amount[];scale:number;source?:string;unallocatedLabel:string}){
 const subtotal=sum(values),unallocated=total===null||total-subtotal<=0.02?0:Math.max(0,total-subtotal);
 return <div className="financial-strip"><div className="financial-strip-heading"><h3>{label}</h3><strong>{usd(total)}</strong></div>
  {total===null&&!values.some(v=>v!==null)?<div className="financial-empty-bar">Sin información registrada</div>:<div className="financial-strip-track" aria-label={label}>
   {values.map((v,i)=>v!==null&&v>0?<div key={i} className="financial-strip-segment" title={`T${i+1}: ${usd(v)}`} style={{width:v/scale*100+"%",background:quarterColors[i]}}><span>T{i+1}</span></div>:null)}
   {unallocated>0&&<div className="financial-strip-segment financial-unallocated" style={{width:unallocated/scale*100+"%"}} title={`${unallocatedLabel}: ${usd(unallocated)}`}/>}
  </div>}
  <div className="financial-strip-labels">{values.map((v,i)=><div key={i}><span style={{color:quarterColors[i]}}>T{i+1}</span><strong>{usd(v)}</strong></div>)}</div>
  {unallocated>0&&<small className="report-note">{unallocatedLabel}: {usd(unallocated)}</small>}{source&&<small className="report-note">{source}</small>}
 </div>;
}
function Comparison({rows,title}:{rows:Period[];title:string}){
 const max=Math.max(1,...rows.flatMap(r=>[r.planned??0,r.actual??0]));
 const stepMax=Math.ceil(max/Math.pow(10,Math.floor(Math.log10(max))))*Math.pow(10,Math.floor(Math.log10(max)));
 const width=Math.max(480,rows.length*82+90),height=250,left=72,right=24,top=18,bottom=40;
 const x=(i:number)=>left+(rows.length===1?(width-left-right)/2:i*(width-left-right)/(rows.length-1));
 const y=(v:number)=>height-bottom-v/stepMax*(height-top-bottom);
 return <section className="report-chart financial-comparison"><h2>{title}</h2><Legend items={[{color:seriesColors.planned,label:"Presupuestado inicial"},{color:seriesColors.actual,label:"Ejecutado registrado"}]}/>
  <div className="financial-svg-scroll"><svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={title}>
   {[0,.25,.5,.75,1].map(f=><g key={f}><line x1={left} x2={width-right} y1={y(stepMax*f)} y2={y(stepMax*f)} stroke="#e1e8e3"/><text x={left-8} y={y(stepMax*f)+4} textAnchor="end" fill="#52655a" fontSize="11">{new Intl.NumberFormat("es-PE",{notation:"compact",maximumFractionDigits:1}).format(stepMax*f)}</text></g>)}
   {rows.map((r,i)=><text key={i} x={x(i)} y={height-16} textAnchor="middle" fill="#52655a" fontSize="12">{r.label}</text>)}
   {(["planned","actual"] as const).map(key=><g key={key}>{rows.map((r,i)=>r[key]!==null&&i>0&&rows[i-1][key]!==null?<line key={"l"+i} x1={x(i-1)} y1={y(rows[i-1][key]!)} x2={x(i)} y2={y(r[key]!)} stroke={seriesColors[key]} strokeWidth="2.6" strokeDasharray={key==="actual"&&(r.partial||rows[i-1].partial)?"5 4":undefined}/>:null)}
   {rows.map((r,i)=>r[key]!==null?<circle key={i} cx={x(i)} cy={y(r[key]!)} r="4.5" fill={key==="actual"&&r.partial?"white":seriesColors[key]} stroke={seriesColors[key]} strokeWidth="2"><title>{r.label} · {usd(r[key])}{key==="actual"&&r.partial?" (parcial)":""}</title></circle>:null)}</g>)}
  </svg></div><div className="report-scroll"><table className="apec-cell-table report-detail-table financial-values"><thead><tr><th>Periodo</th><th>Presupuestado (USD)</th><th>Ejecutado (USD)</th></tr></thead><tbody>{rows.map(r=><tr key={r.label}><td>{r.label}</td><td>{usd(r.planned)}</td><td>{usd(r.actual)}{r.actual!==null&&r.partial?" · parcial":""}</td></tr>)}</tbody></table></div>
 </section>;
}
function Accumulated({rows,denominator,title,baseLabel}:{rows:Period[];denominator:Amount;title:string;baseLabel:string}){
 const plans=cumulativePeriods(rows,"planned",denominator),actuals=cumulativePeriods(rows,"actual",denominator);
 const observed=Math.max(0,...plans.map(r=>r.percent??0),...actuals.map(r=>r.percent??0));
 const step=observed<=10?1:observed<=50?5:10;
 const max=Math.max(step,Math.ceil(observed/step)*step);
 return <section className="report-chart financial-accumulated"><h2>{title}</h2><p className="report-note">Base: {baseLabel} · {usd(denominator)}. Cada periodo añade su importe al anterior; no se suman porcentajes calculados con bases diferentes.</p>
 <Legend items={[{color:"#a7b9ab",label:"Acumulado anterior"},{color:seriesColors.planned,label:"Programado del periodo"},{color:seriesColors.actual,label:"Ejecutado del periodo"}]}/>
 <div className="financial-scale"><span>0 %</span><span>{pct(max/2)}</span><span>{pct(max)}</span></div>
 {rows.map((r,i)=><div className="financial-accum-row" key={r.label}><h3>{r.label}</h3>{([{label:"Programado",series:plans[i],color:seriesColors.planned},{label:"Ejecutado",series:actuals[i],color:seriesColors.actual}]).map(s=><div key={s.label} className="financial-accum-line"><span>{s.label}</span><div className="financial-accum-track" title={usd(s.series.subtotal)} aria-hidden="true"><div style={{width:(positiveShare(s.series.previous,denominator)??0)/max*100+"%",background:"#a7b9ab"}}/><div style={{width:(positiveShare(s.series.current,denominator)??0)/max*100+"%",background:s.color}}/></div><strong>{pct(s.series.percent)}{s.series.incomplete&&s.series.percent!==null?"*":""}</strong><small>{usd(s.series.subtotal)}{s.series.current===null?" · sin dato del periodo":""}</small></div>)}</div>)}
 <p className="report-note">* Subtotal de periodos con datos; no equivale al acumulado oficial completo si hay periodos pendientes. Las cifras acumuladas oficiales de los reportes se conservan en la ficha.</p></section>;
}
export function FinancialCharts({matrix,years,projectBudget}:{matrix:FinancialYear;years:FinancialYear[];projectBudget:Amount}){
 const [quarterBasis,setQuarterBasis]=useState<"project"|"annual">("project");
 const f=financialSeries(matrix),quarterRows=quarterlyPeriods(matrix),annualRows=annualPeriods(years);
 const scale=Math.max(1,f.initial??0,f.modified??0,f.actual??0,sum(f.initialQuarters),sum(f.revisedQuarters),sum(f.actualQuarters));
 const base=quarterBasis==="annual"?f.initial:projectBudget;
 return <div className="financial-dashboard">
  <section className="report-chart financial-annual"><h2>Ejecución financiera anual · {matrix.year??"Sin ejercicio"}</h2><Legend items={quarterColors.map((color,i)=>({color,label:"T"+(i+1)}))}/>
   <AnnualStrip label="Presupuesto inicial" total={f.initial} values={f.initialQuarters} scale={scale} source={matrix.originalPlan?.source?"Fuente: "+matrix.originalPlan.source:undefined} unallocatedLabel="Presupuesto sin desglose trimestral"/>
   <AnnualStrip label="Presupuesto reprogramado" total={f.modified} values={f.revisedQuarters} scale={scale} source={f.modified===null?"Sin reprogramación registrada":undefined} unallocatedLabel="Monto reprogramado sin desglose trimestral confirmado"/>
   <AnnualStrip label="Ejecutado" total={f.actual} values={f.actualQuarters} scale={scale} unallocatedLabel="Sin desglose"/>
   <p className="report-note">Las tres barras comparten escala monetaria. Un trimestre sin datos de ejecución no es un cero; el espacio restante no representa gasto.</p>
  </section>
  <Comparison rows={annualRows} title="Presupuestado vs. ejecutado · histórico anual"/>
  <Accumulated rows={annualRows} denominator={projectBudget} title="Avance acumulado por año" baseLabel="Presupuesto total del proyecto"/>
  <Comparison rows={quarterRows} title={`Presupuestado vs. ejecutado · trimestres ${matrix.year??""}`}/>
  <div className="financial-base-select"><label>Base del acumulado trimestral<select value={quarterBasis} onChange={e=>setQuarterBasis(e.target.value==="annual"?"annual":"project")}><option value="project">Presupuesto total del proyecto</option><option value="annual">Presupuesto inicial del ejercicio</option></select></label></div>
  <Accumulated rows={quarterRows} denominator={base} title={`Avance acumulado por trimestre · ${matrix.year??""}`} baseLabel={quarterBasis==="annual"?"Presupuesto inicial del ejercicio":"Presupuesto total del proyecto"}/>
 </div>;
}
