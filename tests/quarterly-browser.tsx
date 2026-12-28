import React,{useState} from "react";
import {createRoot} from "react-dom/client";
import {ASL2} from "../src/modules/projects/infrastructure/asl2";
import {buildDefaultExecutionRecord} from "../src/modules/execution/application/mockExecutionData";
import {ExecutionSectionEditor} from "../src/modules/execution/presentation/ExecutionSectionEditor";
import {FinancialExecutionTables} from "../src/modules/execution/presentation/FinancialExecutionTables";
import {quarterlyPrint} from "../src/modules/execution/presentation/quarterlyPrint";
import "../src/core/styles/main.css";
export function Harness(){
 const [record,setRecord]=useState(()=>{const saved=sessionStorage.getItem("quarterly-qa");if(saved)return JSON.parse(saved);const record=buildDefaultExecutionRecord(ASL2);const y=record.monitoring.financialExecution![0];y.notes="NOTA HISTÓRICA QA";y.rows[0].comments="COMENTARIO HISTÓRICO QA";y.rows[0].verification="EVIDENCIA QA";y.physical!.quarters[1]!.achievements=[{id:"qa-logro",description:"LOGRO QA",indicator:"INDICADOR QA"}];return record;});
 const [kind,setKind]=useState<"financial"|"physical"|null>(null);
 return <main style={{maxWidth:1100,margin:"auto",padding:16}}>
 <button onClick={()=>setKind("financial")}>Editar financiera</button><button onClick={()=>setKind("physical")}>Editar física</button>
 <FinancialExecutionTables years={record.monitoring.financialExecution} kind="financial" document={()=>null}/>
 <FinancialExecutionTables years={record.monitoring.financialExecution} kind="physical" document={()=>null}/>
 <button onClick={()=>{(window as any).__quarterlyPrintQA=quarterlyPrint(record.monitoring.financialExecution||[],"financial",()=> "ARCHIVO QA")+quarterlyPrint(record.monitoring.financialExecution||[],"physical",()=> "ARCHIVO QA");}}>Verificar impresión</button>
 {kind&&<ExecutionSectionEditor section="IX" focus={kind} focusLabel={kind} record={record} startYear={2023} actor="QA" today="2026-12-22" onClose={()=>setKind(null)} onSave={async(next)=>{sessionStorage.setItem("quarterly-qa",JSON.stringify(next));setRecord(next);return true;}}/>}
 </main>;
}
createRoot(document.getElementById("root")!).render(<Harness/>);
