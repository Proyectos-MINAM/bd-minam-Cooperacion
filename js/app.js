const SEED_PROJECTS = [
  {
    id: "GEF-001",
    name: "Conservación y gestión sostenible de ecosistemas amazónicos",
    year: 2025,
    type: "Proyecto individual",
    scope: "Nacional",
    status: "Ejecución",
    approved: true,
    region: "Loreto",
    country: "Perú",
    entity: "MINAM",
    agency: "Agencia A (demo)",
    focal: "Biodiversidad",
    acronym: "AMAZONIA",
    start: "2025-03-15",
    end: "2028-12-31",
    amount: "US$ 4 500 000",
    docs: ["Convenio", "PRODOC", "Plan Operativo"],
    coords: [-3.7437, -73.2516],
  },
  {
    id: "GEF-002",
    name: "Fortalecimiento de capacidades para la acción climática",
    year: 2026,
    type: "Actividad habilitante",
    scope: "Nacional",
    status: "Diseño",
    approved: false,
    region: "Lima",
    country: "Perú",
    entity: "MINAM",
    agency: "Agencia B (demo)",
    focal: "Cambio climático",
    acronym: "CLIMA",
    start: "2026-06-01",
    end: "2028-06-30",
    amount: "US$ 850 000",
    docs: ["PRODOC"],
    coords: [-12.0464, -77.0428],
  },
  {
    id: "GEF-003",
    name: "Programa regional de recuperación de paisajes andinos",
    year: 2024,
    type: "Programa integrado",
    scope: "Regional",
    status: "Ejecución",
    approved: true,
    region: "Cusco",
    country: "Colombia",
    entity: "MINAM",
    agency: "Agencia A (demo)",
    focal: "Degradación de tierras",
    acronym: "ANDES",
    start: "2024-09-10",
    end: "2029-10-30",
    amount: "US$ 7 200 000",
    docs: ["Convenio", "Plan Operativo"],
    coords: [-13.5319, -71.9675],
  },
  {
    id: "GEF-004",
    name: "Gestión de residuos y reducción de contaminantes persistentes",
    year: 2023,
    type: "Proyecto individual",
    scope: "Nacional",
    status: "Cierre",
    approved: true,
    region: "Piura",
    country: "Perú",
    entity: "Otro sector",
    agency: "Agencia B (demo)",
    focal: "Productos químicos y desechos",
    acronym: "RESIDUOS",
    start: "2023-02-05",
    end: "2026-02-05",
    amount: "US$ 2 100 000",
    docs: ["PRODOC", "Informe de evaluación final"],
    coords: [-5.1945, -80.6328],
  },
  {
    id: "GEF-005",
    name: "Cooperación binacional para la cuenca del río Putumayo",
    year: 2025,
    type: "Programa integrado",
    scope: "Global",
    status: "Diseño",
    approved: false,
    region: "Loreto",
    country: "Ecuador",
    entity: "MINAM",
    agency: "Agencia A (demo)",
    focal: "Aguas internacionales",
    acronym: "AGUA",
    start: "2025-11-02",
    end: "2029-11-02",
    amount: "US$ 5 000 000",
    docs: ["Convenio", "PRODOC"],
    coords: [-2.5, -72.0],
  },
  {
    id: "BID-006",
    name: "Restauración de bosques y paisajes en la cuenca del Mayo",
    year: 2024,
    type: "Proyecto individual",
    scope: "Nacional",
    status: "Ejecución",
    approved: true,
    region: "San Martín",
    country: "Perú",
    entity: "MINAM",
    agency: "Banco Interamericano de Desarrollo (BID)",
    focal: "Biodiversidad",
    acronym: "BOSQUES-MAYO",
    start: "2024-04-01",
    end: "2028-04-01",
    amount: "US$ 3 800 000",
    docs: ["Convenio", "Plan Operativo"],
    coords: [-6.4825, -76.3711],
  },
  {
    id: "CAF-007",
    name: "Vigilancia territorial y control de deforestación en Madre de Dios",
    year: 2025,
    type: "Programa integrado",
    scope: "Regional",
    status: "Ejecución",
    approved: true,
    region: "Madre de Dios",
    country: "Perú",
    entity: "MINAM",
    agency: "CAF - Banco de Desarrollo",
    focal: "Degradación de tierras",
    acronym: "VIGILANCIA-MDD",
    start: "2025-01-15",
    end: "2029-12-31",
    amount: "US$ 6 100 000",
    docs: ["PRODOC", "Plan Operativo"],
    coords: [-12.5933, -69.1891],
  },
  {
    id: "PNUD-008",
    name: "Gestión integrada de recursos hídricos en cuencas de Arequipa",
    year: 2026,
    type: "Proyecto individual",
    scope: "Nacional",
    status: "Diseño",
    approved: false,
    region: "Arequipa",
    country: "Perú",
    entity: "MINAM",
    agency: "PNUD",
    focal: "Aguas internacionales",
    acronym: "AGUAS-SUR",
    start: "2026-08-01",
    end: "2030-08-01",
    amount: "US$ 2 900 000",
    docs: ["PRODOC"],
    coords: [-16.4090, -71.5375],
  },
  {
    id: "GEF-009",
    name: "Conservación de bofedales y pastizales altoandinos en Puno",
    year: 2023,
    type: "Proyecto individual",
    scope: "Nacional",
    status: "Cierre",
    approved: true,
    region: "Puno",
    country: "Perú",
    entity: "MINAM",
    agency: "Agencia A (demo)",
    focal: "Biodiversidad",
    acronym: "BOFEDALES-PUNO",
    start: "2023-05-10",
    end: "2026-05-10",
    amount: "US$ 1 750 000",
    docs: ["Convenio", "Informe de evaluación final"],
    coords: [-15.8422, -70.0199],
  },
  {
    id: "BM-010",
    name: "Resiliencia costera y áreas marinas protegidas en Áncash",
    year: 2024,
    type: "Proyecto individual",
    scope: "Nacional",
    status: "Ejecución",
    approved: true,
    region: "Áncash",
    country: "Perú",
    entity: "Otro sector",
    agency: "Banco Mundial",
    focal: "Cambio climático",
    acronym: "MAR-ANCASH",
    start: "2024-02-20",
    end: "2028-02-20",
    amount: "US$ 4 200 000",
    docs: ["Convenio", "PRODOC"],
    coords: [-9.5278, -77.5278],
  },
];

const DEPARTMENT_COORDS = {
  Amazonas: [-6.2317, -77.8690],
  Áncash: [-9.5278, -77.5278],
  Apurímac: [-13.6339, -72.8814],
  Arequipa: [-16.4090, -71.5375],
  Ayacucho: [-13.1588, -74.2239],
  Cajamarca: [-7.1617, -78.5128],
  Callao: [-12.0566, -77.1181],
  Cusco: [-13.5319, -71.9675],
  Huancavelica: [-12.7864, -74.9757],
  Huánuco: [-9.9306, -76.2422],
  Ica: [-14.0678, -75.7286],
  Junín: [-12.0651, -75.2049],
  "La Libertad": [-8.1091, -79.0288],
  Lambayeque: [-6.7714, -79.8409],
  Lima: [-12.0464, -77.0428],
  Loreto: [-3.7491, -73.2538],
  "Madre de Dios": [-12.5933, -69.1891],
  Moquegua: [-17.1983, -70.9357],
  Pasco: [-10.6675, -76.2561],
  Piura: [-5.1945, -80.6328],
  Puno: [-15.8422, -70.0199],
  "San Martín": [-6.4853, -76.3686],
  Tacna: [-18.0146, -70.2536],
  Tumbes: [-3.5669, -80.4515],
  Ucayali: [-8.3791, -74.5539],
  Multiregional: [-9.19, -75.0152],
};

function loadStoredProjects() {
  try {
    const raw = localStorage.getItem("minam_projects_db_v2");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.warn("Error leyendo proyectos de localStorage", e);
  }
  return [...SEED_PROJECTS];
}

let PROJECTS = loadStoredProjects();

