import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {mkdtemp,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
const dir=await mkdtemp(join(tmpdir(),"minam-reporting-"));
const vite=spawn(process.execPath,["node_modules/vite/bin/vite.js","--host","127.0.0.1","--port","4187","--strictPort"],{stdio:"ignore",env:{...process.env,VITE_SUPABASE_URL:"http://127.0.0.1:19999",VITE_SUPABASE_PUBLISHABLE_KEY:"sb_publishable_qa-fixture"}});
const chrome=spawn("/usr/bin/google-chrome",["--headless=new","--no-sandbox","--disable-dev-shm-usage","--remote-debugging-port=9243","--user-data-dir="+dir,"about:blank"],{stdio:"ignore"});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let socket;
async function wait(fn){for(let i=0;i<120;i++){try{const v=await fn();if(v)return v;}catch{}await sleep(100);}throw Error("Timeout esperando reportería");}
try{
 await wait(async()=>(await fetch("http://127.0.0.1:4187/tests/reporting-browser.html")).ok);
 const tab=await wait(async()=>(await(await fetch("http://127.0.0.1:9243/json")).json()).find(p=>p.type==="page"));
 socket=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>socket.onopen=r);
 let n=0;const pending=new Map();socket.onmessage=e=>{const m=JSON.parse(e.data);if(pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id);}};
 const send=(method,params={})=>new Promise(r=>{const id=++n;pending.set(id,r);socket.send(JSON.stringify({id,method,params}));});
 const ev=async expression=>{const r=(await send("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true})).result;if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value;};
 await send("Page.navigate",{url:"http://127.0.0.1:4187/tests/reporting-browser.html"});
 await wait(()=>ev("!!document.querySelector('.report-table tbody tr')"));
 assert.equal(await ev("document.querySelectorAll('.report-table thead th').length"),30);
 assert.equal(await ev("document.querySelector('.report-table tbody').innerText.includes('55 %')"),true);
 await ev("document.querySelector('.report-table button').click()");
 await wait(()=>ev("!!document.querySelector('.report-modal')"));
 await ev("(()=>{const e=document.querySelector('.report-form input');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'Nombre actualizado QA');e.dispatchEvent(new Event('input',{bubbles:true}));})()");
 await ev("document.querySelector('.report-modal .btn-primary').click()");
 await wait(()=>ev("!document.querySelector('.report-modal')&&document.querySelector('.report-table tbody').innerText.includes('Nombre actualizado QA')"));
 await ev("(()=>{const e=document.querySelector('.report-search input');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'no-existe');e.dispatchEvent(new Event('input',{bubbles:true}));})()");
 await wait(()=>ev("document.querySelector('.report-table tbody').innerText.includes('No hay proyectos')"));
 await send("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:1,mobile:true});await sleep(200);
 assert.equal(await ev("document.documentElement.scrollWidth<=innerWidth+2&&document.querySelector('.report-scroll').scrollWidth>document.querySelector('.report-scroll').clientWidth"),true);
 console.log("PASS: render 29 campos, cálculo, edición en repositorio aislado, filtro y desplazamiento móvil.");
}finally{socket?.close();vite.kill();chrome.kill();await sleep(400);await rm(dir,{recursive:true,force:true});}
