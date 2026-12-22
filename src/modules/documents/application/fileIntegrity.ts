export type EvidenceFormat="pdf"|"docx"|"xlsx";
export const evidenceMime:Record<EvidenceFormat,string>={pdf:"application/pdf",docx:"application/vnd.openxmlformats-officedocument.wordprocessingml.document",xlsx:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"};
export function formatForFile(name:string):EvidenceFormat|null{
 const ext=name.split(".").pop()?.toLowerCase();
 return ext==="pdf"||ext==="docx"||ext==="xlsx"?ext:null;
}
// Read only ZIP metadata before passing untrusted Office files to decompression libraries.
export async function validateOfficePackage(blob:Blob,format:"docx"|"xlsx"){
 const tailSize=Math.min(blob.size,65557),tail=new DataView(await blob.slice(blob.size-tailSize).arrayBuffer());
 let end=-1;
 for(let i=tail.byteLength-22;i>=0;i--)if(tail.getUint32(i,true)===0x06054b50&&i+22+tail.getUint16(i+20,true)===tail.byteLength){end=i;break;}
 if(end<0)throw new Error("Archivo de Office dañado: directorio ZIP no encontrado.");
 const count=tail.getUint16(end+10,true),length=tail.getUint32(end+12,true),offset=tail.getUint32(end+16,true);
 if(tail.getUint16(end+4,true)!==0||tail.getUint16(end+6,true)!==0||count<1||count>10000||length>16*1024*1024||offset+length>blob.size-tailSize+end)throw new Error("Estructura ZIP no compatible.");
 const directory=new DataView(await blob.slice(offset,offset+length).arrayBuffer());
 let pos=0,total=0;const names=new Set<string>();
 for(let i=0;i<count;i++){
  if(pos+46>length||directory.getUint32(pos,true)!==0x02014b50)throw new Error("Directorio ZIP inválido.");
  const flags=directory.getUint16(pos+8,true),compressed=directory.getUint32(pos+20,true),uncompressed=directory.getUint32(pos+24,true),nameLength=directory.getUint16(pos+28,true),extra=directory.getUint16(pos+30,true),comment=directory.getUint16(pos+32,true);
  const next=pos+46+nameLength+extra+comment;
  if(next>length||flags&1||compressed>blob.size||uncompressed===0xffffffff)throw new Error("Archivo cifrado o estructura ZIP inválida.");
  total+=uncompressed;if(total>250*1024*1024)throw new Error("El contenido descomprimido supera 250 MB.");
  const name=new TextDecoder().decode(new Uint8Array(directory.buffer,pos+46,nameLength));
  if(names.has(name)||name.startsWith("/")||name.split("/").includes("..")||name.includes("\\"))throw new Error("Rutas ZIP inválidas.");
  if(/vbaProject\.bin$/i.test(name))throw new Error("No se admiten documentos con macros.");
  names.add(name);pos=next;
 }
 const mandatory=format==="docx"?"word/document.xml":"xl/workbook.xml";
 if(!names.has("[Content_Types].xml")||!names.has(mandatory))throw new Error("El contenido no corresponde al formato "+format.toUpperCase()+".");
}
export async function validateEvidenceFile(file:Blob,name:string):Promise<{format:EvidenceFormat;mime:string}>{
 const format=formatForFile(name);
 if(!format||file.size<1||file.size>50*1024*1024)throw new Error("Seleccione PDF, DOCX o XLSX de hasta 50 MB.");
 const signature=new Uint8Array(await file.slice(0,5).arrayBuffer());
 if(format==="pdf"){if(String.fromCharCode(...signature)!=="%PDF-")throw new Error("El contenido no corresponde a un PDF.");}
 else {if(signature[0]!==80||signature[1]!==75)throw new Error("El contenido no corresponde a un archivo de Office.");await validateOfficePackage(file,format);}
 return {format,mime:evidenceMime[format]};
}
