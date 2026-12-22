import type {AuthUser} from "./User";
export function permissions(user:AuthUser|null|undefined,projectId?:string){
 const institutional=!!user;
 const admin=user?.role==="admin_ogcai";
 const edit=admin||user?.role==="cooperation_official";
 const report=admin||user?.canReport===true;
 return {institutional,admin,edit,report,editReport:report&&edit,procurement:admin&&projectId==="10248",bulkEvidence:admin};
}
