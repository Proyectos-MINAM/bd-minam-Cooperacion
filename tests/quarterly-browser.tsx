import React,{useState} from "react";
import {createRoot} from "react-dom/client";
import {ASL2} from "../src/modules/projects/infrastructure/asl2";
import {buildDefaultExecutionRecord} from "../src/modules/execution/application/mockExecutionData";
import {ExecutionSectionEditor} from "../src/modules/execution/presentation/ExecutionSectionEditor";
import {FinancialExecutionTables} from "../src/modules/execution/presentation/FinancialExecutionTables";
import "../src/core/styles/main.css";
export function Harness(){
 const [record,setRecord]=useState(()=>{const saved=sessionStorage.getItem("quarterly-qa");return saved?JSON.parse(saved):buildDefaultExecutionRecord(ASL2);});
 const [kind,setKind]=useState<"financial"|"physical"|null>(null);
 return <main style={{maxWidth:1100,margin:"auto",padding:16}}>
 <button onClick={()=>setKind("financial")}>Editar financiera</button><button onClick={()=>setKind("physical")}>Editar física</button>
 <FinancialExecutionTables years={record.monitoring.financialExecution} kind="financial" document={()=>null}/>
 <FinancialExecutionTables years={record.monitoring.financialExecution} kind="physical" document={()=>null}/>
 {kind&&<ExecutionSectionEditor section="IX" focus={kind} focusLabel={kind} record={record} startYear={2023} actor="QA" today="2026-12-22" onClose={()=>setKind(null)} onSave={async(next)=>{sessionStorage.setItem("quarterly-qa",JSON.stringify(next));setRecord(next);return true;}}/>}
 </main>;
}
createRoot(document.getElementById("root")!).render(<Harness/>);
