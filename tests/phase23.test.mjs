import test from 'node:test';
import assert from 'node:assert/strict';
import {permissions} from '../src/modules/auth/domain/permissions.ts';
import {validateEvidenceFile} from '../src/modules/documents/application/fileIntegrity.ts';
import {levelOneDocuments,reviewedGroup} from '../src/modules/documents/application/documentGroups.ts';
test('privilegios independientes: consulta, edición, reportería y contrataciones',()=>{
 assert.equal(permissions(null,'10248').institutional,false);
 assert.equal(permissions({role:'viewer'},'10248').edit,false);
 assert.equal(permissions({role:'cooperation_official'},'10248').report,false);
 const editor=permissions({role:'cooperation_official',canReport:true},'10248');
 assert.equal(editor.editReport,true);assert.equal(editor.procurement,false);assert.equal(editor.bulkEvidence,false);
 assert.equal(permissions({role:'admin_ogcai'},'10248').procurement,true);
 assert.equal(permissions({role:'admin_ogcai'},'other').procurement,false);
});
test('catálogo conserva clasificación, excluye niveles privados y versiones sustituidas',()=>{
 const docs=[{id:'a',name:'a',type:'Convenio Interinstitucional'},{id:'b',name:'b',type:'Convenio Interinstitucional',replacesId:'a'},{id:'c',name:'c',type:'Nivel 2 | prueba'},{id:'d',name:'d',type:'Nivel 3 | prueba'}];
 assert.deepEqual(levelOneDocuments(docs,false,'').visible.map(x=>x.id),['b']);
 assert.deepEqual(levelOneDocuments(docs,true,'').visible.map(x=>x.id),['a','b']);
 assert.equal(reviewedGroup('Convenio Interinstitucional'),'convenios');
});
function zip(names){const start=Buffer.from([80,75,3,4]);const entries=names.map(name=>{const bytes=Buffer.from(name),h=Buffer.alloc(46);h.writeUInt32LE(0x02014b50);h.writeUInt16LE(bytes.length,28);return Buffer.concat([h,bytes]);});const dir=Buffer.concat(entries),end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50);end.writeUInt16LE(names.length,8);end.writeUInt16LE(names.length,10);end.writeUInt32LE(dir.length,12);end.writeUInt32LE(start.length,16);return new Blob([start,dir,end]);}
test('valida tipo real del archivo antes de registro y rechaza macros/rutas peligrosas',async()=>{
 assert.equal((await validateEvidenceFile(new Blob(['%PDF-1.7']),'x.pdf')).format,'pdf');
 await assert.rejects(validateEvidenceFile(new Blob(['texto']),'x.pdf'));
 const doc=zip(['[Content_Types].xml','word/document.xml']);
 assert.equal((await validateEvidenceFile(doc,'x.docx')).format,'docx');
 await assert.rejects(validateEvidenceFile(doc,'x.xlsx'));
 await assert.rejects(validateEvidenceFile(zip(['[Content_Types].xml','word/document.xml','word/vbaProject.bin']),'x.docx'));
 await assert.rejects(validateEvidenceFile(zip(['[Content_Types].xml','word/document.xml','../secret']),'x.docx'));
});
