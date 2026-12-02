/** A missing date is always pending; combined fields retain their reference. */
export function ExecutionDateField({value,onChange,label,combined=false}:{value:string;onChange:(value:string)=>void;label:string;required?:boolean;combined?:boolean}) {
  const match=value.match(/\b\d{4}-\d{2}-\d{2}\b/);
  const date=match?.[0]||"";
  const detail=(match?value.replace(match[0],""):value.replace(/^Pendiente\s*/i,"")).replace(/^\s*\(|\)\s*$/g,"").replace(/\(\s*\)/g,"").trim();
  const reference=/^(N\/A|Programado(?: según cronograma)?|Por definir|En formulación|—)$/i.test(detail)?"":detail;
  const compose=(next:string,ref:string)=>combined&&ref.trim()? (next||"Pendiente")+" ("+ref.trim()+")":next||"Pendiente";
  return <div className="execution-date-control">
    <input type="date" className="execution-field" aria-label={label} lang="es-PE" value={date} onChange={e=>onChange(compose(e.target.value,reference))} onClick={e=>{try{e.currentTarget.showPicker?.();}catch{/* Native keyboard entry remains available. */}}}/>
    {!date&&<small className="execution-date-pending">Pendiente</small>}
    {combined&&<input type="text" className="execution-field" aria-label={label+" · referencia"} placeholder="Referencia o detalle (opcional)" value={reference} onChange={e=>onChange(compose(date,e.target.value))}/>}
  </div>;
}
