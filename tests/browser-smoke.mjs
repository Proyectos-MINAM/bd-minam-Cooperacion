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
  assert.equal(await clickText("Habilitar edición"), true);
  await sleep(200);
  assert.equal(await evaluate("!document.body.innerText.includes('Editar todos los campos')"), true);
  assert.equal(await evaluate("document.querySelector('.execution-context-action').click(); true"), true);
  await sleep(250);
  assert.equal(await evaluate("document.querySelectorAll('.execution-context-fields textarea').length === 3"), true);

  // Modificar un campo de la ficha a través del formulario institucional.
  assert.equal(await evaluate(`(()=>{
    const input=document.querySelectorAll('.execution-context-fields textarea')[1];
    const setter=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set;
    setter.call(input,'EVIDENCIA FUNCIONAL MINAM 2026');input.dispatchEvent(new Event('input',{bubbles:true}));
    return input.value==='EVIDENCIA FUNCIONAL MINAM 2026';
  })()`), true);
  await sleep(200);
  assert.equal(await clickText("Aceptar"), true);
  await sleep(250);
  assert.equal(await clickText("Guardar cambios"), true);
  await sleep(300);
  assert.equal(await evaluate(`(()=>{
    const keys=Object.keys(localStorage).filter(k=>k.startsWith('minam_execution_tracking_v1_'));
    return keys.length===1 && JSON.parse(localStorage.getItem(keys[0])).coreIndicators[0].targets==='EVIDENCIA FUNCIONAL MINAM 2026';
  })()`), true);
  console.log("PASS: login simulado, ficha nivel 2, edición contextual, guardar en localStorage");

  // Reabrir la página y verificar que no se pierde el dato persistido.
  await send("Page.reload", { ignoreCache: true });
  await waitFor(async () => evaluate("document.body.innerText.includes('10 proyectos')"));
  assert.equal(await clickText("Conservación y gestión sostenible de ecosistemas amazónicos"), true);
  await sleep(200);
  assert.equal(await clickText("SEGUIMIENTO DE EJECUCIÓN"), true);
  await sleep(250);
  assert.equal(await evaluate("document.body.innerText.includes('EVIDENCIA FUNCIONAL MINAM 2026')"), true);
  console.log("PASS: persistencia después de recarga");

  assert.equal(await clickText("Habilitar edición"), true);
  await sleep(200);
  // Control PIR: cinco años -> tres -> cinco, sin perder el total de periodos.
  assert.equal(await evaluate(`(()=>{
    const select=Array.from(document.querySelectorAll('select')).find(s=>s.parentElement?.textContent.includes('Duración del proyecto (años)'));
    if(!select)return false;select.value='3';select.dispatchEvent(new Event('change',{bubbles:true}));return true;
  })()`), true);
  await sleep(230);
  assert.equal(await evaluate("document.body.innerText.includes('2 PIR y un informe final')"), true);
  assert.equal(await evaluate(`(()=>{
    const select=Array.from(document.querySelectorAll('select')).find(s=>s.parentElement?.textContent.includes('Duración del proyecto (años)'));
    if(!select)return false;select.value='5';select.dispatchEvent(new Event('change',{bubbles:true}));return true;
  })()`), true);
  await sleep(230);
  assert.equal(await evaluate("document.body.innerText.includes('4 PIR y un informe final')"), true);
  console.log("PASS: configuración PIR 3/5 años");

  // Adjunto PDF sintético (aislado en navegador de prueba; no se sube a ningún servidor).
  assert.equal(await evaluate("document.querySelector('[aria-label=\"Gestionar archivo: Evidencia 1\"]').click();true"), true);
  await sleep(180);
  assert.equal(await evaluate(`(()=>{
    const input=Array.from(document.querySelectorAll('input[type=file]')).find(e=>e.getAttribute('aria-label')?.includes('Evidencia 1'));
    if(!input)return false;
    const pdf=new File(['%PDF-1.4\\n1 0 obj<</Type/Catalog>>endobj\\n%%EOF'],'evidencia-qa.pdf',{type:'application/pdf'});
    const transfer=new DataTransfer();transfer.items.add(pdf);input.files=transfer.files;
    input.dispatchEvent(new Event('change',{bubbles:true}));return true;
  })()`), true);
  assert.equal(await clickText("Aceptar archivo"), true);
  await sleep(450);
  assert.equal(await evaluate("document.body.innerText.includes('evidencia-qa.pdf')"), true);
  assert.equal(await clickText("Guardar cambios"), true);
  await sleep(250);
  assert.equal(await evaluate(`(()=>{const key=Object.keys(localStorage).find(k=>k.startsWith('minam_execution_tracking_v1_'));const r=JSON.parse(localStorage.getItem(key));return Object.values(r.documentAttachments||{}).some(a=>a.name==='evidencia-qa.pdf' && a.data.startsWith('data:application/pdf;base64,'));})()`), true);
  console.log("PASS: adjuntar PDF a indicador y guardar metadatos/data URL");
  console.log("PASS: smoke funcional (navegador Chrome aislado)");
} finally {
  socket?.close();
  chrome.kill("SIGTERM");
  vite.kill("SIGTERM");
  await sleep(300);
  await rm(profile, { recursive: true, force: true }).catch(() => {});
}
