import {columns,type ReportRow,type ReportValue} from './model.ts';

const encoder=new TextEncoder();
const xml=(x:unknown)=>String(x??'').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const header='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const pkg='http://schemas.openxmlformats.org/package/2006/relationships';
function col(n:number){let s='';for(n++;n;n=Math.floor((n-1)/26))s=String.fromCharCode(65+(n-1)%26)+s;return s;}
type Cell={value:ReportValue|undefined;percent?:boolean;heading?:boolean};
function sheet(rows:Cell[][],widths:number[],filter=false){
 const last=col(Math.max(0,widths.length-1))+Math.max(1,rows.length);
 return header+`<worksheet xmlns="${ns}"><dimension ref="A1:${last}"/><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${widths.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${rows.map((row,i)=>`<row r="${i+1}">${row.map((c,j)=>{
  const r=col(j)+(i+1),s=c.heading?' s="2"':c.percent?' s="1"':'';
  if(c.value==null)return `<c r="${r}"${s}/>`;
  if(typeof c.value==='number'&&Number.isFinite(c.value))return `<c r="${r}"${s}><v>${c.percent?c.value/100:c.value}</v></c>`;
  return `<c r="${r}"${s} t="inlineStr"><is><t xml:space="preserve">${xml(c.value)}</t></is></c>`;
 }).join('')}</row>`).join('')}</sheetData>${filter?`<autoFilter ref="A1:${last}"/>`:''}</worksheet>`;
}
const crcTable=Uint32Array.from({length:256},(_,n)=>{for(let i=0;i<8;i++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0;});
function crc(bytes:Uint8Array){let c=0xffffffff;for(const b of bytes)c=crcTable[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0;}
// ZIP store method, with CRC and central directory; no network or spreadsheet macros.
function zip(files:Record<string,string>):Uint8Array<ArrayBuffer>{
 const parts:Uint8Array<ArrayBuffer>[]=[],central:Uint8Array<ArrayBuffer>[]=[];let offset=0,centralSize=0;
 for(const [path,content] of Object.entries(files)){
  const name=encoder.encode(path),data=encoder.encode(content),checksum=crc(data);
  const local=new Uint8Array(30+name.length),l=new DataView(local.buffer);l.setUint32(0,0x04034b50,true);l.setUint16(4,20,true);l.setUint16(12,33,true);l.setUint32(14,checksum,true);l.setUint32(18,data.length,true);l.setUint32(22,data.length,true);l.setUint16(26,name.length,true);local.set(name,30);
  const record=new Uint8Array(46+name.length),r=new DataView(record.buffer);r.setUint32(0,0x02014b50,true);r.setUint16(4,20,true);r.setUint16(6,20,true);r.setUint16(14,33,true);r.setUint32(16,checksum,true);r.setUint32(20,data.length,true);r.setUint32(24,data.length,true);r.setUint16(28,name.length,true);r.setUint32(42,offset,true);record.set(name,46);
  parts.push(local,data);central.push(record);offset+=local.length+data.length;centralSize+=record.length;
 }
 const end=new Uint8Array(22),e=new DataView(end.buffer);e.setUint32(0,0x06054b50,true);e.setUint16(8,central.length,true);e.setUint16(10,central.length,true);e.setUint32(12,centralSize,true);e.setUint32(16,offset,true);
 const out=new Uint8Array(offset+centralSize+22);let cursor=0;for(const part of [...parts,...central,end]){out.set(part,cursor);cursor+=part.length;}return out;
}
export function exportXlsx(rows:ReportRow[],year:number|null,filters:string):Uint8Array<ArrayBuffer>{
 const heads=(values:string[])=>values.map(value=>({value,heading:true}));
 const cells=[heads(columns.map(c=>c.label+(c.kind==='money'?' (USD)':''))),...rows.map(r=>columns.map(c=>({value:r.values[c.key],percent:c.kind==='percent'})))];
 const notes:Cell[][]=[heads(['Metadato','Valor']),[{value:'Ejercicio seleccionado'},{value:year}],[{value:'Filtros'},{value:filters}],[{value:'Moneda'},{value:'USD'}],[{value:'Celdas vacías'},{value:'Información no registrada; no equivale a cero.'}],[{value:'% acumulado'},{value:'Ejecución acumulada / presupuesto total del proyecto'}],[{value:'% anual'},{value:'Ejecución anual / presupuesto anual modificado o inicial'}],[],heads(['Código','Fecha de corte acumulado']),...rows.map(r=>[{value:r.id},{value:r.accumulatedThrough||null}])];
 const files:Record<string,string>={
  '[Content_Types].xml':header+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'+[1,2].map(i=>`<Override PartName="/xl/worksheets/sheet${i}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')+'</Types>',
  '_rels/.rels':header+`<Relationships xmlns="${pkg}"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
  'xl/workbook.xml':header+`<workbook xmlns="${ns}" xmlns:r="${rel}"><sheets><sheet name="Cooperación" sheetId="1" r:id="rId1"/><sheet name="Cortes y notas" sheetId="2" r:id="rId2"/></sheets></workbook>`,
  'xl/_rels/workbook.xml.rels':header+`<Relationships xmlns="${pkg}"><Relationship Id="rId1" Type="${rel}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${rel}/worksheet" Target="worksheets/sheet2.xml"/><Relationship Id="rId3" Type="${rel}/styles" Target="styles.xml"/></Relationships>`,
  'xl/styles.xml':header+`<styleSheet xmlns="${ns}"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF005A36"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="10" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
  'xl/worksheets/sheet1.xml':sheet(cells,columns.map(c=>Math.max(18,Math.min(44,c.label.length+3))),true),
  'xl/worksheets/sheet2.xml':sheet(notes,[30,85])
 };
 return zip(files);
}
