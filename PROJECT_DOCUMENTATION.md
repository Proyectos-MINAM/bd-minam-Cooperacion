# Plataforma de Proyectos de Cooperación Internacional — MINAM (OGCAI)

> Referencia histórica. El estado operativo actualizado a diciembre de 2026 se documenta en [HANDOFF_ANTIGRAVITY.md](./HANDOFF_ANTIGRAVITY.md), incluyendo Supabase real, tres fichas y reportería; prevalece sobre las referencias antiguas a localStorage y SSO simulado.
## Documentación Técnica y Funcional del Sistema

> **Entidad:** Ministerio del Ambiente del Perú (MINAM)  
> **Oficina:** Oficina General de Cooperación y Asuntos Internacionales (OGCAI)  
> **Repositorio Oficial:** `https://github.com/Proyectos-MINAM/bd-minam-Cooperacion.git`  
> **Entorno de Producción:** `https://minam-proyectos-cooperacion.vercel.app`  

---

## 1. Propósito y Alcance del Proyecto

La **Base de Datos de Cooperación Internacional en el sector Ambiente** es la solución tecnológica oficial del MINAM para la catalogación, visualización pública, monitoreo técnico-financiero y trazabilidad operativa de la cartera de iniciativas financiadas con recursos de cooperación internacional técnica y financiera no reembolsable.

El sistema contempla dos niveles de servicio:
1. **Nivel 1 (Público / Institucional General):** Consulta abierta y transparente de proyectos ambientales con filtros avanzados, visualizador geoespacial (GIS) interactivo, ficha técnica estandarizada (formato APEC / ANEXO 2) y repositorio de documentos de respaldo oficiales.
2. **Nivel 2 (Interno / Gestión OGCAI):** Registro y seguimiento integral de la ejecución operativa de proyectos GEF (Fondo para el Medio Ambiente Mundial), cubriendo gobernanza, personal UGP, contrataciones, control integrado de cambios, reportes PIR, evaluaciones MTR/TE, cierre y trazabilidad inmutable.

---

## 2. Pila Tecnológica y Arquitectura

- **Framework Web:** React 19 (Functional Components + Hooks)
- **Lenguaje:** TypeScript 5.7+ (Tipado estricto `tsc -b`)
- **Bundler & Build Tool:** Vite 8 (Modern ES Modules, HMR ultra-rápido)
- **Mapas & GIS:** Leaflet 1.9 + React-Leaflet
- **Librería de Iconografía:** Lucide React
- **Estilos:** CSS3 Nativo con Sistema de Variables de Diseño (`src/core/styles/main.css`) bajo directrices estrictas de gobierno digital (`STYLE_GUIDELINES.md`).
- **Persistencia:** Capa de almacenamiento desacoplada en `localStorage` con semilleros de datos estructurados para desarrollo y despliegues estáticos.
- **Despliegue Continuo:** GitHub Actions / Vercel CLI.

### Estructura de Directorios (Clean Architecture Simplificada)

```text
src/
├── core/                           # Componentes transversales y diseño global
│   ├── components/                 # Header, Sidebar, Breadcrumb, Toast
│   └── styles/                     # main.css (tokens de diseño, tablas APEC, print)
├── modules/
│   ├── auth/                       # Autenticación y control de acceso (Público vs. OGCAI)
│   │   ├── application/            # AuthContext (login SSO simulado @minam.gob.pe)
│   │   ├── domain/                 # AuthUser, roles y permisos
│   │   └── presentation/           # LoginModal
│   ├── projects/                   # Catálogo y gestión del Nivel 1 (Cartera de Proyectos)
│   │   ├── application/            # ProjectsContext, exportCsv, mockProjects
│   │   ├── domain/                 # Project, GefPhases, ProjectComponent, FinancialDetails
│   │   └── presentation/           # ProjectTableView, GefBasicFilterForm, ProjectDetailView,
│   │                               # ProjectPrintSheet, ProposalBudgetView, ProjectEditModal, BulkImportModal
│   ├── execution/                  # Nivel 2: Registro y Seguimiento de Ejecución GEF
│   │   ├── application/            # mockExecutionData (seed, persistencia, audit log)
│   │   ├── domain/                 # ExecutionRecord (14 secciones operativas)
│   │   └── presentation/           # ExecutionTrackingSheet, ExecutionPrintSheet
│   ├── documents/                  # Repositorio documental y expedientes SGD
│   │   ├── domain/                 # Document, categorías ANEXO 2
│   │   └── presentation/           # DocumentListTable, DocumentPreviewModal, UploadDocumentModal
│   ├── gis/                        # Módulo de visualización geográfica
│   │   └── presentation/           # FullscreenGisView (mapa interactivo del Perú)
│   └── reports/                    # Generación de reportes institucionales
│       └── presentation/           # ExecutiveReportModal
├── App.tsx                         # Orquestador de vistas principales y proveedores de contexto
└── main.tsx                        # Punto de entrada de la aplicación
```

---

## 3. Directrices de Estilo Visual (Obligatorias)

Todo el desarrollo se rige bajo `STYLE_GUIDELINES.md` y `GEMINI.md`:

