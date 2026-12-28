import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";


const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const profile = await mkdtemp(join(tmpdir(), "minam-ogcai-smoke-"));
const vite = spawn(process.execPath, ["node_modules/vite/bin/vite.js", "--host", "127.0.0.1", "--port", "4184", "--strictPort"], { stdio: "ignore", env:{...process.env,VITE_SUPABASE_URL:"http://127.0.0.1:9",VITE_SUPABASE_PUBLISHABLE_KEY:"sb_publishable_test_fixture"} });
const chrome = spawn("/usr/bin/google-chrome", ["--headless=new", "--no-sandbox", "--disable-extensions", "--disable-dev-shm-usage", "--disable-gpu", "--remote-debugging-port=9228", `--user-data-dir=${profile}`, "about:blank"], { stdio: "ignore" });

const waitFor = async fn => {
  for (let i = 0; i < 80; i++) {
    try { const result = await fn(); if (result) return result; } catch { /* Servicio aún inicializando */ }
    await sleep(150);
  }
  throw new Error("Browser smoke: servicio local no disponible");
};

let socket;
try {
  await waitFor(async () => (await fetch("http://127.0.0.1:4184/")).ok);
  const tab = await waitFor(async () => (await (await fetch("http://127.0.0.1:9228/json")).json()).find(page => page.type === "page"));
  socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let sequence = 0;
  const pending = new Map();
  socket.onmessage = message => {
    const data = JSON.parse(message.data);
    if (pending.has(data.id)) { pending.get(data.id)(data); pending.delete(data.id); }
  };
  const send = (method, params = {}) => new Promise(resolve => {
    const id = ++sequence;
    pending.set(id, resolve);
    socket.send(JSON.stringify({ id, method, params }));
  });
  const evaluate = async expression => {
    const response = (await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })).result;
    if (response.exceptionDetails) throw new Error(response.exceptionDetails.exception?.description||response.exceptionDetails.text);
    return response.result.value;
  };
  const clickText = async text => evaluate(`(()=>{
    const button = Array.from(document.querySelectorAll('button')).find(b=>b.innerText.includes(${JSON.stringify(text)}));
    if (!button) return false;button.click();return true;
  })()`);
  await send("Page.navigate", { url: "http://127.0.0.1:4184/tests/technical-sheet-browser.html" });
  await waitFor(()=>evaluate("!!document.querySelector('.tech-financing')"));
  const result=await evaluate(`(()=>{
    const sheet=document.querySelector('.apec-form-table.project-value-plain');
    const agency=sheet.querySelector('.tech-agency-table');
    const bold=[...sheet.querySelectorAll('.tech-result-label')];
    const amounts=[...sheet.querySelectorAll('.tech-financing .apec-cell-table tbody td:last-child')];
    return {labels:bold.map(e=>e.textContent),labelsBold:bold.every(e=>getComputedStyle(e).fontWeight==='700'),amountCount:amounts.length,amountsBold:amounts.every(e=>getComputedStyle(e).fontWeight==='700'),border:getComputedStyle(agency.rows[1].cells[0]).borderTopWidth,removed:!['Área total bajo manejo mejorado','Nota del cuadro recibido','Total declarado'].some(s=>sheet.textContent.includes(s))};
  })()`);
  assert.equal(result.labels.length,11);
  assert.equal(result.labelsBold,true);
  assert.ok(result.amountCount>=10);
  assert.equal(result.amountsBold,true);
  assert.equal(await evaluate(`(()=>{
    const amounts=[...document.querySelectorAll('.tech-financing .apec-cell-table tbody td:last-child')];
    const row=[...document.querySelectorAll('.tech-financing tbody tr')].find(r=>r.cells[0].textContent.includes('FEE de la Agencia Implementadora'));
    return amounts.every(e=>getComputedStyle(e).fontFamily===getComputedStyle(e.parentElement.cells[0]).fontFamily)&&row.cells[1].textContent.trim()==='US$ 1,211,006.00';
  })()`),true);
  assert.equal(result.border,"1px");
  assert.equal(result.removed,true);
  const geographicChecks = `d=>{
    const rows=[...d.querySelectorAll('.tech-scope-table tbody tr')];
    const focal=[...d.querySelectorAll('.tech-focal-list > div')].map(e=>e.textContent.trim());
    const treaties=[...d.querySelectorAll('.tech-treaty-list > div')].map(e=>e.textContent.trim());
    const financialLabels=[...d.querySelectorAll('.tech-financing .apec-cell-table:last-of-type tbody tr td:first-child')];
    return focal.length===4&&focal[0]==='Cambio Climático'&&focal[3]==='Manejo Forestal sostenible (Programa de Impacto)'&&treaties.join('|')==='CMNUCC|CBD|CNULD'&&rows.length===3&&rows.map(r=>r.cells[0].textContent.trim()).join('|')==='Loreto|Ucayali|Junín'&&rows.reduce((n,r)=>n+r.cells[2].textContent.split(',').length,0)===17&&rows[2].cells[2].textContent.includes('Coviriali')&&!d.querySelector('.tech-scope details')&&!d.querySelector('.tech-scope').textContent.includes('Altitud')&&!d.querySelector('.tech-scope').textContent.includes('-4.505')&&financialLabels.length===6&&financialLabels.every(e=>!e.textContent.trim().startsWith('-'));
  }`;
  assert.equal(await evaluate(`(${geographicChecks})(document)`),true);
  const visualChecks = `d=>{
    const w=d.defaultView, style=e=>w.getComputedStyle(e);
    const sheet=d.querySelector('.tech-sheet');
    const label=sheet.querySelector('.apec-form-label');
    const title=sheet.querySelector('.tech-identity-name');
    const indicator=sheet.querySelector('.tech-indicators-table tbody td:nth-child(2)');
    const evenRow=sheet.querySelector('.tech-scope-table tbody tr:nth-child(2) td');
    const total=sheet.querySelector('.tech-finance-total td');
    return [style(label).fontWeight,style(title).fontWeight,style(title).color,style(indicator).fontWeight,style(evenRow).backgroundColor,style(total).backgroundColor,style(total).fontWeight];
  }`;
  const expectedVisual=["700","700","rgb(0, 90, 54)","700","rgb(245, 249, 247)","rgb(226, 240, 231)","700"];
  assert.deepEqual(await evaluate(`(${visualChecks})(document)`),expectedVisual);
  await send("Emulation.setDeviceMetricsOverride",{width:1440,height:900,deviceScaleFactor:1,mobile:false});
  await sleep(150);
  assert.equal(await evaluate(`(()=>{const table=document.querySelector('.tech-sheet'),row=table.tBodies[0].rows[0];return row.cells[0].getBoundingClientRect().width<=220&&row.cells[1].getBoundingClientRect().width/table.getBoundingClientRect().width>=0.79})()`),true,"Espacio ampliado para los datos en escritorio");
  await send("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await sleep(200);
  assert.equal(await evaluate("document.querySelector('.tech-sheet').getBoundingClientRect().width<=innerWidth+1"),true);
  await send("Emulation.clearDeviceMetricsOverride");
  console.log("PASS ficha técnica",result);
  await evaluate("window.open=()=>({document:{write:html=>window.__print=html,close:()=>{}}})");
  assert.equal(await clickText("Imprimir Ficha"),true);
  assert.equal(await evaluate(`(()=>{const d=new DOMParser().parseFromString(window.__print,'text/html');return d.querySelectorAll('.tech-result-label').length===11&&!!d.querySelector('.tech-financing')&&!!d.querySelector('.tech-agency-table')&&!['Área total bajo manejo mejorado','Nota del cuadro recibido','Total declarado'].some(s=>d.body.textContent.includes(s))})()`),true);
  assert.equal(await evaluate(`(()=>{const d=new DOMParser().parseFromString(window.__print,'text/html');const row=[...d.querySelectorAll('.tech-financing tbody tr')].find(r=>r.cells[0].textContent.includes('FEE de la Agencia Implementadora'));return row.cells[1].textContent.trim()==='US$ 1,211,006.00'})()`),true);
  assert.equal(await evaluate(`(${geographicChecks})(new DOMParser().parseFromString(window.__print,'text/html'))`),true);
  assert.deepEqual(await evaluate(`(async()=>{const frame=document.createElement('iframe');document.body.append(frame);await new Promise(resolve=>{frame.onload=resolve;frame.srcdoc=window.__print});const pass=(${visualChecks})(frame.contentDocument);frame.remove();return pass})()`),expectedVisual);
  console.log("PASS impresión ficha técnica");
  assert.equal(await evaluate("document.querySelectorAll('.tech-section-edit').length"),0);
  const openSection=async key=>{await evaluate(`document.querySelector('#technical-qa-controls [data-section="${key}"]').click()`);await waitFor(()=>evaluate("!!document.querySelector('.technical-editor')"));};
  const input=async(label,value)=>evaluate(`(()=>{const l=[...document.querySelectorAll('.technical-editor label')].find(l=>l.firstChild.textContent.trim()===${JSON.stringify(label)});const e=l.querySelector('input,textarea');const p=e.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;Object.getOwnPropertyDescriptor(p,'value').set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
  const save=async()=>{await clickText("Guardar cambios");await waitFor(()=>evaluate("!document.querySelector('.technical-editor')"));};
  const layoutText="Primera línea\n    Segunda línea  con espacios\n\n\tTercera línea";
  await openSection("objective");await input("Objetivo del proyecto",layoutText);await save();
  assert.equal(await evaluate(`(()=>{const c=[...document.querySelectorAll('.tech-sheet td')].find(e=>e.textContent===${JSON.stringify(layoutText)});return !!c&&getComputedStyle(c).whiteSpace==='pre-wrap'})()`),true);
  await openSection("objective");assert.equal(await evaluate(`document.querySelector('.technical-editor textarea').value===${JSON.stringify(layoutText)}`),true);await clickText("Cancelar");await waitFor(()=>evaluate("!document.querySelector('.technical-editor')"));
  await clickText("Imprimir Ficha");
  assert.equal(await evaluate(`(async()=>{const f=document.createElement('iframe');document.body.append(f);await new Promise(r=>{f.onload=r;f.srcdoc=window.__print});const c=[...f.contentDocument.querySelectorAll('.tech-sheet td')].find(e=>e.textContent===${JSON.stringify(layoutText)});const ok=!!c&&f.contentWindow.getComputedStyle(c).whiteSpace==='pre-wrap';f.remove();return ok})()`),true);
  for(const section of ["identity","name","nameEn","objective","indicators","components","outcome","focal","treaties","scope","finance","agencies","executing","support","governance","direction","director","staff"]){await openSection(section);assert.ok(await evaluate("document.querySelector('.technical-editor [aria-labelledby]')===null&&document.querySelector('.technical-editor h3').textContent.length>0"));await clickText("Cancelar");await waitFor(()=>evaluate("!document.querySelector('.technical-editor')"));}
  await openSection("nameEn");await input("Nombre en inglés","");await save();
  assert.equal(await evaluate("getComputedStyle(document.querySelector('.tech-identity-english').closest('tr')).display"),"none");
  await openSection("nameEn");assert.equal(await evaluate("document.querySelector('.technical-editor input, .technical-editor textarea').value"),"");await input("Nombre en inglés","QA technical name");await save();
  assert.equal(await evaluate("document.querySelector('.tech-identity-english').textContent.includes('QA technical name')"),true);
  await openSection("focal");await input("Áreas focales (una por línea)","Cambio Climático\nBiodiversidad\nNueva área QA");await save();
  assert.equal(await evaluate("document.querySelector('.tech-focal-list').textContent.includes('Nueva área QA')"),true);
  await openSection("finance");await input("FEE de la agencia (USD)","12345");await save();
  assert.equal(await evaluate("document.querySelector('.tech-financing').textContent.includes('US$ 12,345.00')"),true);
  await openSection("indicators");await clickText("Agregar indicador");await waitFor(()=>evaluate("[...document.querySelectorAll('.technical-editor textarea')].some(e=>e.value==='')"));
  await evaluate(`(()=>{const e=[...document.querySelectorAll('.technical-editor textarea')].find(e=>e.value==='');Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(e,'Indicador QA nuevo');e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
  await save();
  assert.equal(await evaluate("document.querySelector('.tech-indicators-table').textContent.includes('Indicador QA nuevo')"),true);
  await send("Page.reload");
  await waitFor(()=>evaluate("document.querySelector('.tech-indicators-table')?.textContent.includes('Indicador QA nuevo')&&document.querySelector('.tech-identity-english')?.textContent.includes('QA technical name')"));
  assert.equal(await evaluate("(()=>{const p=JSON.parse(sessionStorage.getItem('technical-qa'));return p.components.length===4&&p.officialData.locations.length===17&&p.governance.implementingAgencyContacts.length===2&&p.finance.feeUSD===12345})()"),true);
  console.log("PASS edición por sección, guardado y reapertura; datos no editados intactos");
} finally {
  socket?.close();
  chrome.kill("SIGTERM");
  vite.kill("SIGTERM");
  await sleep(300);
  await rm(profile,{recursive:true,force:true}).catch(()=>{});
}

