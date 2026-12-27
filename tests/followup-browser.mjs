import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const profile=await mkdtemp(join(tmpdir(),'minam-followup-'));
const vite=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','4188','--strictPort'],{stdio:'ignore',env:{...process.env,VITE_SUPABASE_URL:'http://127.0.0.1:9',VITE_SUPABASE_PUBLISHABLE_KEY:'sb_publishable_test_fixture'}});
const chrome=spawn('/usr/bin/google-chrome',['--headless=new','--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=9248','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});
let socket;const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function wait(fn){for(let i=0;i<100;i++){try{const v=await fn();if(v)return v;}catch{}await sleep(150);}throw Error('Timeout: seguimiento');}
try{
 await wait(async()=>(await fetch('http://127.0.0.1:4188/tests/followup-browser.html')).ok);
 const tab=await wait(async()=>(await(await fetch('http://127.0.0.1:9248/json')).json()).find(p=>p.type==='page'));
 socket=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>socket.onopen=r);let seq=0;const pending=new Map();socket.onmessage=e=>{const m=JSON.parse(e.data);if(pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id);}};
 const send=(method,params={})=>new Promise(r=>{const id=++seq;pending.set(id,r);socket.send(JSON.stringify({id,method,params}));});
 const ev=async expression=>{const r=(await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true})).result;if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value;};
 await send('Page.navigate',{url:'http://127.0.0.1:4188/tests/followup-browser.html'});await wait(()=>ev("document.querySelectorAll('.execution-followup-table').length===2"));
 const checks=`d=>{const [a,b]=[...d.querySelectorAll('.execution-followup-table,.followup-print-table')];return [a.tBodies[0].rows.length,b.tBodies[0].rows.length,a.innerText.includes('Indicadores y metas')&&!a.innerText.includes('Resultados'),b.innerText.includes('Resultados')&&!b.innerText.includes('Indicadores y metas'),!a.innerText.includes('histórico oculto')&&!b.innerText.includes('histórica oculta'),[...a.querySelectorAll('td,th'),...b.querySelectorAll('td,th')].every(e=>d.defaultView.getComputedStyle(e).verticalAlign==='top'),b.innerText.includes('https://example.org/evidence')]}`;
 assert.deepEqual(await ev(`(${checks})(document)`),[1,2,true,true,true,true,true]);
 const aligned=`d=>[...d.querySelectorAll('.execution-followup-table:last-child tbody tr,.followup-print-table:last-of-type tbody tr')].every(r=>{const a=r.cells[0],b=r.cells[1],first=b.querySelector('.execution-text-paragraph,.execution-text-point');if(!first)return false;const top=a.getBoundingClientRect().top+parseFloat(d.defaultView.getComputedStyle(a).paddingTop)+parseFloat(d.defaultView.getComputedStyle(a).borderTopWidth)/2;return Math.abs(first.getBoundingClientRect().top-top)<2&&first.textContent.trim().length>0&&[...b.querySelectorAll('.execution-text-paragraph')].every(p=>p.textContent.trim().length>0);})`;
 assert.equal(await ev(`(${aligned})(document)`),true);
 await ev(`document.querySelector('[aria-label="Editar A. Indicadores FMAM"]').click()`);await wait(()=>ev("!!document.querySelector('.execution-section-dialog')"));
 assert.equal(await ev("document.querySelector('.execution-section-dialog').innerText.includes('Resultados')"),false);
 await ev(`document.querySelector('[aria-label="Cerrar edición"]').click()`);
 await ev(`document.querySelector('[aria-label="Editar Componente 1: Gobernanza"]').click()`);await wait(()=>ev("!!document.querySelector('.execution-section-dialog')"));
 assert.equal(await ev("document.querySelector('.execution-section-dialog').innerText.includes('Indicadores y metas')"),false);
 await ev(`(()=>{const e=[...document.querySelectorAll('.execution-section-dialog textarea')][1];Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(e,'Resultado corregido');e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
 await ev(`[...document.querySelectorAll('.execution-section-dialog button')].find(b=>b.textContent.includes('Guardar cambios')).click()`);await wait(()=>ev("!document.querySelector('.execution-section-dialog')"));
 assert.equal(await ev(`(()=>{const r=JSON.parse(sessionStorage.getItem('followup-qa'));return r.coreIndicators[0].results==='Resultado histórico oculto'&&r.coreIndicators[1].targets==='Meta histórica oculta'&&r.coreIndicators[1].results==='Resultado corregido'&&r.documentLinks['I. Indicadores|2|evidencia']==='https://example.org/evidence'})()`),true);
 await ev(`window.open=()=>({document:{write:html=>window.__print=html,close:()=>{}},focus:()=>{}});[...document.querySelectorAll('button')].find(b=>b.innerText==='Imprimir').click()`);
 assert.deepEqual(await ev(`(async()=>{const f=document.createElement('iframe');document.body.append(f);await new Promise(r=>{f.onload=r;f.srcdoc=window.__print});const result=(${checks})(f.contentDocument);f.remove();return result})()`),[1,2,true,true,true,true,true]);
 assert.equal(await ev(`(async()=>{const f=document.createElement('iframe');document.body.append(f);await new Promise(r=>{f.onload=r;f.srcdoc=window.__print});const result=(${aligned})(f.contentDocument);f.remove();return result})()`),true);
 await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await sleep(200);assert.equal(await ev("document.querySelector('.execution-followup').getBoundingClientRect().width<=innerWidth+1"),true);
 console.log('PASS: separación, estilos, edición por bloque/fila, persistencia con evidencia e impresión; 390 px.');
}finally{socket?.close();vite.kill();chrome.kill();await sleep(300);await rm(profile,{recursive:true,force:true}).catch(()=>{});}