function saveProjects() {
  try {
    localStorage.setItem("minam_projects_db_v2", JSON.stringify(PROJECTS));
  } catch (e) {
    console.warn("Error guardando proyectos en localStorage", e);
  }
}

function loadStoredUser() {
  try {
    const raw = localStorage.getItem("minam_auth_user");
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn("Error leyendo usuario de sesión", e);
  }
  return null;
}

let currentUser = loadStoredUser();

function saveUser(u) {
  currentUser = u;
  try {
    if (u) {
      localStorage.setItem("minam_auth_user", JSON.stringify(u));
    } else {
      localStorage.removeItem("minam_auth_user");
    }
  } catch (e) {
    console.warn("Error guardando usuario de sesión", e);
  }
  updateAuthUI();
}

let filtered = [...PROJECTS],
  current = PROJECTS[0],
  currentTab = "general",
  currentResultView = "table",
  map = null,
  markersLayer = null,
  gisMap = null,
  gisMarkersLayer = null,
  gisCurrentStatus = "";

const $ = (id) => document.getElementById(id);
const val = (id) => ($(id) ? $(id).value.trim() : "");
const norm = (s) =>
  String(s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
const match = (a, b) => !b || norm(a).includes(norm(b));

function render() {
  $("resultCount").textContent = filtered.length + " resultado(s)";
  $("results").innerHTML = filtered.length
    ? filtered
        .map(
          (p) =>
            `<tr><td><button class="link" onclick="openProject('${p.id}')">${p.name}</button></td><td>${p.id}</td><td>${p.year}</td><td>${p.type}</td><td>${p.scope}</td><td><span class="tag ${norm(p.status)}">${p.status}</span></td></tr>`,
        )
        .join("")
    : '<tr><td colspan="6" class="empty">No se encontraron proyectos con estos criterios. Utilice «Limpiar» para volver a la lista.</td></tr>';

  if (currentResultView === "map") {
    renderMap();
  }
}

function initMapIfNeeded() {
  if (map || typeof L === "undefined") return;
  const container = document.getElementById("projectMap");
  if (!container) return;

  map = L.map("projectMap", {
    center: [-9.19, -75.0152],
    zoom: 5,
    minZoom: 4,
    maxZoom: 13,
    zoomControl: true,
  });

  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors',
    maxZoom: 18,
  }).addTo(map);

  markersLayer = L.layerGroup().addTo(map);
}

function renderMap() {
  if (typeof L === "undefined") return;
  initMapIfNeeded();
  if (!map || !markersLayer) return;

  markersLayer.clearLayers();

  const validProjects = filtered.filter(
    (p) => Array.isArray(p.coords) && p.coords.length === 2,
  );
  const bounds = [];

  validProjects.forEach((p) => {
    const statusClass = norm(p.status);
    const pinHtml = `
      <div class="custom-map-pin pin-${statusClass}" title="${p.name}">
        <span class="pin-pulse"></span>
        <span class="pin-core"></span>
      </div>
    `;

    const customIcon = L.divIcon({
      className: "leaflet-custom-marker",
      html: pinHtml,
      iconSize: [26, 26],
      iconAnchor: [13, 13],
      popupAnchor: [0, -13],
    });

    const popupHtml = `
      <div class="map-popup-card">
        <div class="popup-top">
          <span class="tag ${statusClass}">${p.status}</span>
          <span class="popup-code">${p.id}</span>
        </div>
        <h4 class="popup-title">${p.name}</h4>
        <div class="popup-meta">
          <div><span>Región:</span> <strong>${p.region || "Multiregional"}</strong></div>
          <div><span>Presupuesto:</span> <strong>${p.amount}</strong></div>
          <div><span>Agencia / Fuente:</span> <strong>${p.agency}</strong></div>
          <div><span>Área focal:</span> <strong>${p.focal}</strong></div>
        </div>
        <div class="popup-footer">
          <button type="button" class="btn btn-sm" onclick="openProject('${p.id}')">
            Ver ficha técnica completa →
          </button>
        </div>
      </div>
    `;

    const marker = L.marker(p.coords, { icon: customIcon });
    marker.bindPopup(popupHtml, { maxWidth: 320, minWidth: 260 });
    markersLayer.addLayer(marker);
    bounds.push(p.coords);
  });

  const countEl = $("mapProjectCount");
  if (countEl) {
    countEl.textContent = `${validProjects.length} proyecto(s) georreferenciado(s)`;
  }

  if (bounds.length > 0) {
    map.fitBounds(bounds, { padding: [45, 45], maxZoom: 8 });
  } else {
    resetMapView();
  }
}

function resetMapView() {
  if (map) {
    map.setView([-9.19, -75.0152], 5);
  }
}

function setResultView(mode) {
  currentResultView = mode;
  const isMap = mode === "map";

  const tableWrap = $("resultsTableWrap");
  const mapWrap = $("resultsMapWrap");
  const btnTable = $("btnViewTable");
  const btnMap = $("btnViewMap");

  if (tableWrap) tableWrap.classList.toggle("hidden", isMap);
  if (mapWrap) mapWrap.classList.toggle("hidden", !isMap);
  if (btnTable) btnTable.classList.toggle("active", !isMap);
  if (btnMap) btnMap.classList.toggle("active", isMap);

  if (isMap) {
    renderMap();
    setTimeout(() => {
      if (map) map.invalidateSize();
    }, 150);
  }
}

