import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {mkdtemp,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
const dir=await mkdtemp(join(tmpdir(),"minam-office-"));
const vite=spawn(process.execPath,["node_modules/vite/bin/vite.js","preview","--host","127.0.0.1","--port","4184","--strictPort"],{stdio:"ignore"});
const chrome=spawn("/usr/bin/google-chrome",["--headless=new","--no-sandbox","--disable-dev-shm-usage","--remote-debugging-port=9240","--user-data-dir="+dir,"about:blank"],{stdio:"ignore"});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let socket;
async function wait(fn){for(let i=0;i<180;i++){try{const v=await fn();if(v)return v;}catch{}await sleep(120);}throw Error("Timeout esperando el visor");}
try{
 await wait(async()=>(await fetch("http://127.0.0.1:4184/")).ok);
 const tab=await wait(async()=>(await(await fetch("http://127.0.0.1:9240/json")).json()).find(p=>p.type==="page"));
 socket=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>socket.onopen=r);
 let n=0;const pending=new Map();socket.onmessage=e=>{const m=JSON.parse(e.data);if(pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id);}};
 const send=(method,params={})=>new Promise(r=>{const id=++n;pending.set(id,r);socket.send(JSON.stringify({id,method,params}));});
 const ev=async expression=>{const r=(await send("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true})).result;if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value;};
 await send("Page.navigate",{url:"http://127.0.0.1:4184/"});
 await wait(()=>ev("document.querySelectorAll('.project-name-btn').length===1"));
 await ev("document.querySelector('.project-name-btn').click()");
 await wait(()=>ev("document.querySelectorAll('.apec-folder-tab').length===2"));
 await ev("[...document.querySelectorAll('.apec-folder-tab')].find(b=>b.innerText.includes('DOCUMENTOS')).click()");
 await wait(()=>ev("document.querySelectorAll('.apec-doc-table .project-name-btn').length>0"));
 for(const ext of ["docx","xlsx","pdf"]){
   const names=await ev(`[...document.querySelectorAll('.apec-doc-table .project-name-btn')].filter(b=>b.innerText.toLowerCase().endsWith('.${ext}')).map(b=>b.innerText)`);
   assert.ok(names.length>0,"No public "+ext);
   for(const name of names.slice(0,ext==="pdf"?1:names.length)){
     await ev(`[...document.querySelectorAll('.apec-doc-table .project-name-btn')].find(b=>b.innerText===${JSON.stringify(name)}).click()`);
     await wait(()=>ev(ext==="docx"?"!!document.querySelector('iframe[title=\"Vista previa DOCX\"]')":ext==="xlsx"?"!!document.querySelector('.office-sheet-scroll table')":"!!document.querySelector('iframe[title=\"Vista previa PDF\"]')"));
     if(ext==="docx")assert.equal(await ev("document.querySelector('iframe[title=\"Vista previa DOCX\"]').getAttribute('sandbox')"),"");
     if(ext==="xlsx"){assert.ok(await ev("document.querySelector('.office-sheet-scroll table tbody tr')!==null"));const sheets=await ev("document.querySelector('.office-sheet-controls select').options.length");if(sheets>1)await ev("(()=>{const s=document.querySelector('.office-sheet-controls select');s.value='1';s.dispatchEvent(new Event('change',{bubbles:true}));})()");}
     await ev("[...document.querySelectorAll('.pdf-viewer-dialog button')].find(b=>b.innerText==='Cerrar').click()");await wait(()=>ev("!document.querySelector('.pdf-viewer-dialog')"));
   }
   console.log("PASS real public files",ext,ext==="pdf"?1:names.length);
 }
}finally{socket?.close();vite.kill();chrome.kill();await sleep(500);await rm(dir,{recursive:true,force:true});}
