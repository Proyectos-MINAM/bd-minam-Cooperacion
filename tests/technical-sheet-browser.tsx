import { createRoot } from "react-dom/client";
import {useState} from "react";
import { AuthProvider } from "../src/modules/auth/application/AuthContext";
import { ProjectsProvider } from "../src/modules/projects/application/ProjectsContext";
import { ProjectDetailView } from "../src/modules/projects/presentation/ProjectDetailView";
import { ASL2 } from "../src/modules/projects/infrastructure/asl2";
import {TechnicalSectionEditor} from "../src/modules/projects/presentation/TechnicalSectionEditor";
import {technicalSections,type TechnicalSection} from "../src/modules/projects/domain/technicalEditing";
import type {Project} from "../src/modules/projects/domain/Project";
import "../src/core/styles/main.css";

const project = {
  ...ASL2,
  officialData: {
    ...ASL2.officialData!,
    indicators: [...ASL2.officialData!.indicators, {label:"Área total bajo manejo mejorado (Hectáreas)",target:"—"}],
    indicatorNote:"Nota del cuadro recibido: QA",
  },
  finance: {...ASL2.finance, feeUSD:1211006, feeBreakdownUSD:[1184007,26999], sourceNote:"Total declarado: QA"},
  governance: {...ASL2.governance!, implementingAgencyContacts:[{name:"FAO",contactPerson:"QA A"},{name:"FAO",contactPerson:"QA B"}]},
};
function Harness(){
 const [record,setRecord]=useState<Project>(()=>JSON.parse(sessionStorage.getItem("technical-qa")||"null")??project);
 const [section,setSection]=useState<TechnicalSection|null>(null);
 return <AuthProvider><ProjectsProvider><div id="technical-qa-controls">{Object.keys(technicalSections).map(k=><button key={k} type="button" data-section={k} onClick={()=>setSection(k as TechnicalSection)}>{k}</button>)}</div><ProjectDetailView project={record}/>{section&&<TechnicalSectionEditor project={record} section={section} onClose={()=>setSection(null)} onSave={async(next,source)=>{if(source!==record)throw Error("Stale source");sessionStorage.setItem("technical-qa",JSON.stringify(next));setRecord(next);}}/>}</ProjectsProvider></AuthProvider>;
}
createRoot(document.getElementById("root")!).render(<Harness/>);