1. **Nombres de proyectos en tablas:** Enlace interactivo verde institucional (`var(--primary: #005a36)`), **NUNCA** incluir siglas o acrónimos entre paréntesis como sufijo (ej. `Conservación de Bosques`, nunca `Conservación de Bosques (BOSQUES)`).
2. **Columnas de metadatos (N° GEF, Tratado, Estado):** Renderizados como **texto plano normal** dentro de celdas `<td>`. **Prohibido el uso de chips, badges o pastillas de fondo** gris o coloreado en estas columnas de tabla para evitar saturación visual.
3. **Identificadores (ID de Proyecto):** Renderizados en tipografía monoespaciada `'JetBrains Mono', monospace`, `700`, `12px`, color `var(--primary)`.
4. **Nomenclatura institucional estandarizada:**
   - Título oficial: **"Fondo para el Medio Ambiente Mundial"**
   - Campo clave: **"ID"** (no "Código")
   - Nombre: **"Nombre"** (no "Nombre oficial")
   - Ciclo: **"Reposición GEF"** (no "N° GEF")

---

## 4. Módulos y Flujos Funcionales

### 4.1. Catálogo y Filtros de Cartera (Nivel 1)
- Formulario de búsqueda estructurado en 9 campos con orden estricto:
  `ID` $\rightarrow$ `Reposición GEF` $\rightarrow$ `Acrónimo` $\rightarrow$ `Nombre` $\rightarrow$ `Área focal` $\rightarrow$ `Tratado` $\rightarrow$ `Entidad Líder` $\rightarrow$ `Alcance` $\rightarrow$ `Estado`.
- Exportación directa a CSV y compatibilidad con plantillas de carga masiva Excel/CSV.

### 4.2. Ficha Técnica Institucional (Formato APEC)
- **Cabecera Persistente:** Muestra exclusivamente `ID` | `Reposición GEF` | `Acrónimo`.
- **Barra de herramientas:** `Imprimir Ficha` | `Presupuesto del Proyecto` | `Volver` (y `Editar Proyecto` solo con sesión institucional).
- **Estructura unificada de 15 campos en orden oficial:**
  1. Nombre
  2. Nombre en inglés
  3. Objetivo
  4. Indicadores (metas estratégicas de hectáreas, personas, comunidades y CO2eq)
  5. Componentes técnicos
  6. Resultado esperado
  7. Área focal
  8. Tratado relacionado (CMNUCC, CBD, BBNJ, Minamata, etc.)
  9. Alcance (Nacional con detalle departamental o Regional/Global con cuencas transfronterizas)
  10. Financiamiento (Donación GEF, Financiamiento Perú, PPG, FEE, componentes presupuestados; sin costos administrativos)
  11. Agencia implementadora GEF
  12. Gobernanzas (Agencia | Entidad Líder | Beneficiarios | Entidad Ejecutora)
  13. Órgano encargado por Dirección General (DGDB, DGCCD, etc.)
  14. Director nacional
  15. Staff técnico contratado

### 4.3. Nivel 2: Ficha Continua de Seguimiento y Ejecución GEF
Ubicada en la tercera carpeta (`SEGUIMIENTO DE EJECUCIÓN`), visible solo con Acceso Institucional activo. Cubre las 14 secciones oficiales:
- **I. Elementos para el seguimiento:** *Core indicators* FMAM por componente.
- **II. Documentos base:** CEO Endorsement, PRODOC, Convenios MINAM-Agencia-Ejecutora.
- **III. Gobernanza y organización:** Comité Directivo, control de asistencia del PFO (`Voz y voto` / `Solo voz` / `N/A`) y actas de sesiones.
- **IV. Instrumentos de planificación y gestión:** Matriz con POA, PAC, M&E, Cronograma, etc.
- **V. Control integrado de cambios:** Historial cronológico inmutable con formulario independiente por cada solicitud (`Solicitado`, `En evaluación`, `Aprobado`, `Rechazado`, `En implementación`, `Implementado`).
- **VI. Contratación de personal UGP:** 12 etapas por cada puesto clave (TDR DNP, validación PFO GEF, bases, evaluación, contrato y vigencia).
- **VII. Contratación de bienes y servicios:** Modalidad, TDR, supervisión, tabla de entregables con sello de firma digital (`nombre, fecha, h:m:s`), validación SUNAT y conformidad de pago.
- **VIII. Taller de inicio (Inception Workshop):** Memoria, lista de participantes y acuerdos.
- **IX. Monitoreo, reportes y evaluaciones:** PIR Anuales, Reportes Financieros Trimestrales, Reporte Físico-Financiero UO/OGCAI, Revisión de Medio Término (MTR) y Evaluación Final (TE).
- **X. Comunicaciones e identidad visual:** Validación OCII MINAM.
- **XI. Gestión de riesgos:** Matriz de salvaguardas y respuestas operativas.
- **XII. Gestión del conocimiento:** Sistematización, estrategia de salida y articulación con el SINIA.
- **XIII. Cierre del proyecto:** Liquidación financiera, transferencia patrimonial de bienes y fecha oficial FMAM.
- **Alertas o asuntos pendientes:** Matriz de criticidad, responsable, plazo y estado.
- **XIV. Registro y validación:** Elaborador, revisor, registro de V°B° institucional y bitácora de trazabilidad cronológica inmutable.

---

## 5. Instrucciones de Ejecución y Despliegue

```bash
# Instalación de dependencias
npm install

# Servidor de desarrollo local (HMR en http://localhost:5173)
npm run dev

# Verificación de tipos TypeScript y compilación para producción
npm run build

# Previsualización del build local (http://localhost:4173)
npm run preview

# Despliegue a Vercel Producción
npx vercel deploy --prod --yes
```
