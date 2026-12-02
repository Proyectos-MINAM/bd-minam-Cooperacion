/** Keep legacy status / reference text intact while offering a calendar for every date. */
export function ExecutionDateField({value,onChange,label,required=false,combined=false}:{value:string;onChange:(value:string)=>void;label:string;required?:boolean;combined?:boolean}) {
  const match=value.match(/\b\d{4}-\d{2}-\d{2}\b/);
  const date=match?.[0]||"";
  const detail=match?value.replace(match[0],"").replace(/\(\s*\)/g,"").trim():value;
  const statuses=["Pendiente","N/A","Programado","Por definir","En formulación"];
  const status=!date?value:"";
  const setDate=(next:string)=>{
    if(combined&&match)onChange(next?value.replace(match[0],next):detail);
    else if(combined&&next&&detail&&!statuses.includes(detail))onChange(next+" ("+detail+")");
    else onChange(next);
  };
  return <div className="execution-date-control">
    <input type="date" className="execution-field" aria-label={label} lang="es-PE" value={date} required={required&&!status} onChange={e=>setDate(e.target.value)} onClick={e=>{try{e.currentTarget.showPicker?.();}catch{/* Native keyboard entry remains available. */}}}/>
    {combined&&<input type="text" className="execution-field" aria-label={label+" · referencia"} placeholder="Referencia o detalle (opcional)" value={date?detail:statuses.includes(status)?"":detail} onChange={e=>onChange(date?[date,e.target.value].filter(Boolean).join(" "):e.target.value)}/>}
    <select className="execution-field execution-date-status" aria-label={label+" · estado sin fecha"} value={status} onChange={e=>onChange(e.target.value)}>
      <option value="">{date?"Con fecha":"Sin fecha"}</option>
      {Array.from(new Set([...statuses,...(status&&!statuses.includes(status)?[status]:[])])).map(s=><option key={s} value={s}>{s}</option>)}
    </select>
  </div>;
}
