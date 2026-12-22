import React, {createContext,useContext,useEffect,useState,useRef} from "react";
import type {AuthUser} from "../domain/User";
import {supabase} from "../../../core/infrastructure/supabase";
interface AuthContextType {
 currentUser: AuthUser|null;
 login:(email:string,password:string)=>Promise<void>;
 logout:()=>void;
 isAuthModalOpen:boolean;
 openAuthModal:()=>void;
 closeAuthModal:()=>void;
}
const AuthContext=createContext<AuthContextType|undefined>(undefined);
async function resolveUser():Promise<AuthUser|null>{
 const {data:{user},error}=await supabase.auth.getUser();
 if(error||!user)return null;
 const {data,error:membershipError}=await supabase.from("institutional_users").select("role,active").eq("user_id",user.id).maybeSingle();
 if(membershipError)throw membershipError;
 if(!data?.active)return null;
 const access=data.role==="admin"?null:await supabase.from("cooperation_reporting_access").select("user_id").eq("user_id",user.id).maybeSingle();
 if(access?.error)console.error("No se pudo verificar el acceso a reportería",access.error.message);
 return {id:user.id,email:user.email||"",name:user.email||"",role:data.role==="admin"?"admin_ogcai":data.role==="editor"?"cooperation_official":"viewer",department:"OGCAI",canReport:data.role==="admin"||(!access?.error&&!!access?.data)};
}
export const AuthProvider:React.FC<{children:React.ReactNode}>=({children})=>{
 const [currentUser,setCurrentUser]=useState<AuthUser|null>(null);
 const [isAuthModalOpen,setOpen]=useState(false);
 const generation=useRef(0);
 const account=useRef<string|null>(null);
 useEffect(()=>{
  let live=true;
  const refresh=()=>{
   const n=++generation.current;
   setTimeout(()=>{void resolveUser().then(u=>{if(live&&n===generation.current){account.current=u?.id??null;setCurrentUser(u);}}).catch(()=>{if(live&&n===generation.current){account.current=null;setCurrentUser(null);}});},0);
  };
  const {data:{subscription}}=supabase.auth.onAuthStateChange((event,session)=>{
   if(!session||event==="SIGNED_OUT"){++generation.current;account.current=null;setCurrentUser(null);return;}
   if(account.current!==session.user.id){account.current=null;setCurrentUser(null);}
   refresh();
  });
  const focus=()=>{if(account.current)refresh();};
  window.addEventListener("focus",focus);
  const timer=window.setInterval(focus,60000);
  return()=>{live=false;++generation.current;subscription.unsubscribe();window.removeEventListener("focus",focus);clearInterval(timer);};
 },[]);
 const login=async(email:string,password:string)=>{
  const {error}=await supabase.auth.signInWithPassword({email,password});
  if(error)throw new Error("Correo o contraseña incorrectos.");
  const n=++generation.current;
  const u=await resolveUser();
  if(n!==generation.current)throw new Error("La sesión cambió. Vuelva a iniciar sesión.");
  if(!u){await supabase.auth.signOut();throw new Error("Cuenta sin autorización institucional.");}
  account.current=u.id;setCurrentUser(u);setOpen(false);
 };
 const logout=()=>{++generation.current;account.current=null;setCurrentUser(null);void supabase.auth.signOut().then(({error})=>{if(error)console.error("No se pudo cerrar la sesión",error.message);});};
 return <AuthContext.Provider value={{currentUser,login,logout,isAuthModalOpen,openAuthModal:()=>setOpen(true),closeAuthModal:()=>setOpen(false)}}>{children}</AuthContext.Provider>;
};
export const useAuth=()=>{const ctx=useContext(AuthContext);if(!ctx)throw new Error("AuthProvider requerido");return ctx;};