function showMapView() {
  resetAll(false);
  filtered = [...PROJECTS];
  goSearch("basic");
  setResultView("map");
  setSelected("quick-map");
  $("crumb").textContent = "Inicio / Consultar proyectos / Mapa de proyectos";
  $("resultsHeading").textContent = "Mapa georreferenciado de proyectos";
  scrollToContent("resultsMapWrap");
}
function goSearch(t) {
  activeView = "search";
  hideCategory();
  setSelected(t === "basic" ? "quick-basic" : "quick-advanced");
  $("mainView").classList.remove("hidden");
  $("mainView").style.display = "block";
  $("listingView").classList.add("hidden");
  $("detailView").style.display = "none";
  $("basicPane").classList.toggle("hidden", t !== "basic");
  $("advPane").classList.toggle("hidden", t !== "advanced");
  $("basicTab").classList.toggle("active", t === "basic");
  $("advTab").classList.toggle("active", t === "advanced");
  $("crumb").textContent =
    "Inicio / " + (t === "basic" ? "Búsqueda básica" : "Búsqueda avanzada");
  scrollToContent("mainView");
}
function goHome() {
  resetAll(false);
  filtered = [...PROJECTS];
  render();
  goSearch("basic");
  $("resultsHeading").textContent = "Proyectos registrados (demostración)";
  $("crumb").textContent = "Inicio / Base de datos de proyectos";
  setSelected("quick-basic");
}
function showAll() {
  resetAll(false);
  filtered = [...PROJECTS];
  render();
  goSearch("basic");
  $("resultsHeading").textContent = "Todos los proyectos";
}
function setSelected(id) {
  document
    .querySelectorAll(".quicklink")
    .forEach((b) => b.classList.toggle("selected", b.id === id));
}
function hideCategory() {
  const n = $("categoryNotice");
  n.classList.add("hidden");
  n.textContent = "";
}
function showCategory(kind) {
  resetAll(false);
  const config = {
    approved: {
      title: "Todos los proyectos aprobados",
      description:
        "Directorio de proyectos con condición de aprobación registrada, independientemente de su fase de ejecución.",
      test: (p) => p.approved,
      link: "quick-approved",
    },
    implementation: {
      title: "Proyectos en implementación",
      description:
        "Directorio de proyectos que se encuentran en fase de ejecución.",
      test: (p) => p.status === "Ejecución",
      link: "quick-implementation",
    },
    completed: {
      title: "Proyectos completados",
      description:
        "Directorio de proyectos en fase de cierre. La condición formal de «completado» debe definirse institucionalmente.",
      test: (p) => p.status === "Cierre",
      link: "quick-completed",
    },
  }[kind];
  activeView = "listing";
  activeCategory = kind;
  filtered = PROJECTS.filter(config.test);
  $("listingTitle").textContent = config.title;
  $("listingDesc").textContent = config.description;
  $("listingView").classList.remove("hidden");
  $("mainView").classList.add("hidden");
  $("mainView").style.display = "none";
  $("detailView").style.display = "none";
  renderListings();
  setSelected(config.link);
  $("crumb").textContent = "Inicio / Consultar proyectos / " + config.title;
  scrollToContent("listingView");
}
function showStatus(s) {
  resetAll(false);
  filtered = PROJECTS.filter((p) => p.status === s);
  render();
  $("resultsHeading").textContent = "Proyectos en " + s.toLowerCase();
  goSearch("basic");
}
function resetAll(display = true) {
  document.querySelectorAll("form").forEach((f) => f.reset());
  if (display) {
    showAll();
  }
}
$("basicForm").addEventListener("submit", (e) => {
  e.preventDefault();
  filtered = PROJECTS.filter(
    (p) =>
      match(p.name + " " + p.acronym, val("bname")) &&
      match(p.id, val("bcode")) &&
      (!val("btype") || p.type === val("btype")) &&
      (!val("bstatus") || p.status === val("bstatus")) &&
      (!val("bscope") || p.scope === val("bscope")) &&
      (!val("byear") || p.year == val("byear")) &&
      (!val("bentity") || p.entity === val("bentity")),
  );
  render();
  $("resultsHeading").textContent = "Resultados de búsqueda";
  $("resultsHeading").scrollIntoView({ behavior: "smooth" });
});
$("advForm").addEventListener("submit", (e) => {
  e.preventDefault();
  filtered = PROJECTS.filter((p) => {
    let search = norm(
      [p.name, p.acronym, p.focal, p.region, p.id, p.type, p.scope].join(" "),
    );
    let words = norm(val("awords")).split(/\s+/).filter(Boolean),
      any = norm(val("aany")).split(/\s+/).filter(Boolean),
      none = norm(val("anot")).split(/\s+/).filter(Boolean);
    return (
      words.every((w) => search.includes(w)) &&
      match(search, val("aphrase")) &&
      (!any.length || any.some((w) => search.includes(w))) &&
      none.every((w) => !search.includes(w)) &&
      (!val("afocal") || p.focal === val("afocal")) &&
      (!val("atype") || p.type === val("atype")) &&
      (!val("astatus") || p.status === val("astatus")) &&
      (!val("ascope") || p.scope === val("ascope")) &&
      (!val("aregion") || p.region === val("aregion")) &&
      (!val("acountry") || p.country === val("acountry")) &&
      (!val("ayfrom") || p.year >= +val("ayfrom")) &&
      (!val("ayto") || p.year <= +val("ayto")) &&
      (!val("aentity") || p.entity === val("aentity")) &&
      (!val("aagency") || p.agency === val("aagency"))
    );
  });
  render();
  $("resultsHeading").textContent = "Resultados de búsqueda avanzada";
  $("resultsHeading").scrollIntoView({ behavior: "smooth" });
});
function openProject(id) {
  returnView = activeView;
  returnCategory = activeCategory;
  returnScrollY = window.scrollY;
  setSelected("");
  current = PROJECTS.find((p) => p.id === id);
  $("mainView").style.display = "none";
  $("listingView").classList.add("hidden");
  $("detailView").style.display = "block";
  $("detailTitle").textContent = current.name;
  $("detailMeta").innerHTML =
    `<span>${current.id}</span><span>${current.status}</span><span>${current.scope}</span><span>${current.year}</span>` +
    (!current.approved ? ` <span style="background:#fee2e2;color:#991b1b;border:1px solid #fecaca;padding:2px 8px;border-radius:4px;font-weight:600;font-size:12px;">Restringido (Solo interno)</span>` : "");
  $("crumb").textContent = "Inicio / Proyectos / " + current.id;
  updateDetailAdminActions();
  detailTab("general");
  scrollToContent("detailView");
}
function backToResults() {
  $("detailView").style.display = "none";
  if (returnView === "listing") {
    $("listingView").classList.remove("hidden");
    $("mainView").classList.add("hidden");
    $("mainView").style.display = "none";
    const names = {
      approved: "Todos los proyectos aprobados",
      implementation: "Proyectos en implementación",
      completed: "Proyectos completados",
    };
    $("crumb").textContent =
      "Inicio / Consultar proyectos / " +
      (names[returnCategory] || "Proyectos");
    setSelected("quick-" + returnCategory);
  } else {
    $("mainView").style.display = "block";
    $("mainView").classList.remove("hidden");
    $("listingView").classList.add("hidden");
    $("crumb").textContent = "Inicio / Resultados de búsqueda";
    setSelected(
      $("advPane").classList.contains("hidden")
        ? "quick-basic"
        : "quick-advanced",
    );
    if (currentResultView === "map" && map) {
      setTimeout(() => map.invalidateSize(), 100);
    }
  }
  window.scrollTo({ top: returnScrollY, behavior: "instant" });
}
function dataPairs(items) {
  return (
    '<div class="data-grid">' +
    items
      .map(
        ([a, b]) =>
          `<div>${a}</div><div>${b || "Pendiente de validación"}</div>`,
      )
      .join("") +
    "</div>"
  );
}
function detailTab(t) {
  currentTab = t;
  document
    .querySelectorAll("[data-detail]")
    .forEach((b) => b.classList.toggle("active", b.dataset.detail === t));
  let p = current;
  let html = "";
  if (t === "general")
    html = dataPairs([
      ["Código de proyecto", p.id],
      ["Nombre oficial", p.name],
      ["Acrónimo", p.acronym],
      ["Área focal GEF", p.focal],
      ["Tipo de proyecto", p.type],
      ["Alcance", p.scope],
      ["Departamento / Región", p.region || "No corresponde"],
      ["País / participación", p.country],
      ["Entidad líder", p.entity],
      ["Estado actual", p.status],
      ["Fecha de inicio", p.start],
      ["Fecha de término esperado", p.end],
    ]);
  if (t === "finance")
    html =
      '<div class="note">Importes exclusivamente ilustrativos. Los campos financieros exactos dependen de si el alcance es nacional, regional o global.</div>' +
      dataPairs([
        ["Presupuesto de ejecución (demo)", p.amount],
        ["PPG", "Por registrar"],
        ["FEE del PPG", "Por registrar"],
        ["FEE de la ejecución", "Por registrar"],
        ["Costos administrativos", "Por registrar"],
        ["Cofinanciamiento país", "Por registrar"],
        ["Presupuesto Perú (si aplica)", "Por registrar"],
      ]);
  if (t === "actors")
    html = dataPairs([
      ["Dirección General encargada", "Por definir"],
      ["Director nacional", "Acceso sujeto a publicación autorizada"],
      ["Especialista encargado", "Acceso sujeto a publicación autorizada"],
      ["Agencia implementadora", p.agency],
      ["Entidad ejecutora", "Por definir"],
      ["Representación en gobernanza", "Por definir"],
    ]);
  if (t === "documents") {
    const docsList = p.docs
      .map((d, index) => {
        const isObj = typeof d === "object" && d !== null;
        const title = isObj ? d.name : d;
        const type = isObj ? d.type : "Documento oficial";
        const date = isObj ? d.date : p.year;
        const vis = isObj ? d.visibility : "Público";
        const size = isObj ? d.size : "1.5 MB";
        const filename = isObj
          ? d.filename
          : `${norm(d).replace(/\s+/g, "_")}.pdf`;
        const isPublic =
          vis.toLowerCase().includes("público") ||
          vis.toLowerCase().includes("publico");
        return `
        <tr>
          <td>
            <div style="display:flex;align-items:flex-start;gap:8px;">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#16654a" stroke-width="2" style="flex-shrink:0;margin-top:2px;">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
              <div>
                <strong>${title}</strong>
                <span class="listing-muted" style="display:block;font-size:11.5px;color:#677d7a;">${type} · ${size}</span>
              </div>
            </div>
          </td>
          <td>${date}</td>
          <td>
            ${
              currentUser
                ? `<button type="button" class="doc-pill-toggle ${isPublic ? "publico" : "institucional"}" onclick="toggleDocVisibility('${p.id}', ${index})" title="Haga clic para cambiar visibilidad">
                    ${vis} ⇄
                  </button>`
                : `<span class="doc-pill ${isPublic ? "publico" : "institucional"}">${vis}</span>`
            }
          </td>
          <td>
            <div style="display:flex;align-items:center;gap:10px;">
              <button type="button" class="link" onclick="downloadSimulatedDoc('${filename}', '${title.replace(/'/g, "\\'")}')">
                Descargar
              </button>
              ${
                currentUser
                  ? `<button type="button" class="btn-delete-doc" onclick="deleteDoc('${p.id}', ${index})" title="Eliminar documento">🗑</button>`
                  : ""
              }
            </div>
          </td>
        </tr>
      `;
      })
      .join("");

    html = `
      <div class="docs-section-toolbar">
        <div class="docs-section-hint">
          Repositorio oficial de documentación asociada al proyecto <strong>${p.id}</strong>.
        </div>
        <button type="button" class="btn btn-sm" onclick="openUploadModal('${p.id}')">
          + Subir documento a este proyecto
        </button>
      </div>
      <div class="tablewrap">
        <table class="docs">
          <thead>
            <tr>
              <th>Documento</th>
              <th>Fecha de emisión</th>
              <th>Visibilidad</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            ${docsList || '<tr><td colspan="4" class="empty">No hay documentos registrados para este proyecto.</td></tr>'}
          </tbody>
        </table>
      </div>
    `;
  }
  $("detailBody").innerHTML = html;
}

