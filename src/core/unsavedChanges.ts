import {useEffect} from "react";
const guards=new Set<()=>boolean>();
export function confirmNavigation(){return ![...guards].some(check=>check())||window.confirm("Hay cambios sin guardar. ¿Desea salir y descartarlos?");}
export function useUnsavedChanges(dirty:boolean){
  useEffect(()=>{if(!dirty)return;const check=()=>true;const before=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue="";};guards.add(check);window.addEventListener("beforeunload",before);return()=>{guards.delete(check);window.removeEventListener("beforeunload",before);};},[dirty]);
}
