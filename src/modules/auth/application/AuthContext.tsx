import React, {createContext,useContext,useEffect,useState} from "react";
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
 useEffect(()=>{
  let live=true; let generation=0;
  const {data:{subscription}}=supabase.auth.onAuthStateChange((event,session)=>{
   const n=++generation;
   if(!session||event==="SIGNED_OUT"){setCurrentUser(null);return;}
   setTimeout(()=>{void resolveUser().then(u=>{if(live&&n===generation)setCurrentUser(u);}).catch(()=>{if(live&&n===generation)setCurrentUser(null);});},0);
  });
  return()=>{live=false;subscription.unsubscribe();};
 },[]);
 const login=async(email:string,password:string)=>{
  const {error}=await supabase.auth.signInWithPassword({email,password});
  if(error)throw new Error("Correo o contraseña incorrectos.");
  const u=await resolveUser();
  if(!u){await supabase.auth.signOut();throw new Error("Cuenta sin autorización institucional.");}
  setCurrentUser(u);setOpen(false);
 };
 const logout=()=>{setCurrentUser(null);void supabase.auth.signOut().then(({error})=>{if(error)console.error("No se pudo cerrar la sesión",error.message);});};
 return <AuthContext.Provider value={{currentUser,login,logout,isAuthModalOpen,openAuthModal:()=>setOpen(true),closeAuthModal:()=>setOpen(false)}}>{children}</AuthContext.Provider>;
};
export const useAuth=()=>{const ctx=useContext(AuthContext);if(!ctx)throw new Error("AuthProvider requerido");return ctx;};