/* ==========================================================================
   Document Management & Institutional Upload (OGCAI MINAM)
   ========================================================================== */

let selectedFileObj = null;

function populateProjectOptions(selectedId = "") {
  const sel = $("upProject");
  if (!sel) return;
  sel.innerHTML = '<option value="">-- Seleccione el proyecto --</option>' +
    PROJECTS.map(
      (p) => `<option value="${p.id}" ${p.id === selectedId ? "selected" : ""}>[${p.id}] ${p.name}</option>`
    ).join("");
}

function openUploadModal(projectId = "") {
  populateProjectOptions(projectId || (current ? current.id : ""));
  const dateInput = $("upDate");
  if (dateInput && !dateInput.value) {
    dateInput.value = new Date().toISOString().split("T")[0];
  }
  const alertEl = $("uploadAlert");
  if (alertEl) {
    alertEl.className = "modal-alert hidden";
    alertEl.textContent = "";
  }
  clearSelectedFile();
  const m = $("uploadDocModal");
  if (!m) return;
  if (m.showModal) m.showModal();
  else m.setAttribute("open", "");
}

function closeUploadModal() {
  const m = $("uploadDocModal");
  if (!m) return;
  if (m.close) m.close();
  else m.removeAttribute("open");
  const form = $("uploadDocForm");
  if (form) form.reset();
  clearSelectedFile();
}

function triggerFileInput() {
  const input = $("docFileInput");
  if (input) input.click();
}

function handleFileSelected(input) {
  if (input.files && input.files[0]) {
    selectedFileObj = input.files[0];
    const nameEl = $("selectedFileName");
    const sizeEl = $("selectedFileSize");
    if (nameEl) nameEl.textContent = selectedFileObj.name;
    if (sizeEl) sizeEl.textContent = `(${formatFileSize(selectedFileObj.size)})`;
    $("dropzonePrompt").classList.add("hidden");
    $("dropzoneFileSelected").classList.remove("hidden");
  }
}

function clearSelectedFile(e) {
  if (e) e.stopPropagation();
  selectedFileObj = null;
  const input = $("docFileInput");
  if (input) input.value = "";
  const prompt = $("dropzonePrompt");
  const selected = $("dropzoneFileSelected");
  if (prompt) prompt.classList.remove("hidden");
  if (selected) selected.classList.add("hidden");
}

function formatFileSize(bytes) {
  if (!bytes) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
}

function handleDocUpload(e) {
  e.preventDefault();
  const projId = val("upProject");
  const docType = val("upType");
  const docDate = val("upDate");
  const docTitle = val("upTitle");
  const docVis = val("upVisibility");
  const docNotes = val("upNotes");

  const alertEl = $("uploadAlert");
  if (!projId || !docType || !docTitle) {
    if (alertEl) {
      alertEl.className = "modal-alert error";
      alertEl.textContent = "Por favor complete todos los campos obligatorios (*).";
    }
    return;
  }

  const targetProject = PROJECTS.find((p) => p.id === projId);
  if (!targetProject) {
    if (alertEl) {
      alertEl.className = "modal-alert error";
      alertEl.textContent = "El proyecto seleccionado no existe.";
    }
    return;
  }

  const fileName = selectedFileObj
    ? selectedFileObj.name
    : `${docTitle.toLowerCase().replace(/[^a-z0-9]/g, "_")}.pdf`;

  const fileSize = selectedFileObj
    ? formatFileSize(selectedFileObj.size)
    : "1.4 MB";

  const newDoc = {
    name: docTitle,
    type: docType,
    date: docDate,
    visibility: docVis,
    size: fileSize,
    notes: docNotes,
    filename: fileName,
  };

  targetProject.docs.unshift(newDoc);
  saveProjects();

  if (alertEl) {
    alertEl.className = "modal-alert success";
    alertEl.innerHTML = `✓ Documento <strong>«${docTitle}»</strong> registrado y vinculado exitosamente al proyecto <strong>${targetProject.id}</strong>.`;
  }
  showToast(`Documento registrado y vinculado exitosamente a ${targetProject.id}.`);

  // Si estamos en la ficha de ese proyecto y en la pestaña de documentos, refrescar
  if (current && current.id === targetProject.id && currentTab === "documents") {
    detailTab("documents");
  }

  // Limpiar campos para nueva carga tras breve confirmación
  setTimeout(() => {
    $("uploadDocForm").reset();
    clearSelectedFile();
  }, 1200);
}

