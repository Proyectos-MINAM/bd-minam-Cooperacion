import type {Project,ProjectStatus} from "../domain/Project";
const headers=["ID","Nombre","Acrónimo","Año","Tipo","Ámbito","Estado","Región","País","Presupuesto Texto","Entidad Líder","Agencia Cooperante","Reposición GEF","Área Focal","Tratado","Fecha Inicio","Fecha Fin","Donación USD","Cofinanciamiento USD","Objetivo"];
export function parseProjectCsv(input:string):Project[]{
 const csv=input.replace(/^\uFEFF/,"");
 const sep=csv.split(/\r?\n/,1)[0].includes(";")?";":",";
 const rows:string[][]=[];let row:string[]=[],field="",quoted=false,closed=false;
 const pushField=()=>{row.push(field.trim());field="";closed=false;};
 const pushRow=()=>{pushField();if(row.some(Boolean))rows.push(row);row=[];};
 for(let i=0;i<csv.length;i++){const ch=csv[i];
  if(quoted){if(ch==='"'){if(csv[i+1]==='"'){field+='"';i++;}else{quoted=false;closed=true;}}else field+=ch;continue;}
  if(ch===sep){pushField();continue;}if(ch==="\r"||ch==="\n"){if(ch==="\r"&&csv[i+1]==="\n")i++;pushRow();continue;}
  if(closed)throw new Error("CSV inválido: contenido después de comillas.");
  if(ch==='"'){if(field)throw new Error("CSV inválido: comillas inesperadas.");quoted=true;}else field+=ch;
 }
 if(quoted)throw new Error("CSV inválido: comillas sin cerrar.");if(field||row.length)pushRow();
 if(!rows.length||rows[0].length!==headers.length||rows[0].some((v,i)=>v!==headers[i]))throw new Error("Los encabezados no coinciden con la plantilla oficial.");
 if(rows.length<2)throw new Error("No hay filas de proyectos.");
 if(rows.length>501)throw new Error("Importe como máximo 500 proyectos por lote.");
 const ids=new Set<string>();
 return rows.slice(1).map((c,i)=>{
  const no=i+2;const error=(message:string):never=>{throw new Error("Fila "+no+": "+message);};
  if(c.length!==headers.length||!c[0]||!c[1])error("ID, nombre y todas las columnas son obligatorios.");
  if(ids.has(c[0]))error("ID duplicado: "+c[0]);ids.add(c[0]);
  const year=Number(c[3]);if(!Number.isInteger(year)||year<1900||year>2100)error("Año inválido.");
  const status=(c[6]||"Pendiente") as ProjectStatus;if(!["Pendiente","Ejecución","Diseño","Cierre"].includes(status))error("Estado inválido.");
  for(const d of [c[15],c[16]])if(d&&(!/^\d{4}-\d{2}-\d{2}$/.test(d)||!Number.isFinite(Date.parse(d))||new Date(d).toISOString().slice(0,10)!==d))error("Fecha inválida (AAAA-MM-DD).");
  if(c[15]&&c[16]&&c[16]<c[15])error("Fecha final anterior a inicio.");
  const number=(v:string)=>{if(!v)return undefined;if(!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(v))error("Monto USD inválido: "+v);const value=Number(v.replace(/,/g,""));if(!Number.isFinite(value))error("Monto fuera de rango.");return value;};
  const donation=number(c[17]),cofin=number(c[18]);if(cofin!==undefined&&donation===undefined)error("Declare la donación si registra cofinanciamiento (0 si corresponde).");
  return {id:c[0],name:c[1],acronym:c[2],year,type:c[4],scope:c[5],status,region:c[7],country:c[8],amount:c[9],entity:c[10],agency:c[11],gefPhase:c[12],fund:c[12]?"GEF":undefined,focal:c[13],treaty:c[14],start:c[15],end:c[16],amountUSD:donation,coords:[0,0],finance:donation===undefined?undefined:{donationUSD:donation,cofinancingUSD:cofin},objective:c[19],approved:false,components:[],docs:[]};
 });
}
