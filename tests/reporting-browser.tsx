import {createRoot} from "react-dom/client";
import {CooperationReportView} from "../src/modules/reporting/CooperationReport";
import {defaultFinancialYears,appendQuarter} from "../src/modules/execution/application/financialExecution";
import type {Project} from "../src/modules/projects/domain/Project";
import "../src/core/styles/main.css";
const project={id:"fixture",acronym:"Proyecto QA",fund:"GEF",entity:"MINAM",agency:"FAO",start:"",finance:{totalProjectUSD:1000,donationUSD:400},components:[{title:"Componente QA",number:1}]} as Project;
let [year]=defaultFinancialYears(project);year.year=2024;year=appendQuarter(year);
for(const r of year.rows){r.initialBudget=200;r.modifiedBudget=100;r.accumulated=50;r.quarters[1]={budget:50,executed:25};r.quarters[2]={budget:50,executed:30};}
const other={...project,id:'other',acronym:'Otro proyecto',finance:{totalProjectUSD:9000}} as Project;
const repository={load:async(ids:string[])=>({matrices:ids.includes('fixture')?{fixture:[year]}:{},details:{}}),save:async(id:string,details:Record<string,unknown>)=>({project_id:id,details,revision:1})};
createRoot(document.getElementById("root")!).render(<main className="app-container"><div className="page-grid"><aside>Menú</aside><CooperationReportView visibleProjects={[project,other]} currentUser={{id:"fixture",role:"cooperation_official",name:"QA",email:"qa@example.test",department:"OGCAI",canReport:true}} repository={repository}/></div></main>);
