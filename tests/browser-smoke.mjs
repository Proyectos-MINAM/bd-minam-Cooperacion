import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { baseDocumentCatalog, planningDocumentCatalog } from "../src/modules/execution/application/documentCatalog.ts";

import { SEED_PROJECTS as FIXTURES } from "./fixtures/demoProjects.ts";

import { buildDemoExecutionRecord } from "./fixtures/demoExecution.ts";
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
  await waitFor(()=>evaluate("document.querySelectorAll('.project-name-btn').length===1"));
  assert.equal(await evaluate("document.body.innerText.includes('10248')"),true);
  await evaluate(`localStorage.setItem('minam_projects_db_react_v9',${JSON.stringify(JSON.stringify(FIXTURES))});localStorage.removeItem('minam_projects_db_react_v9_demo_cleanup_v1');`);
  await send("Page.reload");
  await waitFor(()=>evaluate("document.querySelectorAll('.project-name-btn').length===1"));
  assert.equal(await evaluate("JSON.parse(localStorage.getItem('minam_projects_db_react_v9')).length===1&&JSON.parse(localStorage.getItem('minam_projects_db_react_v9_archived_demo_v1')).length===14"),true);
  console.log("PASS: cartera limpia y migración de 14 registros semilla anteriores");
  // Existing execution regression cases use isolated browser fixtures only.
  for(const p of FIXTURES.filter(p=>p.id==="GEF8_PE_01")){await evaluate(`localStorage.setItem(${JSON.stringify("minam_execution_tracking_v1_"+p.id)},${JSON.stringify(JSON.stringify(buildDemoExecutionRecord(p)))});`);}
  await evaluate(`localStorage.setItem('minam_projects_db_react_v9',${JSON.stringify(JSON.stringify(FIXTURES))});`);
  await send("Page.reload");
  await waitFor(async () => evaluate("document.body.innerText.includes('11 proyectos')"));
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
  const expectedSections=["I","III","II","IV","VIII","IX","XIII","XIV"];
  assert.equal(await evaluate("document.querySelectorAll('.execution-section-pencil').length"),8);
  for(const id of expectedSections){
    await openSection(id);
    assert.equal(await evaluate("!!document.querySelector('.execution-section-form')"),true);
    await closeSection();
  }
  assert.equal(await evaluate("document.querySelectorAll('.execution-project-milestones tbody tr').length"),4);
  assert.deepEqual(await evaluate("Array.from(document.querySelectorAll('.execution-physical-reports')).map(t=>t.tBodies[0].rows.length)"),[5,5]);
  assert.equal(await evaluate("document.querySelectorAll('.execution-closure-catalog tbody tr').length"),12);
  await openSection("VIII");
  assert.equal(await evaluate(`(()=>{
    const card=document.querySelector('.execution-section-list > .execution-section-card');
    const date=card.querySelector('input[type=date]');
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(date,'2026-12-04');date.dispatchEvent(new Event('input',{bubbles:true}));date.dispatchEvent(new Event('change',{bubbles:true}));
    const pdf=card.querySelector('input[type=file]');
    const file=new File(['%PDF-1.4\\n%%EOF'],'taller-qa.pdf',{type:'application/pdf'});
    const data=new DataTransfer();data.items.add(file);pdf.files=data.files;pdf.dispatchEvent(new Event('change',{bubbles:true}));return true;
  })()`),true);
  await waitFor(()=>evaluate("document.querySelector('.execution-section-dialog')?.innerText.includes('taller-qa.pdf')"));
  assert.equal(await clickText("Guardar sección"),true);
  await waitFor(()=>evaluate("!document.querySelector('.execution-section-dialog')"));
  assert.equal(await evaluate(`(()=>{const r=JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>k.startsWith('minam_execution_tracking_v1_'))));return r.inceptionWorkshop.length===4&&r.inceptionWorkshop[0].date==='2026-12-04'&&r.documentAttachments[r.inceptionWorkshop[0].evidenceKey]?.name==='taller-qa.pdf'&&r.historicalWorkshop.length===11&&Array.isArray(r.changeControls)&&Array.isArray(r.communications);})()`),true);
  console.log("PASS: ocho secciones, taller fijo, evidencia persistida, histórico conservado");
  await openSection("XIV");
  for(const [i,label] of ["Documento con firma digital de elaboración","Documento con firma digital de revisión"].entries()){
    assert.equal(await evaluate(`(()=>{const input=Array.from(document.querySelectorAll('input[type=file]')).find(e=>e.getAttribute('aria-label')==='Adjuntar PDF: '+${JSON.stringify(label)});if(!input)return false;const file=new File(['%PDF-1.4\\n%%EOF'],'firma-'+${i}+'.pdf',{type:'application/pdf'});const data=new DataTransfer();data.items.add(file);input.files=data.files;input.dispatchEvent(new Event('change',{bubbles:true}));return true;})()`),true);
    await waitFor(()=>evaluate("document.querySelector('.execution-section-dialog').innerText.includes('firma-"+i+".pdf')"));
  }
  assert.equal(await clickText("Guardar sección"),true);
  await waitFor(()=>evaluate("!document.querySelector('.execution-section-dialog')"));
  assert.equal(await evaluate(`(()=>{const r=JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>k.startsWith('minam_execution_tracking_v1_'))));return r.documentAttachments['XIV. Validación|firma-elaboracion']?.name==='firma-0.pdf'&&r.documentAttachments['XIV. Validación|firma-revision']?.name==='firma-1.pdf';})()`),true);
  console.log("PASS: evidencia firmada independiente de elaboración y revisión");
  await openSection("XIII");
  assert.equal(await evaluate(`(()=>{const inputs=document.querySelectorAll('.execution-section-dialog input[type=date]');if(inputs.length!==2)return false;const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;['2026-12-01','2026-12-03'].forEach((v,i)=>{setter.call(inputs[i],v);inputs[i].dispatchEvent(new Event('input',{bubbles:true}));inputs[i].dispatchEvent(new Event('change',{bubbles:true}));});return true;})()`),true);
  assert.equal(await clickText("Guardar sección"),true);
  await waitFor(()=>evaluate("!document.querySelector('.execution-section-dialog')"));
  assert.equal(await evaluate("document.querySelector('.execution-closure-catalog tbody tr:nth-child(2)').textContent.includes('2026-12-01')&&document.querySelector('.execution-closure-catalog tbody tr:nth-child(3)').textContent.includes('2026-12-03')"),true);
  console.log("PASS: fechas independientes del cierre administrativo");
  assert.equal(await evaluate(`(()=>{window.__printed="";window.open=()=>({opener:null,document:{write:html=>window.__printed=html,close:()=>{}}});return true;})()`),true);
  assert.equal(await clickText("Imprimir ficha"),true);
  await waitFor(()=>evaluate("!!document.querySelector('.execution-print-options')"));
  assert.deepEqual(await evaluate("Array.from(document.querySelectorAll('.execution-print-options input')).map(x=>x.value)"),expectedSections);
  assert.equal(await evaluate("document.querySelector('.execution-print-form button[type=submit]').click();true"),true);
  await waitFor(()=>evaluate("window.__printed.length>0"));
  assert.deepEqual(await evaluate("Array.from(new DOMParser().parseFromString(window.__printed,'text/html').querySelectorAll('.apec-form-table > tbody > tr[data-section]')).map(r=>r.dataset.section)"),expectedSections);
  assert.equal(await evaluate("window.__printed.includes('Comité Técnico')&&window.__printed.includes('Taller de incepción')&&window.__printed.includes('taller-qa.pdf')"),true);
  assert.equal(await clickText("Imprimir ficha"),true);
  await waitFor(()=>evaluate("!!document.querySelector('.execution-print-options')"));
  assert.equal(await clickText("Limpiar selección"),true);
  assert.equal(await evaluate("document.querySelector('.execution-print-options input[value=VIII]').click();true"),true);
  assert.equal(await evaluate("document.querySelector('.execution-print-form button[type=submit]').click();true"),true);
  await waitFor(()=>evaluate("!document.querySelector('.execution-print-options')"));
  assert.deepEqual(await evaluate("Array.from(new DOMParser().parseFromString(window.__printed,'text/html').querySelectorAll('.apec-form-table > tbody > tr[data-section]')).map(r=>r.dataset.section)"),["VIII"]);
  console.log("PASS: impresión completa y selectiva con orden y secciones correctas");
  await openSection("II");
  assert.equal(await evaluate("document.querySelectorAll('.execution-date-control input[type=date]').length"),10);
  assert.deepEqual(await evaluate("Array.from(document.querySelectorAll('.execution-section-list > .execution-section-card > h4')).map(e=>e.textContent)"),baseDocumentCatalog.map((title,i)=>`${i+1}. ${title}`));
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
  assert.equal(await evaluate("Boolean(document.querySelector('.execution-governance').compareDocumentPosition(document.querySelector('.execution-base-documents')) & Node.DOCUMENT_POSITION_FOLLOWING)"),true);
  assert.equal(await evaluate("document.querySelectorAll('.execution-base-documents tbody tr').length"),10);
  assert.equal(await evaluate("document.querySelectorAll('.execution-planning-documents tbody tr').length"),14);
  assert.equal(await evaluate("document.querySelectorAll('.execution-committee-members li').length > 1"),true);
  await openSection("IV");
  assert.deepEqual(await evaluate("Array.from(document.querySelectorAll('.execution-section-list > .execution-section-card > h4')).map(e=>e.textContent)"),planningDocumentCatalog.map((title,i)=>`${i+1}. ${title}`));
  assert.equal(await evaluate("document.querySelectorAll('.execution-date-control input[type=date]').length"),28);
  assert.equal(await evaluate(`(()=>{
    const inputs=document.querySelectorAll('.execution-date-control input[type=date]');
    const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;
    setter.call(inputs[0],'2026-11-01');inputs[0].dispatchEvent(new Event('input',{bubbles:true}));inputs[0].dispatchEvent(new Event('change',{bubbles:true}));
    setter.call(inputs[1],'2026-11-02');inputs[1].dispatchEvent(new Event('input',{bubbles:true}));inputs[1].dispatchEvent(new Event('change',{bubbles:true}));return true;
  })()`),true);
  const setSummary=async value=>evaluate(`(()=>{const input=document.querySelector('.execution-section-list textarea');Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(input,${JSON.stringify(value)});input.dispatchEvent(new Event('input',{bubbles:true}));return true;})()`);
  await setSummary(Array(21).fill("palabra").join(" "));
  await sleep(100);
  assert.equal(await clickText("Guardar sección"),true);
  await waitFor(()=>evaluate("document.body.innerText.includes('debe tener como máximo 20 palabras')"));
  await setSummary("Resumen validado");
  assert.equal(await evaluate(`(()=>{
    const docs=document.querySelectorAll('.execution-section-list .execution-section-document');
    const pdf=docs[0]?.querySelector('input[type=file]');
    const link=docs[1]?.querySelector('input[type=url]');
    if(!pdf||!link)return false;
    const file=new File(['%PDF-1.4\\n%%EOF'],'plan-qa.pdf',{type:'application/pdf'});
    const data=new DataTransfer();data.items.add(file);pdf.files=data.files;pdf.dispatchEvent(new Event('change',{bubbles:true}));
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(link,'https://example.com/plan-qa');
    link.dispatchEvent(new Event('input',{bubbles:true}));
    return true;
  })()`),true);
  await waitFor(()=>evaluate("document.querySelector('.execution-section-dialog')?.innerText.includes('plan-qa.pdf')"));
  await sleep(100);
  assert.equal(await clickText("Guardar sección"),true);
  await waitFor(()=>evaluate("!document.querySelector('.execution-section-dialog')"));
  assert.equal(await evaluate(`(()=>{const k=Object.keys(localStorage).find(k=>k.startsWith('minam_execution_tracking_v1_'));const r=JSON.parse(localStorage.getItem(k));const p=r.planningInstruments[0];return r.baseDocuments.length===10&&r.planningInstruments.length===14&&p.directorApprovalDate==='2026-11-01'&&p.committeeApprovalDate==='2026-11-02'&&p.comments==='Resumen validado';})()`),true);
  assert.equal(await evaluate(`(()=>{const rows=document.querySelectorAll('.execution-planning-documents tbody tr');return rows[0].cells[3].querySelector('a')?.textContent.includes('plan-qa.pdf')&&rows[1].cells[3].querySelector('a')?.href==='https://example.com/plan-qa';})()`),true);
  console.log("PASS: catálogo 10/14, orden, enumeración, fechas independientes y límite de sumilla");
  console.log("PASS: PDF y enlace de planificación en la columna Sumilla");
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
  await waitFor(async () => evaluate("document.body.innerText.includes('11 proyectos')"));
  assert.equal(await clickText("Conservación y gestión sostenible de ecosistemas amazónicos"), true);
  await sleep(200);
  assert.equal(await clickText("SEGUIMIENTO DE EJECUCIÓN"), true);
  await sleep(250);
  assert.equal(await evaluate("document.body.innerText.includes('EVIDENCIA FUNCIONAL MINAM 2026')"), true);
  assert.equal(await evaluate("document.querySelector('.execution-project-milestones tbody tr:first-child').textContent.includes('taller-qa.pdf')"),true);
  assert.equal(await evaluate("document.querySelector('.execution-planning-documents tbody tr').cells[1].textContent==='2026-11-01'&&document.querySelector('.execution-planning-documents tbody tr').cells[2].textContent==='2026-11-02'&&document.querySelector('.execution-planning-documents tbody tr').cells[3].textContent.includes('plan-qa.pdf')"),true);
  console.log("PASS: persistencia después de recarga");

  // Iteración 3: los tres comités se editan desde el único lápiz de Gobernanza.
  assert.equal(await evaluate("document.querySelectorAll('.execution-governance').length"),1);
  assert.equal(await evaluate("document.querySelectorAll('.execution-governance .execution-section-pencil').length"),1);
  assert.equal(await evaluate("!document.body.innerText.includes('Historial de adendas a convenios')"),true);
  assert.equal(await evaluate(`(()=>{
    const key=Object.keys(localStorage).find(k=>k.startsWith('minam_execution_tracking_v1_'));
    const r=JSON.parse(localStorage.getItem(key));
    return r.governance.documents.length===4 && r.governance.committees.directivo.sessions.length===3 &&
      r.governance.committees.directivo.sessions.some(s=>s.name==='Sesión de instalación') &&
      r.governance.committees.tecnico.members==='Pendiente';
  })()`),true);
  await openSection("III");
  assert.equal(await evaluate("document.querySelectorAll('.execution-section-dialog .execution-section-card').length>=3"),true);
  for(const [index,value] of ["QA Directivo","QA Técnico","QA Consultivo"].entries()){
    assert.equal(await evaluate(`(()=>{
      const card=Array.from(document.querySelectorAll('.execution-section-dialog .execution-section-card')).find(c=>c.querySelector('h4')?.textContent===${JSON.stringify(["Comité Directivo","Comité Técnico","Comité Consultivo"][index])});
      const input=card?.querySelector('input[type=text]');
      if(!input)return false;
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,${JSON.stringify(value)});
      input.dispatchEvent(new Event('input',{bubbles:true}));
      return true;
    })()`),true);
  }
  await sleep(160);
  assert.equal(await clickText("Guardar sección"),true);
  await waitFor(()=>evaluate("!document.querySelector('.execution-section-dialog')"));
  assert.equal(await evaluate(`(()=>{
    const key=Object.keys(localStorage).find(k=>k.startsWith('minam_execution_tracking_v1_'));
    const c=JSON.parse(localStorage.getItem(key)).governance.committees;
    return c.directivo.leader==='QA Directivo' && c.tecnico.leader==='QA Técnico' && c.consultivo.leader==='QA Consultivo';
  })()`),true);
  await send("Page.reload",{ignoreCache:true});
  await waitFor(async()=>evaluate("document.body.innerText.includes('11 proyectos')"));
  assert.equal(await clickText("Conservación y gestión sostenible de ecosistemas amazónicos"),true);
  await sleep(200);
  assert.equal(await clickText("SEGUIMIENTO DE EJECUCIÓN"),true);
  await sleep(250);
  assert.equal(await evaluate("document.body.innerText.includes('QA Directivo') && document.body.innerText.includes('QA Técnico') && document.body.innerText.includes('QA Consultivo')"),true);
  console.log("PASS: tres comités editables y persistentes tras recarga");

  // Adjuntar evidencia a una nueva sesión del Comité Técnico.
  await openSection("III");
  assert.equal(await evaluate(`(()=>{
    const card=Array.from(document.querySelectorAll('.execution-section-dialog .execution-section-card')).find(c=>c.querySelector('h4')?.textContent==='Comité Técnico');
    const button=Array.from(card?.querySelectorAll('button')||[]).find(b=>b.textContent.includes('Añadir sesión'));
    if(!button)return false;button.click();return true;
  })()`),true);
  await sleep(100);
  assert.equal(await evaluate(`(()=>{
    const card=Array.from(document.querySelectorAll('.execution-section-dialog .execution-section-card')).find(c=>c.querySelector('h4')?.textContent==='Comité Técnico');
    const session=Array.from(card.querySelectorAll('.execution-section-card')).find(c=>c.querySelector('input[aria-label="Adjuntar PDF: Convocatoria"]'));
    const name=session?.querySelector('input[type=text]');
    const pdf=session?.querySelector('input[aria-label="Adjuntar PDF: Convocatoria"]');
    if(!name||!pdf)return false;
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(name,'Sesión de prueba');
    name.dispatchEvent(new Event('input',{bubbles:true}));
    const file=new File(['%PDF-1.4\\n%%EOF'],'convocatoria-tecnica.pdf',{type:'application/pdf'});
    const data=new DataTransfer();data.items.add(file);pdf.files=data.files;
    pdf.dispatchEvent(new Event('change',{bubbles:true}));
    return true;
  })()`),true);
  await waitFor(()=>evaluate("document.querySelector('.execution-section-dialog')?.innerText.includes('convocatoria-tecnica.pdf')"));
  assert.equal(await clickText("Guardar sección"),true);
  await waitFor(()=>evaluate("!document.querySelector('.execution-section-dialog')"));
  assert.equal(await evaluate(`(()=>{
    const key=Object.keys(localStorage).find(k=>k.startsWith('minam_execution_tracking_v1_'));
    const r=JSON.parse(localStorage.getItem(key));
    const session=r.governance.committees.tecnico.sessions[0];
    return session.name==='Sesión de prueba' && r.documentAttachments['III. Gobernanza|tecnico|sesion|'+session.id+'|convocatoria']?.name==='convocatoria-tecnica.pdf';
  })()`),true);
  console.log("PASS: nueva sesión y PDF de Comité Técnico guardados");

  await openSection("IX");
  assert.equal(await evaluate(`(()=>{const cards=Array.from(document.querySelectorAll('.execution-section-card'));const labels=['6.a. Evaluación final — Fecha prevista','6.b. Evaluación final — Fecha real de finalización'];const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;return labels.every((l,i)=>{const input=cards.find(c=>c.querySelector('h4')?.textContent===l)?.querySelector('input[type=date]');if(!input)return false;setter.call(input,['2026-11-01','2026-11-20'][i]);input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));return true;});})()`),true);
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
  assert.equal(await evaluate("document.querySelector('.execution-tracking-catalog').textContent.includes('2026-11-01')&&document.querySelector('.execution-tracking-catalog').textContent.includes('2026-11-20')"),true);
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
  await send("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await sleep(200);
  assert.equal(await evaluate(`(()=>{
    const section=document.querySelector('.execution-governance');
    const rect=section?.getBoundingClientRect();
    const scroll=section?.querySelector('.execution-table-scroll');
    return !!rect && rect.width>0 && rect.width<=innerWidth+1 && !!scroll && scroll.scrollWidth>=scroll.clientWidth;
  })()`),true);
  await send("Emulation.clearDeviceMetricsOverride");
  console.log("PASS: gobernanza adaptable a viewport móvil");
  assert.equal(await clickText("Volver"),true);
  await waitFor(()=>evaluate("document.querySelectorAll('.project-name-btn').length===11"));
  const projectNames=await evaluate("Array.from(document.querySelectorAll('.project-name-btn')).map(b=>b.textContent.trim())");
  for(const name of projectNames.filter(n=>!n.startsWith("Construyendo bienestar humano"))){
    assert.equal(await evaluate(`(()=>{const b=Array.from(document.querySelectorAll('.project-name-btn')).find(b=>b.textContent.trim()===${JSON.stringify(name)});if(!b)return false;b.click();return true;})()`),true);
    await waitFor(()=>evaluate("document.body.innerText.includes('SEGUIMIENTO DE EJECUCIÓN')"));
    assert.equal(await clickText("SEGUIMIENTO DE EJECUCIÓN"),true);
    await waitFor(()=>evaluate("!!document.querySelector('.execution-planning-documents')"));
    assert.deepEqual(await evaluate("Array.from(document.querySelectorAll('.execution-base-documents tbody tr')).map(r=>r.cells[0].textContent.replace(/^(\\d+\\.\\s*)/,'').replace(/\\s*\\(sin archivo\\)\\s*$/,'').trim())"),baseDocumentCatalog);
    assert.deepEqual(await evaluate("Array.from(document.querySelectorAll('.execution-planning-documents tbody tr')).map(r=>r.cells[0].textContent.replace(/^(\\d+\\.\\s*)/,'').trim())"),planningDocumentCatalog);
    assert.equal(await evaluate("document.querySelectorAll('.execution-section-pencil').length===8&&document.querySelectorAll('.execution-project-milestones tbody tr').length===4&&document.querySelectorAll('.execution-physical-reports tbody tr').length===10&&document.querySelectorAll('.execution-closure-catalog tbody tr').length===12"),true);
    assert.equal(await clickText("Volver"),true);
    await waitFor(()=>evaluate("document.querySelectorAll('.project-name-btn').length===11"));
  }
  console.log("PASS: catálogo idéntico en los 10 proyectos anteriores");
  assert.equal(await clickText("Construyendo bienestar humano"),true);
  await waitFor(()=>evaluate("document.body.innerText.includes('7,909,260 ha')"));
  assert.equal(await evaluate("document.body.innerText.includes('15,599,083')&&document.body.innerText.includes('742,813')&&document.body.innerText.includes('Coviriali')&&!document.body.innerText.includes('48,500 personas')&&!document.body.innerText.includes('Miguel Ángel Vásquez')&&document.body.innerText.includes('SEGUIMIENTO DE EJECUCIÓN')"),true);
  assert.equal(await evaluate("Array.from(document.querySelectorAll('.tech-sheet-summary .apec-value')).every(e=>getComputedStyle(e).fontWeight==='600')&&Array.from(document.querySelectorAll('.tech-sheet .tech-financing .apec-cell-table tbody td:last-child,.tech-sheet .tech-indicators-table tbody td:nth-child(2),.tech-sheet .tech-components-table tbody td:first-child')).every(e=>getComputedStyle(e).fontWeight==='700')&&getComputedStyle(document.querySelector('.tech-identity-name')).color==='rgb(0, 90, 54)'"),true);
  assert.equal(await evaluate("document.querySelectorAll('.tech-result-label').length>0&&[...document.querySelectorAll('.tech-result-label')].every(e=>getComputedStyle(e).fontWeight==='700')&&!document.querySelector('.project-value-plain').textContent.includes('Nota del cuadro recibido')&&!document.querySelector('.project-value-plain').textContent.includes('Área total bajo manejo mejorado')&&!document.querySelector('.tech-financing').textContent.includes('Total declarado')&&!!document.querySelector('.tech-agency-table')"),true);
  assert.equal(await evaluate("Array.from(document.querySelectorAll('.project-value-plain .apec-cell-table th')).every(e=>getComputedStyle(e).fontWeight==='700'&&getComputedStyle(e).color==='rgb(0, 90, 54)')"),true);
  console.log("PASS: valores uniformes y encabezados institucionales conservados");
  await evaluate("window.open=()=>({document:{write:html=>window.__aslPrint=html,close:()=>{}}})");
  assert.equal(await clickText("Imprimir Ficha"),true);
  assert.equal(await evaluate("window.__aslPrint.includes('7,909,260 ha')&&window.__aslPrint.includes('742,813')&&!window.__aslPrint.includes('48,500 personas')"),true);
  assert.equal(await evaluate("window.__aslPrint.includes('class=\"tech-result-label\"')&&window.__aslPrint.includes('tech-agency-table')&&!window.__aslPrint.includes('Nota del cuadro recibido')&&!window.__aslPrint.includes('Área total bajo manejo mejorado')&&!window.__aslPrint.includes('Total declarado')"),true);
  assert.equal(await evaluate(`(()=>{const rows=Array.from(document.querySelectorAll('.project-value-plain > tbody > tr'));const i=rows.findIndex(r=>r.cells[0].textContent==='Agencia implementadora FMAM');return i>=0&&rows[i+1].cells[0].textContent==='Entidad Ejecutora'&&rows[i+1].cells[1].textContent==='Pendiente'&&rows[i+2].cells[0].textContent==='Entidad de Apoyo en la ejecución'&&rows[i+2].cells[1].textContent==='Pendiente';})()`),true);
  assert.equal(await evaluate(`(()=>{const rows=Array.from(new DOMParser().parseFromString(window.__aslPrint,'text/html').querySelectorAll('.apec-form-table > tbody > tr'));const i=rows.findIndex(r=>r.cells[0].textContent==='Agencia implementadora FMAM');return i>=0&&rows[i+1].cells[0].textContent==='Entidad Ejecutora'&&rows[i+1].cells[1].textContent==='Pendiente'&&rows[i+2].cells[0].textContent==='Entidad de Apoyo en la ejecución'&&rows[i+2].cells[1].textContent==='Pendiente';})()`),true);
  console.log("PASS: entidades independientes, orden correcto y sin asignaciones ficticias");
  console.log("PASS: ASL2 real, ficha y impresión sin datos ficticios");
  assert.equal(await clickText("SEGUIMIENTO DE EJECUCIÓN"),true);
  await waitFor(()=>evaluate("document.querySelectorAll('.execution-section-pencil').length===8"));
  assert.equal(await evaluate("document.querySelectorAll('.execution-base-documents tbody tr').length===10&&document.querySelectorAll('.execution-planning-documents tbody tr').length===14&&document.querySelectorAll('.execution-project-milestones tbody tr').length===4&&document.querySelectorAll('.execution-physical-reports tbody tr').length===10&&document.querySelectorAll('.execution-closure-catalog tbody tr').length===12"),true);
  assert.equal(await evaluate("document.body.innerText.includes('Duración del proyecto: Pendiente')&&!document.body.innerText.includes('Carmen Rosa')&&!document.body.innerText.includes('Voz y voto')&&!document.body.innerText.includes('850,000 ha')&&!document.body.innerText.includes('Avance acumulado')"),true);
  console.log("PASS: seguimiento ASL2 completo y sin registros inventados");
  console.log("PASS: smoke funcional (navegador Chrome aislado)");
} finally {
  socket?.close();
  chrome.kill("SIGTERM");
  vite.kill("SIGTERM");
  await sleep(300);
  await rm(profile, { recursive: true, force: true }).catch(() => {});
}
