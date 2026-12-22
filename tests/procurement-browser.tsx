// Isolated browser fixture. Never included in the production Vite entry.
import React from "react";
import {createRoot} from "react-dom/client";
import {AuthProvider,useAuth} from "../src/modules/auth/application/AuthContext";
import {supabase} from "../src/core/infrastructure/supabase";
import {ProcurementSheet} from "../src/modules/procurement/ProcurementSheet";
import type {Project} from "../src/modules/projects/domain/Project";
import "../src/core/styles/main.css";

let role="admin";
const versions: Record<string,unknown>[]=[];
const project={id:"10248",name:"Proyecto QA vinculado",agency:"FAO",status:"Pendiente",scope:"Nacional",region:"Loreto",governance:{minamDirection:"Pendiente",executingEntity:"MINAM"},finance:{totalProjectUSD:1000,donationUSD:400},components:[{number:1,title:"Componente QA"}]} as Project;
const client=supabase as any;
client.auth.onAuthStateChange=()=>({data:{subscription:{unsubscribe(){}}}});
client.auth.signInWithPassword=async()=>({error:null});
client.auth.getUser=async()=>({data:{user:{id:"qa-user",email:"qa@example.test"}},error:null});
client.from=(table:string)=>{
  let payload:Record<string,unknown>|null=null, selected="", revision:number|undefined;
  const q:any={
    select(s:string){selected=s;return q;},
    eq(k:string,v:unknown){if(k==="revision")revision=Number(v);return q;},
    order(){return q;},limit(){return q;},
    insert(p:Record<string,unknown>){payload=p;return q;},
    maybeSingle:async()=>({data:table==="execution_records"?{pir:{actualExecutionStart:"2022-12-23",operationalCompletionPlanned:"2027-12-22",closurePlanned:"Pendiente"}}:{role,active:true},error:null}),
    single:async()=>{
      if(payload){const row={...payload,actor_account:"qa@example.test",actor_id:"qa-user",created_at:new Date().toISOString()};versions.unshift(row);return {data:row,error:null};}
      return {data:versions.find(v=>v.revision===revision),error:null};
    },
    then(resolve:(v:unknown)=>void){resolve({data:table==="procurement_versions"?versions.map(v=>selected==="record"?{record:v.record}:v):[],error:null});}
  };return q;
};
client.storage.from=()=>({upload:async()=>({error:null}),download:async()=>({data:new Blob(["%PDF-1.4\n%%EOF"],{type:"application/pdf"}),error:null})});
function Harness(){
  const {login,currentUser}=useAuth();
  return <><button onClick={()=>{role="admin";void login("qa@example.test","fixture");}}>QA admin</button><button onClick={()=>{role="editor";void login("qa@example.test","fixture");}}>QA editor</button>{currentUser&&<ProcurementSheet project={project}/>}</>;
}
createRoot(document.getElementById("root")!).render(<React.StrictMode><AuthProvider><Harness/></AuthProvider></React.StrictMode>);
