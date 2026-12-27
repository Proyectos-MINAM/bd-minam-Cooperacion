import {useState} from "react";
import {createRoot} from "react-dom/client";
import {ASL2} from "../src/modules/projects/infrastructure/asl2";
import {buildDefaultExecutionRecord} from "../src/modules/execution/application/mockExecutionData";
import {migrateOgcaiSheet} from "../src/modules/execution/application/ogcaiSheet";
import {migrateDocumentCatalog} from "../src/modules/execution/application/documentCatalog";
import {ExecutionSectionEditor} from "../src/modules/execution/presentation/ExecutionSectionEditor";
import {FollowupElementsView} from "../src/modules/execution/presentation/FollowupElementsView";
import {ExecutionPreparationRows} from "../src/modules/execution/presentation/ExecutionPreparationRows";
import {printExecutionTrackingSheet} from "../src/modules/execution/presentation/ExecutionPrintSheet";
import "../src/core/styles/main.css";
function Harness(){
 const [record,setRecord]=useState(()=>{const r=migrateOgcaiSheet(migrateDocumentCatalog(buildDefaultExecutionRecord(ASL2)));r.coreIndicators=[{code:"1",componentOrIndicator:"Indicadores básicos FMAM",targets:"1. Meta de prueba",results:"Resultado histórico oculto"},{code:"2",componentOrIndicator:"Componente 1: Gobernanza",targets:"Meta histórica oculta",results:"\n\nResultado 1.1 de prueba\n\nResultado 1.2 de prueba\n\n"},{code:"3",componentOrIndicator:"Componente 2: Restauración",targets:"",results:"\n\nResultado 2.1 segundo\n\nResultado 2.2 segundo\n\n"}];r.baseDocuments[0].comments="\n\nComentario de prueba\n\nSegundo párrafo\n";r.governance.committees!.directivo.sessions=[{id:"qa-session",name:"Sesión de prueba",date:"2026-12-27",summary:"\n\nSumilla de prueba\n\n"}];r.documentLinks={"I. Indicadores|2|evidencia":"https://example.org/evidence"};return r;});
 const [focus,setFocus]=useState<string|null>(null);
 const titles=(ASL2.components||[]).map(c=>c.title);
 return <main><button onClick={()=>printExecutionTrackingSheet(ASL2,record,["I","III","II","IV","VIII"])}>Imprimir</button><table className="apec-form-table"><tbody><tr><td className="apec-form-val execution-full-section execution-followup"><FollowupElementsView rows={record.coreIndicators} componentTitles={titles} edit={(key,label)=><button type="button" onClick={()=>setFocus(key)} aria-label={"Editar "+label}>Editar</button>} document={(label,key)=><span>{label} {record.documentLinks?.[key]}</span>}/></td></tr><ExecutionPreparationRows record={record} sectionEdit={(id,focus,label)=><button className="execution-section-pencil" data-edit={id+":"+(focus||"")} onClick={()=>sessionStorage.setItem("preparation-edit",id+":"+(focus||""))}>{focus?"Editar":"Editar sección"} {label||""}</button>} documentLink={(label,key)=><a href="#evidence" data-evidence={key}>{label}</a>} projectDocument={()=>undefined}/></tbody></table>{focus&&<ExecutionSectionEditor section="I" focus={focus} record={record} componentTitles={titles} startYear={2023} actor="QA" today="2026-12-27" onClose={()=>setFocus(null)} onSave={async(next)=>{setRecord(next);sessionStorage.setItem("followup-qa",JSON.stringify(next));return true;}}/>}</main>;
}
createRoot(document.getElementById("root")!).render(<Harness/>);
