import {useEffect,useState} from "react";
import type {Sheet} from "read-excel-file/browser";
import "./filePreview.css";
import {validateOfficePackage} from "../application/fileIntegrity";

export type PreviewFormat="pdf"|"docx"|"xlsx";
export function previewFormat(name:string,mime?:string):PreviewFormat|null {
  const ext=name.toLowerCase().split(".").pop();
  if(ext==="pdf"||ext==="docx"||ext==="xlsx")return ext;
  if(mime==="application/pdf")return "pdf";
  if(mime==="application/vnd.openxmlformats-officedocument.wordprocessingml.document")return "docx";
  if(mime==="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")return "xlsx";
  return null;
}
const colName=(i:number)=>{let s="";for(i++;i;i=Math.floor((i-1)/26))s=String.fromCharCode(65+(i-1)%26)+s;return s;};
function Spreadsheet({sheets}:{sheets:Sheet[]}){
  const [sheet,setSheet]=useState(0),[page,setPage]=useState(0),[colPage,setColPage]=useState(0);
  const rows=sheets[sheet]?.data||[];
  const columns=rows.reduce((max,row)=>Math.max(max,row.length),0);
  const rowStart=page*100,colStart=colPage*30;
  return <div className="office-sheet">
    <div className="office-sheet-controls"><label>Hoja <select value={sheet} onChange={e=>{setSheet(Number(e.target.value));setPage(0);setColPage(0);}}>{sheets.map((s,i)=><option key={i} value={i}>{s.sheet}</option>)}</select></label><span>{rows.length} filas · {columns} columnas</span></div>
    <div className="office-sheet-controls"><button className="btn btn-secondary btn-sm" disabled={!page} onClick={()=>setPage(n=>n-1)}>Filas anteriores</button><span>{rows.length?rowStart+1:0}–{Math.min(rowStart+100,rows.length)}</span><button className="btn btn-secondary btn-sm" disabled={rowStart+100>=rows.length} onClick={()=>setPage(n=>n+1)}>Filas siguientes</button><button className="btn btn-secondary btn-sm" disabled={!colPage} onClick={()=>setColPage(n=>n-1)}>Columnas anteriores</button><button className="btn btn-secondary btn-sm" disabled={colStart+30>=columns} onClick={()=>setColPage(n=>n+1)}>Columnas siguientes</button></div>
    <div className="office-sheet-scroll"><table><thead><tr><th scope="col">#</th>{Array.from({length:Math.min(30,Math.max(0,columns-colStart))},(_,i)=><th scope="col" key={i}>{colName(colStart+i)}</th>)}</tr></thead><tbody>{rows.slice(rowStart,rowStart+100).map((row,i)=><tr key={i}><th scope="row">{rowStart+i+1}</th>{Array.from({length:Math.min(30,Math.max(0,columns-colStart))},(_,j)=>{const v=row[colStart+j];return <td key={j}>{v instanceof Date?v.toLocaleDateString("es-PE",{timeZone:"UTC"}):v===null||v===undefined?"":String(v)}</td>})}</tr>)}</tbody></table>{!rows.length&&<p>La hoja está vacía.</p>}</div>
    <small>Vista de valores guardados. El archivo original conserva fórmulas, formatos y elementos gráficos.</small>
  </div>;
}
export function FilePreview({blob,name,mime,enabled=true}:{blob:Blob;name:string;mime?:string;enabled?:boolean}){
  const format=previewFormat(name,mime);
  const [url,setUrl]=useState(""),[html,setHtml]=useState(""),[sheets,setSheets]=useState<Sheet[]|null>(null),[error,setError]=useState("");
  useEffect(()=>{
    let active=true,objectUrl="";setUrl("");setHtml("");setSheets(null);setError("");
    if(!enabled||!format)return;
    if(format==="pdf"){objectUrl=URL.createObjectURL(blob.slice(0,blob.size,"application/pdf"));setUrl(objectUrl);}
    else if(blob.size>25*1024*1024)setError("El archivo supera los 25 MB de vista previa. Descargue el original.");
    else void (async()=>{
      try{
        await validateOfficePackage(blob,format);
        if(format==="docx"){
          const {renderAsync}=await import("docx-preview");
          const body=document.createElement("div"),styles=document.createElement("div");
          await renderAsync(blob,body,styles,{useBase64URL:true,renderAltChunks:false,ignoreLastRenderedPageBreak:false});
          // No links, embedded frames or active content in institutional documents.
          body.querySelectorAll("script,iframe,object,embed,form,link,meta").forEach(el=>el.remove());
          body.querySelectorAll("*").forEach(el=>{for(const a of [...el.attributes])if(/^on/i.test(a.name)||a.name==="href"||a.name==="srcset")el.removeAttribute(a.name);if(el.tagName==="IMG"&&!/^data:image\//i.test(el.getAttribute("src")||""))el.removeAttribute("src");});
          if(active)setHtml('<!doctype html><html lang="es"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; font-src data:; base-uri \'none\'; form-action \'none\'"><style>body{margin:0;background:#e7ece9} .docx-wrapper{overflow:auto;align-items:flex-start!important}</style>'+styles.innerHTML+'</head><body>'+body.innerHTML+'</body></html>');
        }else{
          const {default:read}=await import("read-excel-file/browser");
          const result=await read(blob);if(active)setSheets(result);
        }
      }catch{if(active)setError("No se pudo previsualizar este archivo. Puede descargar el original.");}
    })();
    return()=>{active=false;if(objectUrl)URL.revokeObjectURL(objectUrl);};
  },[blob,format,enabled]);
  if(!enabled)return null;
  if(!format)return <p>Formato sin vista previa. Descargue el original.</p>;
  if(error)return <p role="alert">{error}</p>;
  if(url)return <iframe className="execution-section-pdf pdf-viewer-frame" title="Vista previa PDF" src={url+"#view=FitH&navpanes=0"}/>;
  if(html)return <iframe className="execution-section-pdf pdf-viewer-frame office-docx-frame" title="Vista previa DOCX" sandbox="" srcDoc={html}/>;
  if(sheets)return <Spreadsheet sheets={sheets}/>;
  return <p role="status">Cargando vista previa…</p>;
}
