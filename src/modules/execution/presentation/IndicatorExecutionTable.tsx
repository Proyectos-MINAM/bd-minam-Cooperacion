import {useLayoutEffect,useRef,useState} from "react";
import {Plus,Trash2} from "lucide-react";
import type {Amount} from "../application/financialExecution";
import {type IndicatorExecution,type IndicatorRow,addIndicatorYear,addIndicatorQuarter,orderedIndicators,childRows,periodKey,indicatorAmount,indicatorPercent,indicatorNumber,indicatorPercentage} from "../application/indicatorExecution";
import "./financialExecution.css";
import "./indicatorExecution.css";

export function IndicatorExecutionTable({matrix,onChange,startYear}:{matrix:IndicatorExecution;onChange?:(m:IndicatorExecution)=>void;startYear?:number}){
 const [newYear,setNewYear]=useState(String(matrix.years.at(-1)?.year?matrix.years.at(-1)!.year+1:startYear||""));
 const indicatorHeader=useRef<HTMLTableCellElement>(null);
 // Offset the second frozen column by the actual first-column width, including
 // borders and any changes caused by editing, responsive layout or font loading.
 useLayoutEffect(()=>{
  const header=indicatorHeader.current;
  const table=header?.closest("table");
  if(!header||!table)return;
  const sync=()=>table.style.setProperty("--indicator-frozen-offset",`${header.getBoundingClientRect().width}px`);
  sync();
  const observer=new ResizeObserver(sync);
  observer.observe(header);
  return ()=>observer.disconnect();
 },[]);
 const editing=!!onChange;
 const update=(id:string,patch:Partial<IndicatorRow>)=>onChange?.({...matrix,rows:matrix.rows.map(r=>r.id===id?{...r,...patch}:r)});
 const addRow=(parent?:IndicatorRow)=>{
  let code="";
  if(parent){let n=1;while(matrix.rows.some(r=>r.code===parent.code+"."+n))n++;code=parent.code+"."+n;}
  onChange?.({...matrix,rows:[...matrix.rows,{id:crypto.randomUUID(),code,label:"",target:null,quantities:{},...(parent?{parentId:parent.id}:{})}]});
 };
 const amount=(v:Amount,change:(v:Amount)=>void,label:string,calculated=false)=>editing&&!calculated?<input className="execution-field quarterly-number" aria-label={label} type="number" min="0" step="any" value={v??""} onChange={e=>change(e.target.value===""?null:e.target.valueAsNumber)}/>:indicatorNumber(v);
 const periods=matrix.years.flatMap(y=>y.quarters.map(q=>({year:y.year,q,key:periodKey(y.year,q)})));
 const year=Number(newYear),validYear=Number.isInteger(year)&&year>=1900&&year<=2200&&!matrix.years.some(y=>y.year===year);
 return <div className="indicator-execution">
 {editing&&<div className="indicator-controls">
  <div className="indicator-year-actions"><label>Nuevo año <input className="execution-field quarterly-year-input" aria-label="Nuevo año de indicadores" type="number" min="1900" max="2200" value={newYear} onChange={e=>setNewYear(e.target.value)}/></label>
  <button type="button" className="btn btn-secondary btn-sm" disabled={!validYear} onClick={()=>{onChange(addIndicatorYear(matrix,year));setNewYear(String(year+1));}}><Plus size={14}/> Agregar año</button></div>
  {matrix.years.map(y=><div className="indicator-year-actions" key={y.year}><strong>{y.year} · {y.quarters.length}/4 trimestres</strong><button type="button" className="btn btn-secondary btn-sm" disabled={y.quarters.length===4} onClick={()=>onChange(addIndicatorQuarter(matrix,y.year))}><Plus size={14}/> Agregar trimestre {y.year}</button></div>)}
 </div>}
 <div className="execution-table-scroll quarterly-scroll" tabIndex={0} aria-label="Matriz de indicadores FMAM y metas">
  <table className="apec-cell-table quarterly-matrix indicator-matrix"><thead>
   <tr><th ref={indicatorHeader} rowSpan={periods.length?3:1}>Indicador FMAM y meta</th><th className="indicator-target" rowSpan={periods.length?3:1}>Meta del proyecto</th>{matrix.years.map((y,i)=><th key={y.year} colSpan={y.quarters.length*2}>Año {i+1} – {y.year}</th>)}</tr>
   {!!periods.length&&<><tr>{periods.map(p=><th key={p.key} colSpan={2}>Acumulado al trimestre {p.q}</th>)}</tr>
   <tr>{periods.flatMap(p=>[<th key={p.key+"-qty"}>Cantidad</th>,<th key={p.key+"-pct"}>Porcentaje acumulado</th>])}</tr></>}
  </thead><tbody>
   {orderedIndicators(matrix).map(r=>{
    const calculated=childRows(matrix,r).length>0;
    const removable=!calculated&&r.target===null&&Object.values(r.quantities).every(v=>v===null);
    return <tr key={r.id} className={r.parentId?"indicator-child":calculated?"indicator-parent":undefined}>
     <th scope="row">{editing?<div className="indicator-row-edit">
      <label>Código <input className="execution-field" aria-label={"Código de indicador "+r.id} value={r.code} onChange={e=>update(r.id,{code:e.target.value})}/></label>
      <textarea className="execution-field" aria-label={"Descripción de indicador "+r.id} rows={2} value={r.label} onChange={e=>update(r.id,{label:e.target.value})}/>
      {!r.parentId&&<button type="button" className="btn btn-secondary btn-sm" onClick={()=>addRow(r)}><Plus size={14}/> Agregar subindicador</button>}
      {removable&&<button type="button" className="btn btn-secondary btn-sm" onClick={()=>onChange({...matrix,rows:matrix.rows.filter(x=>x.id!==r.id)})}><Trash2 size={14}/> Quitar fila vacía</button>}
     </div>:<><strong>{r.parentId?r.code:"Indicador "+r.code}</strong><div>{r.label}</div></>}</th>
     <td className="indicator-target">{amount(indicatorAmount(matrix,r),v=>update(r.id,{target:v}),"Meta "+r.code,calculated)}</td>
     {periods.flatMap(p=>[<td key={p.key+"-qty"}>{amount(indicatorAmount(matrix,r,p.key),v=>update(r.id,{quantities:{...r.quantities,[p.key]:v}}),"Cantidad "+r.code+" "+p.key,calculated)}</td>,<td key={p.key+"-pct"}>{indicatorPercentage(indicatorPercent(matrix,r,p.key))}</td>])}
    </tr>;
   })}
   {!matrix.rows.length&&<tr><td colSpan={2+periods.length*2}>Sin indicadores registrados</td></tr>}
  </tbody></table>
 </div>
 {editing&&<button type="button" className="btn btn-secondary btn-sm" onClick={()=>addRow()}><Plus size={14}/> Agregar indicador</button>}
 </div>;
}