function downloadSimulatedDoc(filename, title) {
  // Simulación de descarga institucional
  const content = `REPUBLICA DEL PERU\nMINISTERIO DEL AMBIENTE - MINAM\nOFICINA GENERAL DE COOPERACION Y ASUNTOS INTERNACIONALES (OGCAI)\n\nDOCUMENTO OFICIAL: ${title}\nARCHIVO: ${filename}\nFECHA DE DESCARGA: ${new Date().toLocaleDateString('es-PE')}\n\nEste es un ejemplar descargado de la Base de Datos de Proyectos de Cooperacion Internacional del MINAM.`;
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename.endsWith(".pdf") ? filename.replace(".pdf", ".txt") : filename + ".txt";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function showDocumentInfo() {
  openInternal();
}

function openInternal() {
  const m = $("institutionalModal");
  if (!m) return;
  m.querySelector("h2").textContent = "Acceso institucional y permisos";
  m.querySelector("p").textContent =
    "El módulo de carga y actualización de documentos está habilitado para el personal autorizado de la OGCAI y la Secretaría General. Los documentos subidos pasan a formar parte del acervo institucional.";
  if (m.showModal) m.showModal();
  else m.setAttribute("open", "");
}

function closeInternal() {
  const m = $("institutionalModal");
  if (!m) return;
  if (m.close) m.close();
  else m.removeAttribute("open");
}
let activeView = "search",
  activeCategory = null,
  returnView = "search",
  returnCategory = null,
  returnScrollY = 0;
function scrollToContent(id) {
  const el = $(id);
  if (!el) return;
  const y = Math.max(0, window.scrollY + el.getBoundingClientRect().top - 18);
  window.scrollTo({ top: y, behavior: "instant" });
}
function renderListings() {
  const sort = $("listingSort").value;
  const rows = [...filtered].sort((a, b) =>
    sort === "name"
      ? a.name.localeCompare(b.name, "es")
      : sort === "oldest"
        ? a.year - b.year
        : b.year - a.year,
  );
  $("listingCount").textContent =
    rows.length + " proyecto" + (rows.length === 1 ? "" : "s");
  $("listingResults").innerHTML = rows.length
    ? rows
        .map(
          (p) =>
            `<tr><td><button class="link" onclick="openProject('${p.id}')">${p.name}</button></td><td>${p.id}</td><td>${p.year}</td><td>${p.type}</td><td>${p.scope}</td><td><span class="tag ${norm(p.status)}">${p.status}</span></td></tr>`,
        )
        .join("")
    : '<tr><td colspan="6" class="empty">No hay proyectos para esta categoría.</td></tr>';
}

/* ==========================================================================
   Export & Reporting Features (Paso 3)
   ========================================================================== */

function exportResultsToCSV() {
  const dataset = filtered && filtered.length ? filtered : PROJECTS;
  const headers = [
    "Código",
    "Nombre del Proyecto",
    "Acrónimo",
    "Año de Inicio",
    "Tipo de Proyecto",
    "Alcance",
    "Estado",
    "Departamento / Región",
    "País",
    "Presupuesto / Monto",
    "Entidad Líder",
    "Agencia Cooperante",
    "Área Focal GEF",
    "Fecha de Inicio",
    "Fecha de Término"
  ];

  const escapeCSV = (v) => {
    if (v === null || v === undefined) return '""';
    const s = String(v).replace(/"/g, '""');
    return `"${s}"`;
  };

  const rows = dataset.map((p) => [
    escapeCSV(p.id),
    escapeCSV(p.name),
    escapeCSV(p.acronym || ""),
    escapeCSV(p.year),
    escapeCSV(p.type),
    escapeCSV(p.scope),
    escapeCSV(p.status),
    escapeCSV(p.region || "Multiregional"),
    escapeCSV(p.country || "Perú"),
    escapeCSV(p.amount || ""),
    escapeCSV(p.entity || "MINAM"),
    escapeCSV(p.agency || ""),
    escapeCSV(p.focal || ""),
    escapeCSV(p.start || ""),
    escapeCSV(p.end || "")
  ].join(";"));

  const csvContent = "\uFEFF" + headers.join(";") + "\r\n" + rows.join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const now = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `MINAM_Proyectos_Cooperacion_${now}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function generateProjectPDF() {
  if (!current) return;
  const p = current;
  const today = new Date().toLocaleDateString("es-PE", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const docsHtml = (p.docs || [])
    .map((d) => {
      const isObj = typeof d === "object" && d !== null;
      const title = isObj ? d.name : d;
      const type = isObj ? d.type : "Documento oficial";
      const date = isObj ? d.date : p.year;
      const vis = isObj ? d.visibility : "Público";
      return `<tr><td>${title}</td><td>${type}</td><td>${date}</td><td>${vis}</td></tr>`;
    })
    .join("");

  const printWindow = window.open("", "_blank", "width=850,height=900");
  if (!printWindow) {
    alert("Por favor permita las ventanas emergentes para generar la Ficha en PDF.");
    return;
  }

  const printHtml = `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="utf-8">
      <title>Ficha Técnica - ${p.id}</title>
      <style>
        @page { size: A4 portrait; margin: 18mm 16mm 18mm 16mm; }
        body {
          font-family: Arial, Helvetica, sans-serif;
          color: #222;
          line-height: 1.45;
          margin: 0;
          padding: 20px;
          font-size: 11pt;
        }
        .header-table {
          width: 100%;
          border-bottom: 2px solid #005a36;
          padding-bottom: 12px;
          margin-bottom: 18px;
        }
        .brand-title {
          font-size: 15pt;
          font-weight: bold;
          color: #005a36;
          margin: 0;
        }
        .brand-sub {
          font-size: 9.5pt;
          color: #444;
          margin-top: 3px;
        }
        .doc-badge {
          display: inline-block;
          background: #eaf3ed;
          color: #125c3d;
          font-weight: bold;
          font-size: 9pt;
          padding: 4px 10px;
          border-radius: 3px;
          border: 1px solid #c0dcce;
          margin-bottom: 12px;
        }
        h1 {
          font-size: 16pt;
          color: #1a4436;
          margin: 0 0 14px;
        }
        .section-title {
          font-size: 11pt;
          font-weight: bold;
          color: #005a36;
          border-bottom: 1px solid #ccc;
          padding-bottom: 4px;
          margin: 18px 0 10px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .data-table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 14px;
        }
        .data-table td, .data-table th {
          border: 1px solid #ddd;
          padding: 7px 10px;
          font-size: 9.5pt;
          vertical-align: top;
        }
        .data-table th {
          background: #f4f7f5;
          text-align: left;
          width: 32%;
          color: #333;
        }
        .status-tag {
          font-weight: bold;
          color: #125c3d;
        }
        .footer-note {
          margin-top: 30px;
          border-top: 1px solid #ddd;
          padding-top: 8px;
          font-size: 8pt;
          color: #777;
          display: flex;
          justify-content: space-between;
        }
        @media print {
          body { padding: 0; }
          .no-print { display: none; }
        }
      </style>
    </head>
    <body>
      <div class="no-print" style="background:#eaf5ea;border:1px solid #a6dba6;padding:10px 14px;margin-bottom:15px;border-radius:4px;display:flex;justify-content:space-between;align-items:center;">
        <span><strong>Ficha Técnica Oficial lista para imprimir o guardar como PDF.</strong></span>
        <button onclick="window.print()" style="background:#005a36;color:#fff;border:none;padding:6px 14px;border-radius:4px;font-weight:bold;cursor:pointer;">Imprimir / Guardar PDF</button>
      </div>

      <table class="header-table">
        <tr>
          <td>
            <div class="brand-title">Ministerio del Ambiente - MINAM</div>
            <div class="brand-sub">Oficina General de Cooperación y Asuntos Internacionales (OGCAI)</div>
          </td>
          <td style="text-align:right;">
            <div style="font-size:8.5pt;color:#666;">Sistema Oficial de Proyectos</div>
            <div style="font-weight:bold;font-size:10pt;">${today}</div>
          </td>
        </tr>
      </table>

      <div class="doc-badge">FICHA TÉCNICA OFICIAL DE PROYECTO</div>
      <h1>${p.name}</h1>

      <div class="section-title">1. Información General del Proyecto</div>
      <table class="data-table">
        <tr><th>Código de Proyecto</th><td><strong>${p.id}</strong></td></tr>
        <tr><th>Acrónimo</th><td>${p.acronym || "No asignado"}</td></tr>
        <tr><th>Estado de Ejecución</th><td><span class="status-tag">${p.status}</span></td></tr>
        <tr><th>Área Focal</th><td>${p.focal || "General"}</td></tr>
        <tr><th>Tipo de Proyecto</th><td>${p.type}</td></tr>
        <tr><th>Alcance Territorial</th><td>${p.scope}</td></tr>
        <tr><th>Departamento / Región</th><td>${p.region || "Multiregional"}</td></tr>
        <tr><th>Entidad Líder</th><td>${p.entity}</td></tr>
        <tr><th>Agencia Cooperante</th><td>${p.agency}</td></tr>
        <tr><th>Periodo Previsto</th><td>${p.start || "2025"} hasta ${p.end || "2029"}</td></tr>
      </table>

      <div class="section-title">2. Datos Financieros y Recursos</div>
      <table class="data-table">
        <tr><th>Presupuesto de Ejecución</th><td><strong>${p.amount}</strong></td></tr>
        <tr><th>Cofinanciamiento País</th><td>Registrado en convenio marco</td></tr>
        <tr><th>Condición Financiera</th><td>Cooperación Internacional no reembolsable</td></tr>
      </table>

      <div class="section-title">3. Repositorio de Documentación Asociada</div>
      <table class="data-table">
        <thead>
          <tr style="background:#f4f7f5;">
            <th style="width:45%;">Nombre del Documento</th>
            <th>Tipo</th>
            <th>Año/Fecha</th>
            <th>Visibilidad</th>
          </tr>
        </thead>
        <tbody>
          ${docsHtml || '<tr><td colspan="4">Sin documentos registrados.</td></tr>'}
        </tbody>
      </table>

      <div class="footer-note">
        <span>Fuente: Base de Datos de Proyectos - MINAM / OGCAI</span>
        <span>Página 1 de 1</span>
      </div>

      <script>
        window.addEventListener('load', () => {
          setTimeout(() => { window.print(); }, 400);
        });
      </script>
    </body>
    </html>
  `;

  printWindow.document.open();
  printWindow.document.write(printHtml);
  printWindow.document.close();
}

function openExecutiveReport() {
  const totalProjects = PROJECTS.length;
  let totalAmountUSD = 0;

  PROJECTS.forEach((p) => {
    const raw = String(p.amount || "").replace(/[^0-9]/g, "");
    if (raw) {
      totalAmountUSD += parseInt(raw, 10);
    }
  });

  const formattedTotalAmount = "US$ " + (totalAmountUSD / 1000000).toFixed(1) + " M";
  const execProjects = PROJECTS.filter((p) => p.status === "Ejecución").length;
  const execRate = Math.round((execProjects / totalProjects) * 100) + "%";
  const uniqueRegions = new Set(PROJECTS.map((p) => p.region).filter(Boolean));

  $("kpiTotalProjects").textContent = totalProjects;
  $("kpiTotalAmount").textContent = formattedTotalAmount;
  $("kpiExecutionRate").textContent = execRate;
  $("kpiExecutionCount").textContent = `${execProjects} en ejecución activa`;
  $("kpiRegionsCount").textContent = uniqueRegions.size;

  const statusMap = {
    "Ejecución": PROJECTS.filter((p) => p.status === "Ejecución").length,
    "Diseño": PROJECTS.filter((p) => p.status === "Diseño").length,
    "Cierre": PROJECTS.filter((p) => p.status === "Cierre").length,
  };

  $("reportStatusList").innerHTML = Object.entries(statusMap)
    .map(([st, count]) => {
      const pct = Math.round((count / totalProjects) * 100);
      const color = st === "Ejecución" ? "#168056" : st === "Diseño" ? "#d97706" : "#2563eb";
      return `
        <div class="report-bar-item">
          <div class="report-bar-header">
            <span><strong>${st}</strong></span>
            <span>${count} (${pct}%)</span>
          </div>
          <div class="report-bar-track">
            <div class="report-bar-fill" style="width:${pct}%;background:${color};"></div>
          </div>
        </div>
      `;
    })
    .join("");

  const focalMap = {};
  PROJECTS.forEach((p) => {
    const f = p.focal || "Otras";
    focalMap[f] = (focalMap[f] || 0) + 1;
  });

  $("reportFocalList").innerHTML = Object.entries(focalMap)
    .map(([focal, count]) => {
      const pct = Math.round((count / totalProjects) * 100);
      return `
        <div class="report-bar-item">
          <div class="report-bar-header">
            <span><strong>${focal}</strong></span>
            <span>${count} (${pct}%)</span>
          </div>
          <div class="report-bar-track">
            <div class="report-bar-fill" style="width:${pct}%;"></div>
          </div>
        </div>
      `;
    })
    .join("");

  const agencyMap = {};
  PROJECTS.forEach((p) => {
    const ag = p.agency || "Otras";
    agencyMap[ag] = (agencyMap[ag] || 0) + 1;
  });

  $("reportAgencyList").innerHTML = Object.entries(agencyMap)
    .map(([ag, count]) => `<span class="agency-badge">${ag} (${count})</span>`)
    .join("");

  const m = $("executiveReportModal");
  if (!m) return;
  if (m.showModal) m.showModal();
  else m.setAttribute("open", "");
}

function closeExecutiveReport() {
  const m = $("executiveReportModal");
  if (!m) return;
  if (m.close) m.close();
  else m.removeAttribute("open");
}

function printExecutiveReport() {
  closeExecutiveReport();
  window.print();
}

function setupDropzone() {
  const dropzone = $("fileDropzone");
  if (!dropzone) return;

  ["dragenter", "dragover"].forEach((eventName) => {
    dropzone.addEventListener(eventName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropzone.classList.add("dragover");
    });
  });

  ["dragleave", "drop"].forEach((eventName) => {
    dropzone.addEventListener(eventName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropzone.classList.remove("dragover");
    });
  });

  dropzone.addEventListener("drop", (e) => {
    const dt = e.dataTransfer;
    if (dt && dt.files && dt.files.length) {
      const input = $("docFileInput");
      input.files = dt.files;
      handleFileSelected(input);
    }
  });
}

/* ==========================================================================
   Notification Toast & System Helpers
   ========================================================================== */
function showToast(msg, isSuccess = true) {
  const toast = $("notificationToast");
  const msgEl = $("toastMessage");
  const iconEl = $("toastIcon");
  if (!toast || !msgEl) return;
  msgEl.textContent = msg;
  iconEl.textContent = isSuccess ? "✔" : "ℹ";
  toast.style.borderLeftColor = isSuccess ? "#34d399" : "#f59e0b";
  toast.classList.remove("hidden");
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => {
    toast.classList.add("hidden");
  }, 4000);
}

/* ==========================================================================
   Institutional Auth & Session Management (Punto 3)
   ========================================================================== */
function updateDetailAdminActions() {
  const container = $("detailAdminActions");
  if (!container) return;
  if (currentUser && current) {
    container.innerHTML = `
      <button type="button" class="btn-edit-project" onclick="openEditProjectModal('${current.id}')" title="Editar datos y visibilidad de este proyecto">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
        <span>Editar proyecto</span>
      </button>
    `;
  } else {
    container.innerHTML = "";
  }
}

function updateAuthUI() {
  const headerStatus = $("authHeaderStatus");
  const sidebarBlock = $("authSidebarBlock");
  const subheadAdmin = $("subheadAdminActions");
  const listingAdmin = $("listingAdminActions");

  if (headerStatus) {
    headerStatus.innerHTML = "";
  }

  if (currentUser) {
    if (sidebarBlock) {
      sidebarBlock.innerHTML = `
        <div class="user-session-card">
          <div class="session-user-info">
            <div class="user-icon">👤</div>
            <div class="session-user-text">
              <strong>${currentUser.name}</strong>
              <span>${currentUser.email}</span>
            </div>
          </div>
          <div class="session-actions">
            <button type="button" class="btn-action-primary" onclick="openNewProjectModal()">
              + Registrar nuevo proyecto
            </button>
            <button type="button" class="quicklink sub" onclick="openUploadModal()">
              Subir documentos
            </button>
            <button type="button" class="quicklink sub" style="color:#b91c1c;" onclick="logoutUser()">
              Cerrar sesión institucional
            </button>
          </div>
        </div>
      `;
    }

    const adminBtnHtml = `
      <button type="button" class="btn-table-action" onclick="openNewProjectModal()" title="Registrar un nuevo proyecto en la base de datos">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        <span>Registrar proyecto</span>
      </button>
    `;
    if (subheadAdmin) subheadAdmin.innerHTML = adminBtnHtml;
    if (listingAdmin) listingAdmin.innerHTML = adminBtnHtml;
  } else {
    if (sidebarBlock) {
      sidebarBlock.innerHTML = `
        <button type="button" class="btn-sidebar-login" onclick="openLoginModal()">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          <span>Iniciar sesión institucional</span>
        </button>
      `;
    }
    if (subheadAdmin) subheadAdmin.innerHTML = "";
    if (listingAdmin) listingAdmin.innerHTML = "";
  }

  updateDetailAdminActions();
  if ($("detailView") && $("detailView").style.display === "block" && current) {
    detailTab(currentTab || "general");
  }
}

function openEditProjectModal(projectId) {
  if (!currentUser) {
    showToast("Acceso restringido: Inicie sesión para editar proyectos.", false);
    openLoginModal();
    return;
  }
  const id = projectId || (current ? current.id : null);
  const p = PROJECTS.find((item) => item.id === id);
  if (!p) {
    showToast("Error: Proyecto no encontrado.", false);
    return;
  }

  $("editProjId").value = p.id;
  const disp = $("editProjCodeDisplay");
  if (disp) disp.textContent = p.id;

  $("editProjName").value = p.name || "";
  $("editProjAcronym").value = p.acronym || "";
  $("editProjVisibility").value = p.approved === false ? "restricted" : "public";
  $("editProjStatus").value = p.status || "Ejecución";
  $("editProjType").value = p.type || "Proyecto individual";
  $("editProjRegion").value = p.region || "Multiregional";
  $("editProjScope").value = p.scope || "Nacional";
  $("editProjFocal").value = p.focal || "Biodiversidad";
  $("editProjAmount").value = p.amount || "";
  $("editProjAgency").value = p.agency || "PNUD";
  $("editProjEntity").value = p.entity || "MINAM";
  $("editProjStart").value = p.start || "";
  $("editProjEnd").value = p.end || "";

  const m = $("editProjectModal");
  if (!m) return;
  if (m.showModal) m.showModal();
  else m.setAttribute("open", "");
}

function closeEditProjectModal() {
  const m = $("editProjectModal");
  if (!m) return;
  if (m.close) m.close();
  else m.removeAttribute("open");
}

function handleEditProjectSubmit(e) {
  e.preventDefault();
  const id = val("editProjId");
  const p = PROJECTS.find((item) => item.id === id);
  if (!p) return;

  p.name = val("editProjName");
  p.acronym = val("editProjAcronym");
  p.approved = val("editProjVisibility") === "public";
  p.status = val("editProjStatus");
  p.type = val("editProjType");
  p.region = val("editProjRegion");
  p.scope = val("editProjScope");
  p.focal = val("editProjFocal");
  p.amount = val("editProjAmount");
  p.agency = val("editProjAgency");
  p.entity = val("editProjEntity");
  p.start = val("editProjStart");
  p.end = val("editProjEnd");

  saveProjects();
  closeEditProjectModal();

  if (current && current.id === p.id) {
    $("detailTitle").textContent = p.name;
    $("detailMeta").innerHTML =
      `<span>${p.id}</span><span>${p.status}</span><span>${p.scope}</span><span>${p.year}</span>` +
      (!p.approved ? ` <span style="background:#fee2e2;color:#991b1b;border:1px solid #fecaca;padding:2px 8px;border-radius:4px;font-weight:600;font-size:12px;">Restringido (Solo interno)</span>` : "");
    detailTab(currentTab || "general");
  }

  render();
  if (activeView === "listing") renderListings();
  if (gisMap) renderGisMap();
  showToast(`Proyecto ${p.id} actualizado con éxito. Visibilidad: ${p.approved ? "Público" : "Restringido (interno)"}.`);
}

function toggleDocVisibility(projectId, docIndex) {
  if (!currentUser) {
    showToast("Acceso restringido: Inicie sesión para modificar visibilidad de archivos.", false);
    return;
  }
  const p = PROJECTS.find((item) => item.id === projectId);
  if (!p || !p.docs || !p.docs[docIndex]) return;

  let d = p.docs[docIndex];
  if (typeof d === "string") {
    d = {
      name: d,
      type: "Documento oficial",
      date: p.year,
      visibility: "Público",
      size: "1.5 MB",
      filename: `${norm(d).replace(/\s+/g, "_")}.pdf`
    };
    p.docs[docIndex] = d;
  }

  const currentVis = (d.visibility || "Público").toLowerCase();
  if (currentVis.includes("público") || currentVis.includes("publico")) {
    d.visibility = "Institucional / Restringido";
  } else {
    d.visibility = "Público";
  }

  saveProjects();
  detailTab("documents");
  showToast(`Visibilidad cambiada a "${d.visibility}" para el documento.`);
}

function deleteDoc(projectId, docIndex) {
  if (!currentUser) {
    showToast("Acceso restringido.", false);
    return;
  }
  const p = PROJECTS.find((item) => item.id === projectId);
  if (!p || !p.docs || !p.docs[docIndex]) return;

  const docName = typeof p.docs[docIndex] === "object" ? p.docs[docIndex].name : p.docs[docIndex];
  if (!confirm(`¿Está seguro de eliminar el documento "${docName}" del proyecto ${p.id}?`)) {
    return;
  }

  p.docs.splice(docIndex, 1);
  saveProjects();
  detailTab("documents");
  showToast("Documento eliminado del repositorio del proyecto.");
}

function resetGisMapLocation() {
  if (gisMap) {
    gisMap.setView([-9.19, -75.0152], 5);
  }
}

function handleProtectedAction(actionFn) {
  if (!currentUser) {
    showToast("Acceso restringido: Inicie sesión para realizar esta gestión.", false);
    openLoginModal();
    return;
  }
  if (typeof actionFn === "function") actionFn();
}

function handleNewProjectClick() {
  if (!currentUser) {
    showToast("Acceso restringido: Inicie sesión para registrar proyectos.", false);
    openLoginModal();
  } else {
    openNewProjectModal();
  }
}

function openLoginModal() {
  const m = $("loginModal");
  if (!m) return;
  if (m.showModal) m.showModal();
  else m.setAttribute("open", "");
}

function closeLoginModal() {
  const m = $("loginModal");
  if (!m) return;
  if (m.close) m.close();
  else m.removeAttribute("open");
}

function quickDemoLogin() {
  saveUser({
    name: "Lic. Carlos Mendoza",
    email: "cooperacion@minam.gob.pe",
    role: "Especialista OGCAI - MINAM",
  });
  closeLoginModal();
  showToast("Sesión iniciada como Especialista OGCAI (Modo Administrador).");
}

function handleLoginSubmit(e) {
  e.preventDefault();
  const email = val("loginEmail");
  saveUser({
    name: email.includes("@") ? email.split("@")[0].toUpperCase() : "Especialista OGCAI",
    email: email || "cooperacion@minam.gob.pe",
    role: "Especialista de Cooperación Internacional",
  });
  closeLoginModal();
  showToast("Sesión iniciada con éxito en el sistema institucional.");
}

function logoutUser() {
  saveUser(null);
  showToast("Sesión institucional finalizada. Modo consulta pública.");
}

/* ==========================================================================
   New Project Registration (Punto 2)
   ========================================================================== */
function openNewProjectModal() {
  if (!currentUser) {
    openLoginModal();
    return;
  }
  const alertEl = $("newProjectAlert");
  if (alertEl) alertEl.classList.add("hidden");
  const m = $("newProjectModal");
  if (!m) return;
  if (m.showModal) m.showModal();
  else m.setAttribute("open", "");
}

function closeNewProjectModal() {
  const m = $("newProjectModal");
  if (!m) return;
  if (m.close) m.close();
  else m.removeAttribute("open");
}

function openNewProjectFromUpload() {
  closeUploadModal();
  openNewProjectModal();
}

function handleNewProjectSubmit(e) {
  e.preventDefault();
  const id = val("npId").toUpperCase();
  const name = val("npName");
  const acronym = val("npAcronym");
  const status = val("npStatus");
  const type = val("npType");
  const region = val("npRegion");
  const scope = val("npScope");
  const focal = val("npFocal");
  const amount = val("npAmount");
  const agency = val("npAgency");
  const entity = val("npEntity") || "MINAM - DGCII";
  const start = val("npStart") || "2026-03-01";
  const end = val("npEnd") || "2030-03-01";
  const year = parseInt(start.slice(0, 4), 10) || 2026;

  if (PROJECTS.some((p) => p.id === id)) {
    const alertEl = $("newProjectAlert");
    if (alertEl) {
      alertEl.textContent = `Ya existe un proyecto registrado con el código «${id}». Ingrese un código diferente.`;
      alertEl.className = "modal-alert error";
      alertEl.classList.remove("hidden");
    }
    return;
  }

  const coords = DEPARTMENT_COORDS[region] || [-9.19, -75.0152];

  const newProj = {
    id,
    name,
    acronym,
    year,
    type,
    scope,
    status,
    approved: true,
    region,
    country: "Perú",
    entity,
    agency,
    focal,
    start,
    end,
    amount,
    docs: [
      {
        name: `Ficha Técnica Oficial Inicial - ${id}`,
        type: "Ficha técnica",
        date: new Date().toISOString().slice(0, 10),
        visibility: "Público",
        size: "1.2 MB",
        filename: `Ficha_${id}.pdf`,
      },
    ],
    coords,
  };

  PROJECTS.unshift(newProj);
  saveProjects();
  filtered = [...PROJECTS];

  render();
  if (activeView === "listing") renderListings();
  if (gisMap) renderGisMap();
  populateProjectOptions();

  closeNewProjectModal();
  showToast(`Proyecto «${id}» registrado exitosamente y georreferenciado en ${region}.`);

  const form = $("newProjectForm");
  if (form) form.reset();
}

/* ==========================================================================
   Full-Screen GIS Map View (Estilo LISA) (Punto 1)
   ========================================================================== */
function openFullscreenMap() {
  const gisSection = $("fullscreenGisView");
  const mainGrid = $("mainPageGrid");
  const crumb = $("crumb");

  if (!gisSection || !mainGrid) return;

  mainGrid.classList.add("hidden");
  if (crumb) crumb.classList.add("hidden");
  gisSection.classList.remove("hidden");

  initGisMap();
  setTimeout(() => {
    if (gisMap) {
      gisMap.invalidateSize();
      gisMap.setView([-9.19, -75.0152], 5);
    }
  }, 200);

  renderGisMap();
}

function closeFullscreenMap() {
  const gisSection = $("fullscreenGisView");
  const mainGrid = $("mainPageGrid");
  const crumb = $("crumb");

  if (!gisSection || !mainGrid) return;

  gisSection.classList.add("hidden");
  mainGrid.classList.remove("hidden");
  if (crumb) crumb.classList.remove("hidden");
}

function initGisMap() {
  if (gisMap || typeof L === "undefined") return;
  const container = document.getElementById("gisFullMap");
  if (!container) return;

  gisMap = L.map("gisFullMap", {
    center: [-9.19, -75.0152],
    zoom: 5,
    minZoom: 4,
    maxZoom: 14,
    zoomControl: true,
  });

  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors',
    maxZoom: 18,
  }).addTo(gisMap);

  gisMarkersLayer = L.layerGroup().addTo(gisMap);
}

function renderGisMap() {
  if (!gisMap || !gisMarkersLayer || typeof L === "undefined") return;
  gisMarkersLayer.clearLayers();

  const kw = val("gisSearchInput").toLowerCase();
  const region = val("gisRegionSelect");
  const focal = val("gisFocalSelect");
  const agency = val("gisAgencySelect");

  const matching = PROJECTS.filter((p) => {
    if (
      kw &&
      !p.name.toLowerCase().includes(kw) &&
      !p.id.toLowerCase().includes(kw) &&
      !(p.acronym || "").toLowerCase().includes(kw)
    ) {
      return false;
    }
    if (region && p.region !== region) return false;
    if (focal && p.focal !== focal) return false;
    if (agency && p.agency !== agency) return false;
    if (gisCurrentStatus && p.status !== gisCurrentStatus) return false;
    return true;
  });

  $("gisProjectsCount").textContent = matching.length;

  matching.forEach((p) => {
    if (!p.coords || p.coords.length !== 2) return;
    const stNorm = norm(p.status);
    const customIcon = L.divIcon({
      className: "custom-map-pin",
      html: `
        <div class="pin-marker ${stNorm}">
          <span class="pin-pulse"></span>
          <span class="pin-dot"></span>
        </div>
      `,
      iconSize: [24, 24],
      iconAnchor: [12, 12],
      popupAnchor: [0, -14],
    });

    const marker = L.marker(p.coords, { icon: customIcon }).addTo(gisMarkersLayer);

    marker.bindTooltip(`<strong>${p.id}</strong>: ${p.name}`, {
      direction: "top",
      offset: [0, -10],
    });

    marker.on("click", () => {
      selectGisProject(p);
    });
  });
}

function filterGisMap() {
  renderGisMap();
}

function setGisStatus(st) {
  gisCurrentStatus = st;
  const pills = document.querySelectorAll("#gisStatusPills .gis-pill");
  pills.forEach((btn) => {
    btn.classList.toggle("active", (btn.getAttribute("data-status") || "") === st);
  });
  renderGisMap();
}

function clearGisFilters() {
  if ($("gisSearchInput")) $("gisSearchInput").value = "";
  if ($("gisRegionSelect")) $("gisRegionSelect").value = "";
  if ($("gisFocalSelect")) $("gisFocalSelect").value = "";
  if ($("gisAgencySelect")) $("gisAgencySelect").value = "";
  gisCurrentStatus = "";
  setGisStatus("");
  closeGisProjectPreview();
  if (gisMap) gisMap.setView([-9.19, -75.0152], 5);
}

function toggleGisDrawer() {
  const card = $("gisFilterCard");
  const btn = $("gisCollapseBtn");
  if (!card) return;
  const isCollapsed = card.classList.toggle("collapsed");
  if (btn) btn.textContent = isCollapsed ? "❯" : "❮";
}

function selectGisProject(p) {
  const preview = $("gisProjectPreview");
  if (!preview) return;

  $("previewStatusBadge").textContent = `En ${p.status.toLowerCase()}`;
  $("previewStatusBadge").className = `preview-badge ${norm(p.status)}`;
  $("previewTitle").textContent = p.name;
  $("previewCode").textContent = `CÓDIGO: ${p.id} ${p.acronym ? "· " + p.acronym : ""}`;
  $("previewRegion").textContent = p.region || "Multiregional";
  $("previewAmount").textContent = p.amount || "No especificado";
  $("previewAgency").textContent = p.agency || "MINAM";
  $("previewFocal").textContent = p.focal || "General";

  const btnDetail = $("btnPreviewOpenDetail");
  if (btnDetail) {
    btnDetail.onclick = () => {
      closeFullscreenMap();
      openProject(p.id);
    };
  }

  preview.classList.remove("hidden");

  if (gisMap && p.coords) {
    gisMap.flyTo(p.coords, 8, { duration: 1 });
  }
}

function closeGisProjectPreview() {
  const preview = $("gisProjectPreview");
  if (preview) preview.classList.add("hidden");
}

// Expose global handler functions explicitly on window
window.openExecutiveReport = openExecutiveReport;
window.closeExecutiveReport = closeExecutiveReport;
window.printExecutiveReport = printExecutiveReport;
window.exportResultsToCSV = exportResultsToCSV;
window.generateProjectPDF = generateProjectPDF;
window.openUploadModal = openUploadModal;
window.closeUploadModal = closeUploadModal;
window.handleDocUpload = handleDocUpload;
window.handleFileSelected = handleFileSelected;
window.clearSelectedFile = clearSelectedFile;
window.triggerFileInput = triggerFileInput;
window.setResultView = setResultView;
window.showMapView = showMapView;
window.resetMapView = resetMapView;
window.centerPeruMap = resetMapView;

// New Exposures (Punto 1, 2, 3)
window.openFullscreenMap = openFullscreenMap;
window.closeFullscreenMap = closeFullscreenMap;
window.filterGisMap = filterGisMap;
window.setGisStatus = setGisStatus;
window.clearGisFilters = clearGisFilters;
window.toggleGisDrawer = toggleGisDrawer;
window.selectGisProject = selectGisProject;
window.closeGisProjectPreview = closeGisProjectPreview;
window.openNewProjectModal = openNewProjectModal;
window.closeNewProjectModal = closeNewProjectModal;
window.openNewProjectFromUpload = openNewProjectFromUpload;
window.handleNewProjectSubmit = handleNewProjectSubmit;
window.openLoginModal = openLoginModal;
window.closeLoginModal = closeLoginModal;
window.quickDemoLogin = quickDemoLogin;
window.handleLoginSubmit = handleLoginSubmit;
window.logoutUser = logoutUser;
window.handleProtectedAction = handleProtectedAction;
window.handleNewProjectClick = handleNewProjectClick;
window.showToast = showToast;
window.openEditProjectModal = openEditProjectModal;
window.closeEditProjectModal = closeEditProjectModal;
window.handleEditProjectSubmit = handleEditProjectSubmit;
window.toggleDocVisibility = toggleDocVisibility;
window.deleteDoc = deleteDoc;
window.resetGisMapLocation = resetGisMapLocation;
window.updateDetailAdminActions = updateDetailAdminActions;

setupDropzone();
updateAuthUI();
populateProjectOptions();
render();

