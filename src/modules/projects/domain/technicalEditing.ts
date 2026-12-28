import type {OfficialProjectData,Project,StaffContact} from "./Project";
import {technicalIndicators,technicalList} from "./technicalSheetFormatting.ts";

export const technicalSections={
 identity:"Identificación general",name:"Nombre",nameEn:"Nombre en inglés",objective:"Objetivo",
 indicators:"Indicadores",components:"Componentes",outcome:"Resultado esperado",focal:"Área focal",
 treaties:"Tratado relacionado",scope:"Alcance",finance:"Financiamiento",agencies:"Agencia implementadora",
 executing:"Entidad ejecutora",support:"Entidad de apoyo en la ejecución",governance:"Gobernanzas",
 direction:"Dirección General",director:"Director/a nacional",staff:"Equipo MINAM de apoyo al DNP",
} as const;
export type TechnicalSection=keyof typeof technicalSections;
export const contact=(value?:StaffContact|string):StaffContact=>typeof value==="object"&&value?value:{name:value??""};
export function officialForEdit(p:Project):OfficialProjectData{
 if(p.officialData)return p.officialData;
 return {
  indicators:[
   {label:"Hectáreas de ecosistemas bajo conservación y manejo sostenible",target:p.impact?.targetHectares??""},
   {label:"Beneficiarios directos (con enfoque de género e intercultural)",target:p.impact?.directBeneficiaries??""},
   {label:"Comunidades nativas y campesinas fortalecidas",target:p.impact?.communitiesCount??""},
   {label:"Reducción o captura directa de gases de efecto invernadero (GEI)",target:p.impact?.co2Reduction??""},
  ],
  focalAreas:technicalList(p.focal),treaties:technicalList(p.treaty),
  locations:p.scope.toLowerCase()==="nacional"&&(p.region||p.province||p.district)?[{region:p.region,province:p.province??"",district:p.district??"",coords:p.coords}]:[],
  sources:[],
 };
}
export function validateTechnicalSection(p:Project,s:TechnicalSection):string|null{
 if((s==="identity"||s==="name")&&!p.name.trim())return "Ingrese el nombre del proyecto.";
 if(s==="identity"){
  if(p.year!==0&&(!Number.isInteger(p.year)||p.year<1900||p.year>2200))return "Ingrese un año válido.";
  if(p.start&&p.end&&p.end<p.start)return "La fecha de término no puede ser anterior al inicio.";
 }
 if(s==="indicators"&&technicalIndicators(p.officialData?.indicators??[]).some(r=>!r.label.trim()))return "Ingrese el nombre de cada indicador.";
 if(s==="components"){
  const rows=p.components??[];
  if(rows.some(r=>!String(r.number).trim()||!r.title.trim())||new Set(rows.map(r=>String(r.number).trim())).size!==rows.length)return "Complete el número y título de cada componente, sin números duplicados.";
 }
 if(s==="scope"&&(p.officialData?.locations??[]).some(l=>!l.region.trim()))return "Ingrese la región de cada ubicación.";
 if(s==="scope"&&(p.officialData?.locations??[]).some(l=>!l.coords.every(Number.isFinite)||Math.abs(l.coords[0])>90||Math.abs(l.coords[1])>180))return "Revise las coordenadas de cada ubicación.";
 if(s==="agencies"&&p.governance?.implementingAgencyContacts?.some(c=>!c.name.trim()))return "Ingrese el nombre de cada agencia.";
 if((s==="staff"||s==="director")&&p.governance?.projectTeam?.some(c=>!c.name.trim()||!c.role.trim()))return "Ingrese el nombre y cargo de cada integrante.";
 if(s==="finance"){
  const f=p.finance;
  const nums=[f?.donationUSD,f?.cofinancingUSD,f?.otherCofinancingUSD,f?.ppgUSD,f?.feeUSD,f?.totalProjectUSD,p.officialData?.pmcUSD,...(p.components??[]).map(c=>c.budgetUSD)];
  if(nums.some(n=>n!==undefined&&(!Number.isFinite(n)||n<0)))return "Los montos deben ser números no negativos.";
 }
 return null;
}
