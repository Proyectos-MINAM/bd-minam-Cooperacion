import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const profile = await mkdtemp(join(tmpdir(), "minam-ogcai-smoke-"));
const vite = spawn(process.execPath, ["node_modules/vite/bin/vite.js", "preview", "--host", "127.0.0.1", "--port", "4179", "--strictPort"], { stdio: "ignore" });
const chrome = spawn("/usr/bin/google-chrome", ["--headless=new", "--no-sandbox", "--disable-extensions", "--disable-dev-shm-usage", "--disable-gpu", "--remote-debugging-port=9223", `--user-data-dir=${profile}`, "about:blank"], { stdio: "ignore" });

const waitFor = async fn => {
  for (let i = 0; i < 80; i++) {
    try { const result = await fn(); if (result) return result; } catch { /* Servicio aún inicializando */ }
    await sleep(150);
  }
  throw new Error("Browser smoke: servicio local no disponible");
};

let socket;
try {
  await waitFor(async () => (await fetch("http://127.0.0.1:4179/")).ok);
  const tab = await waitFor(async () => (await (await fetch("http://127.0.0.1:9223/json")).json()).find(page => page.type === "page"));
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
    if (response.exceptionDetails) throw new Error(response.exceptionDetails.text);
    return response.result.value;
  };
  const clickText = async text => evaluate(`(()=>{
    const button = Array.from(document.querySelectorAll('button')).find(b=>b.innerText.includes(${JSON.stringify(text)}));
    if (!button) return false;button.click();return true;
  })()`);

  await send("Page.navigate", { url: "http://127.0.0.1:4179/" });
  await waitFor(async () => evaluate("document.body.innerText.includes('10 proyectos')"));
  assert.equal(await clickText("Acceso institucional"), true);
  await sleep(250);
  assert.equal(await clickText("Ingresar con cuenta"), true);
  await sleep(250);
  assert.equal(await clickText("Conservación y gestión sostenible de ecosistemas amazónicos"), true);
  await sleep(250);
  assert.equal(await clickText("SEGUIMIENTO DE EJECUCIÓN"), true);
  await waitFor(async () => evaluate("document.body.innerText.includes('REGISTRO Y SEGUIMIENTO DE LA EJECUCIÓN')"));
  const openSection = async id => {
    assert.equal(await evaluate(`(()=>{const b=Array.from(document.querySelectorAll('.execution-section-pencil')).find(b=>b.getAttribute('aria-label').startsWith('Editar sección '+${JSON.stringify(id)}+':'));if(!b)return false;b.click();return true;})()`),true);
    await waitFor(()=>evaluate("!!document.querySelector('.execution-section-dialog')"));
  };
  const closeSection = async () => {
    await evaluate("document.querySelector('.execution-section-dialog button[aria-label=\"Cerrar edición\"]').click()");
    await waitFor(()=>evaluate("!document.querySelector('.execution-section-dialog')"));
  };
  assert.equal(await evaluate("document.querySelectorAll('.execution-section-pencil').length"),15);
  assert.equal(await evaluate("document.querySelectorAll('.execution-context-action').length"),0);
  assert.equal(await evaluate("!document.body.innerText.includes('Gestionar archivo') && !document.body.innerText.includes('Editar todos los campos')"),true);
  for(const id of ["I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII","XIII","Alertas","XIV"]){
    await openSection(id);
    assert.equal(await evaluate("!!document.querySelector('.execution-section-form') && !!document.querySelector('.execution-section-dialog input, .execution-section-dialog textarea, .execution-section-dialog select')"),true);
    await closeSection();
  }
  console.log("PASS: 15 secciones con un lápiz y formulario propio; sin controles individuales");
  await openSection("II");
  assert.equal(await evaluate("document.querySelectorAll('.execution-date-control input[type=date]').length === document.querySelectorAll('.execution-section-card').length"),true);
  assert.equal(await evaluate(`(()=>{const input=document.querySelector('.execution-date-control input[type=date]');const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;setter.call(input,'2026-12-02');input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));return input.value==='2026-12-02';})()`),true);
  await sleep(100);
  assert.equal(await clickText("Guardar sección"),true);
  await waitFor(()=>evaluate("!document.querySelector('.execution-section-dialog')"));
  await openSection("II");
  assert.equal(await evaluate("document.querySelector('.execution-date-control input[type=date]').value"),"2026-12-02");
  assert.equal(await evaluate("document.querySelectorAll('.execution-date-control select').length"),0);
  assert.equal(await evaluate(`(()=>{const input=document.querySelector('.execution-date-control input[type=date]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'');input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));return true;})()`),true);
  await sleep(100);
  assert.equal(await evaluate("document.querySelector('.execution-date-control .execution-date-pending').innerText"),"Pendiente");
  assert.equal(await clickText("Guardar sección"),true);
  await waitFor(()=>evaluate("!document.querySelector('.execution-section-dialog')"));
  assert.equal(await evaluate(`(()=>{const key=Object.keys(localStorage).find(k=>k.startsWith('minam_execution_tracking_v1_'));return JSON.parse(localStorage.getItem(key)).baseDocuments[0].date;})()`),"Pendiente");
  await openSection("II");
  await closeSection();
  console.log("PASS: calendario en documentos, selección y persistencia de fecha");
  await openSection("I");
  assert.equal(await evaluate("document.querySelectorAll('.execution-section-fields textarea').length >= 3"),true);

  // Modificar un campo de la ficha a través del formulario institucional.
  assert.equal(await evaluate(`(()=>{
    const input=document.querySelectorAll('.execution-section-fields textarea')[1];
    const setter=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set;
    setter.call(input,'EVIDENCIA FUNCIONAL MINAM 2026');input.dispatchEvent(new Event('input',{bubbles:true}));
    return input.value==='EVIDENCIA FUNCIONAL MINAM 2026';
  })()`), true);
  await sleep(200);
  assert.equal(await evaluate(`(()=>{
    const input=document.querySelector('input[aria-label="Adjuntar PDF: Evidencia 1"]');
    if(!input)return false;
    const pdf=new File(['%PDF-1.4\\n1 0 obj<</Type/Catalog>>endobj\\n%%EOF'],'evidencia-qa.pdf',{type:'application/pdf'});
    const transfer=new DataTransfer();transfer.items.add(pdf);input.files=transfer.files;
    input.dispatchEvent(new Event('change',{bubbles:true}));return true;
  })()`),true);
  await waitFor(()=>evaluate("document.querySelector('.execution-section-dialog').innerText.includes('evidencia-qa.pdf')"));
  assert.equal(await clickText("Guardar sección"), true);
  await sleep(300);
  assert.equal(await evaluate("!document.querySelector('.execution-section-dialog')"),true);
  assert.equal(await evaluate(`(()=>{
    const keys=Object.keys(localStorage).filter(k=>k.startsWith('minam_execution_tracking_v1_'));
    const r=JSON.parse(localStorage.getItem(keys[0]));
    return keys.length===1 && r.coreIndicators[0].targets==='EVIDENCIA FUNCIONAL MINAM 2026' && r.documentAttachments['I. Indicadores|1|evidencia'].name==='evidencia-qa.pdf';
  })()`), true);
  console.log("PASS: edición y PDF en el mismo formulario; guardado único");

  // Reabrir la página y verificar que no se pierde el dato persistido.
  await send("Page.reload", { ignoreCache: true });
  await waitFor(async () => evaluate("document.body.innerText.includes('10 proyectos')"));
  assert.equal(await clickText("Conservación y gestión sostenible de ecosistemas amazónicos"), true);
  await sleep(200);
  assert.equal(await clickText("SEGUIMIENTO DE EJECUCIÓN"), true);
  await sleep(250);
  assert.equal(await evaluate("document.body.innerText.includes('EVIDENCIA FUNCIONAL MINAM 2026')"), true);
  console.log("PASS: persistencia después de recarga");

  await openSection("IX");
  assert.equal(await evaluate(`(()=>{const section=Array.from(document.querySelectorAll('.execution-section-list')).find(x=>x.querySelector('h3')?.textContent==='E. Evaluación final');if(!section)return false;const card=section.querySelector('.execution-section-card');const status=card.querySelector('select');const date=card.querySelector('input[type=date]');if(!status||!date)return false;status.value='En proceso';status.dispatchEvent(new Event('change',{bubbles:true}));return date.value===''||!!date.value;})()`),true);
  await sleep(100);
  assert.equal(await evaluate(`(()=>{const section=Array.from(document.querySelectorAll('.execution-section-list')).find(x=>x.querySelector('h3')?.textContent==='E. Evaluación final');return section.querySelector('select').value==='En proceso';})()`),true);
  // Control PIR: cinco años -> tres -> cinco, sin perder el total de periodos.
  assert.equal(await evaluate(`(()=>{
    const select=document.querySelector('.execution-section-duration select');
    if(!select)return false;select.value='3';select.dispatchEvent(new Event('change',{bubbles:true}));return true;
  })()`), true);
  await sleep(230);
  assert.equal(await evaluate("document.body.innerText.includes('2 PIR y un informe final')"), true);
  assert.equal(await evaluate(`(()=>{
    const select=document.querySelector('.execution-section-duration select');
    if(!select)return false;select.value='5';select.dispatchEvent(new Event('change',{bubbles:true}));return true;
  })()`), true);
  await sleep(230);
  assert.equal(await evaluate("document.body.innerText.includes('4 PIR y un informe final')"), true);
  console.log("PASS: configuración PIR 3/5 años");

  assert.equal(await clickText("Guardar sección"),true);
  await sleep(300);
  assert.equal(await evaluate("!document.querySelector('.execution-section-dialog')"),true);
  await openSection("I");
  assert.equal(await clickText("Añadir indicador"),true);
  await sleep(100);
  assert.equal(await evaluate("document.querySelectorAll('.execution-section-dialog .execution-section-card').length >= 5"),true);
  assert.equal(await evaluate("document.querySelector('.execution-section-dialog button[aria-label=\"Cerrar edición\"]').click();true"),true);
  await sleep(100);
  assert.equal(await evaluate("document.querySelector('.execution-section-confirm') !== null"),true);
  assert.equal(await clickText("Descartar"),true);
  await sleep(100);
  assert.equal(await evaluate("!document.querySelector('.execution-section-dialog')"),true);
  console.log("PASS: alta de indicador y confirmación de descarte");
  console.log("PASS: smoke funcional (navegador Chrome aislado)");
} finally {
  socket?.close();
  chrome.kill("SIGTERM");
  vite.kill("SIGTERM");
  await sleep(300);
  await rm(profile, { recursive: true, force: true }).catch(() => {});
}
