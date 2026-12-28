# Handoff Antigravity — Plataforma de Cooperación Internacional MINAM / OGCAI

- **Corte:** 28 de diciembre de 2026 (Lima, Perú).
- **Rama de continuidad:** `main`.
- **Repositorio:** https://github.com/Proyectos-MINAM/bd-minam-Cooperacion
- **Producción:** https://minam-proyectos-cooperacion.vercel.app/
- **Último commit funcional antes de este documento:** `73ff60f04e2762cefea2194dfd8c60f5e3a229e8` (columna de etiquetas de ficha técnica más estrecha).

Este archivo es el punto de entrada para continuar con Antigravity. Resume el estado operativo y las decisiones confirmadas por el responsable del proyecto. Cuando exista una discrepancia con `HANDOFF_CODEX.md`, `PROJECT_DOCUMENTATION.md`, `GEMINI.md` o las notas antiguas de `docs/`, prevalecen este handoff, el código de `main` y el esquema real de Supabase. No reimplementar funcionalidades ya existentes por leer especificaciones históricas.

## 1. Objetivo y alcance

Base de Datos de Cooperación Internacional en el sector Ambiente, administrada por la Oficina General de Cooperación y Asuntos Internacionales (OGCAI) del Ministerio del Ambiente del Perú. Debe permitir consultar proyectos ambientales, gestionar su documentación y seguimiento, organizar contrataciones y generar reportes de cada proyecto. El cliente exige conservar el formato institucional de las fichas que entregó; no sustituirlas por dashboards de tarjetas ni rediseñar sin autorización.

El proyecto piloto real es **GEF-7 ID 10248 — ASL2**, con ficha técnica, documentos y seguimiento poblados a partir de fuentes oficiales entregadas por el equipo. La ficha de contrataciones se creó con estructura inicialmente vacía, pero identificación vinculada al proyecto. No inventar procesos, importes, metas, fechas, responsables ni evidencias.

## 2. Arranque y entorno

Stack actual: React 19, TypeScript 7, Vite 8, CSS nativo, lucide-react, Leaflet, Supabase JS 2.120, docx-preview 0.4.1 y read-excel-file 9.3.31. No es Next.js. `package.json` y `package-lock.json` son la autoridad para versiones. Las pruebas recientes se ejecutaron con Node.js 24; usar una versión compatible con Vite 8 (preferentemente Node 24).

```bash
git clone https://github.com/Proyectos-MINAM/bd-minam-Cooperacion.git
cd bd-minam-Cooperacion
git switch main
git pull --ff-only
npm ci
npm run dev
# Tipos y build de producción
npm run build
# Vista del build
npm run preview
```

Crear `.env.local` (ignorado por Git), con valores del entorno autorizado. Solicitar acceso al propietario si aún no está disponible:

```dotenv
VITE_SUPABASE_URL=<URL del proyecto Supabase autorizado>
VITE_SUPABASE_PUBLISHABLE_KEY=<clave pública sb_publishable_...>
```

`src/core/infrastructure/supabase.ts` exige ambos valores y el prefijo de clave pública. No poner service-role, contraseñas, tokens, secretos ni datos privados en el repositorio/front-end. No sustituir Supabase por almacenamiento local ni usar semillas como base de producción. Vercel está conectado a GitHub: push a `main` dispara producción. Una rama temporal puede crear un Preview; no asumir que es una BD de prueba (puede compartir datos reales). El puerto habitual de Vite es 5173.

## 3. Arquitectura y mapa de archivos

| Área | Rutas principales (relativas al repo) |
|---|---|
| Entrada y navegación | `src/main.tsx`, `src/App.tsx`, `src/core/components/` |
| Estilos y utilidades | `src/core/styles/main.css`, `src/core/filledFields.ts`, `src/core/unsavedChanges.ts`, `src/core/escapePrintData.ts` |
| Autenticación y permisos | `src/modules/auth/application/AuthContext.tsx`, `src/modules/auth/domain/permissions.ts`, `User.ts` |
| Ficha técnica | `src/modules/projects/domain/Project.ts`, `technicalEditing.ts`, `technicalSheetFormatting.ts`; `presentation/ProjectDetailView.tsx`, `TechnicalSectionEditor.tsx`, `ProjectPrintSheet.ts`, `technicalEditing.css` |
| Repositorio de proyectos | `src/modules/projects/application/ProjectsContext.tsx`, `infrastructure/SupabaseProjectRepository.ts` |
| Catálogo y GIS | `src/modules/projects/presentation/ProjectTableView.tsx`, `GefBasicFilterForm.tsx`, `src/modules/gis/presentation/FullscreenGisView.tsx` |
| Seguimiento | `src/modules/execution/domain/ExecutionRecord.ts`, `application/remoteExecution.ts`, `application/visibleSections.ts`, `presentation/ExecutionTrackingSheet.tsx`, `ExecutionSectionEditor.tsx`, `ExecutionPrintSheet.ts` |
| Seguimiento: vistas parciales | `src/modules/execution/presentation/FollowupElementsView.tsx`, `ExecutionGovernanceView.tsx`, `ExecutionPreparationRows.tsx`, `ExecutionMonitoringView.tsx` |
| Matrices | `src/modules/execution/application/financialExecution.ts`, `indicatorExecution.ts`; `presentation/FinancialExecutionTables.tsx`, `IndicatorExecutionTable.tsx`, `financialExecution.css`, `indicatorExecution.css`, `quarterlyPrint.ts`, `indicatorPrint.ts` |
| Contrataciones | `src/modules/procurement/ProcurementSheet.tsx`, `model.ts`, `projectIdentification.ts`, `evidence.ts`, `procurement.css` |
| Documentos | `src/modules/documents/infrastructure/DocumentStorage.ts`, `presentation/DocumentListTable.tsx`, `DocumentPreviewModal.tsx`, `FilePreview.tsx`, `PrivatePdf.tsx`, `UploadDocumentModal.tsx`; `application/fileIntegrity.ts` |
| Evidencia en seguimiento | `src/modules/execution/application/documentCatalog.ts`, `executionDocumentKeys.ts`, `governanceDocuments.ts`, `bulkEvidence.ts`, `presentation/BulkEvidenceModal.tsx` |
| Reportería cooperación | `src/modules/reporting/CooperationReport.tsx`, `FinancialCharts.tsx`, `financialChartsModel.ts`, `model.ts`, `analytics.ts`, `exportXlsx.ts`, `reporting.css` |
| Datos semilla / pruebas | `src/modules/projects/infrastructure/asl2.ts`, `seedData.ts`, `src/modules/execution/application/mockExecutionData.ts`, `tests/` (no son fuente de verdad de la BD real) |
| BD y seguridad | `database/*.sql`, `database/PHASE_2_3_RELEASE.md` |

Los módulos se cargan de forma diferida donde corresponde. Los archivos `legacy_vanilla/`, `js/` y `css/` históricos no son la implementación React principal.

## 4. Niveles y permisos actuales

Hay tres fichas, más documentos de respaldo (la pestaña documental pertenece al nivel público), y un módulo de reportería.

| Usuario | Capacidades actuales según código |
|---|---|
| Público, sin sesión institucional | Cartera publicada, ficha técnica publicada y catálogo de documentos publicados, GIS. No accede a seguimiento interno, contratación ni reportería. |
| Lector institucional | Consulta de datos institucionales y seguimiento; no edita. |
| Editor de cooperación | Consulta y edición institucional según permisos; no se vuelve administrador. |
| Editor autorizado para reporte | Además de lo anterior, reporte y edición de datos complementarios de cooperación. |
| Administrador OGCAI | Edición, reportería, carga masiva de evidencias y contrataciones del piloto ASL2. |

La sesión usa Supabase Auth, no SSO simulado. `institutional_users` controla membresía activa y roles `admin`, `editor`, `viewer`, mapeados en el front a `admin_ogcai`, `cooperation_official`, `viewer`. La reportería tiene autorización independiente en `cooperation_reporting_access`. El acuerdo funcional fue permitir reportería al administrador y a los dos usuarios de cooperación ya creados (Alicia y el segundo usuario institucional), sin elevarlos a admin; comprobar membresías y permisos reales con un acceso autorizado antes de cambiarlos.

**Importante:** el código actual de `permissions.ts` limita contrataciones a administrador y proyecto `10248`; la base tiene políticas específicas correspondientes. Si el cliente solicita abrir el nivel 3 a otros usuarios o proyectos, es una nueva decisión de permisos que debe implementarse en UI **y** RLS, no relajando solo el botón ni reutilizando autorización de reporte como acceso a contratación. No se han comprobado aquí sesiones reales de esos dos usuarios.

## 5. Persistencia y seguridad

Supabase Postgres/Auth/Storage es la persistencia real. Tablas principales:

- `projects`: `technical_data`, estado `published`, revisión. `project_publications`: snapshot público separado.
- `execution_records`: `record` JSON con el seguimiento, `revision`; guardado optimista en `remoteExecution.ts`.
- `project_documents`: metadatos, nivel/sección, rutas de objetos y versiones; `document_publications`: catálogo público autorizado. Bucket privado `minam-evidence`.
- `change_audit`: auditoría; respetar disparadores, actor autenticado, revisiones e historial.
- `procurement_versions`: registro append-only por proyecto y revisión, sección, actor/cargo y contenido de ficha de contrataciones.
- `cooperation_reporting_access`: autorización independiente; `cooperation_reporting_details`: campos complementarios, revisión y trazabilidad.

SQL existente en `database/`: `initial_schema.sql`, `document_storage_versions.sql`, `procurement_level_three.sql`, `procurement_integrity_and_private_evidence.sql`, `cooperation_reporting.sql`, `phase2_audit_and_permissions.sql`, `phase3_document_integrity.sql`, scripts de catálogo público, alcance de objetos, carga masiva y publicaciones ASL2. Consultar `database/PHASE_2_3_RELEASE.md` antes de aplicar cambios SQL; no ejecutar todos a ciegas. Contrastar esquema, RLS y migraciones realmente aplicadas, hacer respaldo, probar con entorno desechable y coordinar compatibilidad con el cliente que esté desplegado. No borrar historial ni documentos para resolver errores.

Los datos escritos en producción no se reconstruyen desde fixtures. No exponer evidencias internas como URLs públicas sin autorización explícita. Mantener rutas de almacenamiento, metadatos y referencias estables; subida de varios documentos por destino; distinguir fallo de subida, de metadatos y de guardado, conservar información para reintentos. Las validaciones de archivos en navegador no equivalen a antivirus servidor.

## 6. Ficha técnica y documentos (nivel 1)

Conservar el formato APEC continuo de dos columnas con encabezado ID / Reposición GEF / Acrónimo. Orden de campos actual: nombre, nombre inglés, objetivo, indicadores, componentes, resultado esperado, área focal, tratado relacionado, alcance, financiamiento, agencia implementadora FMAM, entidad ejecutora, entidad de apoyo a la ejecución, gobernanzas, órgano encargado por Dirección General, director nacional y staff. La selección de edición agrupa identidad y cada sección (18 opciones de formulario en `technicalEditing.ts`).

Decisiones de UI ya implementadas:

- Indicadores: eliminar visualmente las filas «Área total bajo manejo mejorado (hectáreas)» y «Nota de cuadro recibido» solicitadas por el cliente; no confundir con el indicador FMAM 1 oficial. Las notas válidas pueden editarse incluso cuando inicialmente están vacías.
- Componentes: cada componente en su fila, resultados `Resultado 1.1`, etc., en negrita; lista y descripción con sangría original. No inventar indicadores por componente.
- Área focal y tratados: uno debajo del otro, no listados separados por comas.
- Alcance: tabla agrupada por región/departamento, provincia y distritos, sin desplegable de coordenadas geográficas ni texto desordenado. Conservar datos geográficos subyacentes.
- Financiamiento: montos en negrita, misma tipografía del resto de la ficha (no monoespaciada), sin guiones decorativos ni «Total declarado», FEE solo importe final sin mostrar la suma entre paréntesis. Preservar componentes y datos fuente.
- Agencia implementadora: filas separadas y bordes; una agencia/contacto por línea.
- Consulta compacta: ocultar filas sin datos, no eliminar campos del formulario ni registros históricos. Botón por sección en filas visibles y selector «Editar sección…» para recuperar campos ocultos. `hasValue`, `hasRecorded`, `visibleValue` distinguen nulos/espacios/placeholders del cero y falsos legítimos.
- Último cambio: columna izquierda de etiquetas de ficha técnica con `clamp(145px, 15vw, 205px)`, tabla de layout fijo en escritorio, contenido ocupa el resto. En móvil (≤600px) relación 26/74 con layout automático. En impresión se usa 21/79. No aumentar otra vez el espacio de etiquetas.
- Mantener fuente, colores, padding y alineación; no modificar estructura en respuesta a ajustes menores.

Documentos: previsualización y descarga PDF, DOCX y XLSX con visor institucional. Para evidencias múltiples no limitar artificialmente a un único archivo. El catálogo distingue publicado y privado, versiones y referencias; el nivel 1 publicado debe quedar accesible sin autenticarse solo si la publicación está autorizada. Mantener documento original y evidencia, no sustituir por copia inventada.

## 7. Seguimiento de ejecución (nivel 2)

Las secciones visibles actuales se enumeran así (los IDs de datos internos no se renumeran):

| Orden visible | ID histórico |
|---|---|
| I. Elementos para el seguimiento | I |
| II. Gobernanza y organización | III |
| III. Documentos base | II |
| IV. Documentos de planificación y gestión | IV |
| V. Taller de incepción | VIII |
| VI. Monitoreo, reportes y evaluaciones | IX |
| VII. Cierre administrativo y financiero | XIII |
| VIII. Registro y validación de la ficha | XIV |

La relación está en `visibleSections.ts`. No convertir IDs históricos en etiquetas nuevas del JSON ni borrar secciones ocultas de registros anteriores.

- **I:** indicadores y componentes en cuadros separados. Indicadores sin columna de resultados; componentes sin columna de indicadores. Resultados alineados al borde superior, padding pequeño, no centrados. Evidencia por elemento.
- **II:** Comité Directivo, Comité Técnico Consultivo y Comité Técnico de Proyecto. Miembros y designación con evidencia vinculada; sesiones diferenciadas con convocatoria, agenda, acta/memoria, materiales de trabajo, registro fotográfico/audiovisual y sumilla cuando proceda. No reintroducir duplicados de designaciones, historial redundante de sesiones o campos retirados por el cliente. Permitir edición independiente de cada comité y sesión.
- **III:** documentos base con las filas del catálogo institucional y soporte de cartas, convenios, anexos y varias evidencias. Usar claves de documento existentes, no crear duplicados por nombre.
- **IV:** instrumentos de planificación (POA, PAC y demás instrumentos); «Fecha de aprobación» centrado sobre subcolumnas DNP y Comité Directivo.
- **V, VII, VIII:** taller, cierre y validación con edición por sección y trazabilidad. No dejar espacios de valores inexistentes en consulta.

Sección de monitoreo (ID IX) actual:

**A. Ejecución acumulada respecto a indicadores FMAM y metas.** Matriz con indicador, meta del proyecto, cantidad y porcentaje acumulado por trimestre. Al editar, agregar año (arranca T1), agregar trimestres consecutivamente hasta T4, agregar indicador y subindicador. Para ASL2 los indicadores base son 1, 3, 4, 6, 11, 11.1 y 11.2. Indicador 11 representa total beneficiarios; 11.1 hombres, 11.2 mujeres. Metas de referencia implementadas: 7,909,260 ha; 7,900 ha; 15,000 ha; 10.6 t CO₂e según la referencia remitida (conservar unidad y valor, cotejar fuente antes de reinterpretar); 11,000 personas = 5,720 hombres + 5,280 mujeres. La fila padre calcula la suma solo si se conocen todos los hijos. Porcentaje = cantidad acumulada / meta × 100; si falta dato o meta es cero, queda vacío. No sumar cantidades acumuladas de trimestres anteriores. Las **dos columnas de indicador y meta permanecen fijas** al desplazar horizontalmente en consulta y edición; offset sincronizado con el ancho real de la primera columna.

**B. Reportes anuales de ejecución (PIR) y evaluaciones externas.** Información general, documentos PIR y evaluaciones de medio término/final; ocultar filas vacías y mantener evidencia.

**C. Ejecución financiera trimestral.** Por ejercicio, componentes/productos/PMC, ejecución acumulada al corte, monto inicial/POA, monto modificado, presupuesto/ejecución/% trimestral, ejecución y % anual; evidencias y POA. Se puede agregar ejercicio anual y trimestre de forma correlativa. El detalle de POA original/reprogramado está disponible al editar para alimentar reportería, no mezclado con la consulta de ejecución.

**D. Ejecución física y logros obtenidos.** Metas POA programadas/reprogramadas, metas programadas y ejecutadas por trimestre, total anual, % anual y medio de verificación; logros por período con indicador de meta/producto. Comparte los trimestres del ejercicio financiero. No inventar metas o sumar unidades físicas incompatibles.

**E. Alertas y acciones de seguimiento.** Alerta, acción, responsable, plazo y estado. Historial de riesgos y alertas disponible; editar bloque y conservar registros.

Los reportes históricos y comentarios de origen se preservan en datos/evidencia, sin desplegar bloques narrativos innecesarios bajo los cuadros (petición expresa). En particular, los archivos Excel históricos reales de ASL2 ya se incorporaron en iteraciones anteriores por solicitud del usuario; el estado actual exacto debe consultarse desde producción autorizada, no recrearse desde `docs/quarterly-execution.md` (nota anterior a carga). Si un proyecto nuevo no tiene importes o trimestres, no precargar datos ficticios. En matrices: `null` = desconocido; 0 = cero real, no convertir entre ambos.

## 8. Contrataciones (nivel 3)

Ficha basada en las fotografías del formato OGCAI original, implementada en `src/modules/procurement/`. Secciones:

1. Identificación general del proyecto, ámbito y objetivos (campos existentes vinculados a ficha técnica/seguimiento; no duplicar edición; faltantes editables).
2. Contratación del personal UGP (13 etapas).
3. Otras contrataciones de bienes y servicios (14 etapas).
4. Alertas, decisiones y acciones de seguimiento.
5. Registro y validación de la ficha (mantener numeración XIII del formato original) e historial de novedades.

Cada proceso es independiente; TDR y documentos de aprobación, designación del comité evaluador, bases, convocatoria, invitaciones, propuestas, evaluación, resultados, contrato, adendas, comunicación, ficha individual, culminación y calificación (según tipo). Contratos/adendas/entregables/cierre tienen datos estructurados y evidencias múltiples. Cada guardado conserva revisión y registra responsable, cargo, fecha y hora. Registrar procesos con nombres y datos verdaderos; no rellenar espacios con ejemplos. Pantalla de consulta oculta procesos, etapas, alertas y valores sin registros; al editar se mantiene el catálogo completo de etapas e insumos. Evidencias privadas, sin publicar por defecto. Mantener restricción del piloto indicada arriba.

## 9. Reportería por proyecto (permiso independiente)

El cliente corrigió expresamente el enfoque original de un consolidado de todos los proyectos: prioritariamente mostrar reportería **por proyecto**, selector de proyecto y ejercicio, en la actualidad ASL2 es el ejemplo real. No sustituirlo por dashboard global como vista principal. El reporte mantiene 29 campos en el orden acordado:

1. Código del proyecto
2. Nombre corto del proyecto
3. ¿Cuenta con presupuesto asignado solo al MINAM?
4. Entidad líder
5. Dirección General a cargo
6. Agencia implementadora 1
7. Agencia implementadora 2
8. Agencia implementadora 3
9. Fuente cooperante 1
10. Fuente cooperante 2
11. Fuente cooperante 3
12. Ejecutor en campo
13. Presupuesto total para el proyecto
14. Fee para la agencia implementadora
15. Presupuesto total para la entidad
16. Presupuesto anual
17. Ejecución T1
18. Ejecución T2
19. Ejecución T3
20. Ejecución T4
21. Ejecución acumulada
22. Fecha de inicio
23. Fecha final de operación
24. Fecha de extensión 1
25. Fecha de extensión 2
26. Fecha de extensión 3
27. Fecha de extensión 4
28. % de ejecución acumulada
29. % de ejecución anual

Datos de ficha técnica y matriz se derivan de su fuente, sin duplicarlos. Complementarios viven en `cooperation_reporting_details`; no deducir monto exclusivo MINAM, ejecutor ni fechas de extensión sin evidencia. El porcentaje de ejecución acumulada usa presupuesto total del proyecto como denominador (confirmación explícita); el anual usa presupuesto anual efectivo: modificado si está registrado, si no inicial. No promediar porcentajes de componentes o proyectos. No sumar cortes acumulados que podrían solaparse.

Gráficos financieros aprobados como orientación: tres barras apiladas del ejercicio (presupuesto inicial, reprogramado, ejecutado) con segmentos T1–T4; gráfico de presupuesto vs. ejecución; acumulación por años del proyecto y por trimestres del ejercicio. La reprogramación solo se muestra con fuente formal; no inferirla del importe ejecutado. Para acumulación, representar aporte histórico anterior + aporte del período actual sobre el presupuesto total del proyecto, no dividir ejecución del año entre la meta acumulada planificada de ese año. Ejemplo del cliente: si se ejecutó 5% del total año 1 y 10% adicional año 2, la ejecución acumulada es 15% del total. Mantener distinción entre acumulación calculada de períodos y acumulado oficial al corte en matriz. Mostrar brechas/desconocidos y períodos parciales sin convertirlos en cero. Los gráficos físicos corresponden a metas del seguimiento; no confundir con metas estratégicas FMAM ni combinar unidades heterogéneas.

Exportación XLSX (montos numéricos, porcentajes nativos, códigos como texto, sin macros/fórmulas de entrada), CSV compatible Excel. Usar filtros y permisos vigentes; no incluir filas no autorizadas. Consultar `model.ts`, `financialChartsModel.ts` y `analytics.ts` para fórmulas actuales.

## 10. Reglas visuales y de edición transversales

- Verde `#005a36`, fondos blancos y verde institucional tenue, bordes finos, tipografía Plus Jakarta Sans, códigos de proyecto JetBrains Mono. No cambiar a estilo genérico de SaaS ni generar elementos decorativos innecesarios.
- Tablas institucionales: etiquetas claras, encabezados verdes suaves, texto alineado arriba con padding pequeño; conservar negrita semántica en resultados, títulos y montos. No badges/chips decorativos en columnas de metadatos, ni siglas añadidas al nombre en listados.
- Respetar sangría, espacios repetidos, saltos de línea y numeraciones escritos por el usuario, tanto consulta como impresión. `formattedText.ts`, `FormattedText.tsx` y CSS `white-space: pre-wrap` / `tab-size:4` son relevantes. No aplicar trim/replace global que destruya formato.
- En consulta, ocultar filas/celdas de valores inexistentes cuando no sean necesarias para estructura, conservar cero, false, N/A explícito y estados reales. En edición mostrar **todos los campos válidos de la ficha**, aunque no tengan datos. Mantener matrices y períodos necesarios; no generar espacios vacíos por placeholders.
- Edición granular con Guardar/Cancelar, reapertura, aviso de cambios sin guardar, estado de carga/error. No editar sin permiso ni modificar campos no intervenidos. Datos vinculados se editan en la fuente, no en varias copias. Conservar autores, revisiones e historial.
- Versiones imprimibles se generan por archivos de impresión propios; la impresión técnica y de seguimiento conserva estructura oficial, no necesariamente el ocultamiento de todas las filas de consulta. Revisar consistencia al cambiar la UI. Impresión de contratación usa su vista.
- Responsive: validar 1440px y 390px, tablas largas con scroll horizontal interno, nunca colisión de texto/botón o scroll general por una matriz; comprobar interacción de teclado y foco.

## 11. Datos ASL2 y documentación fuente

Proyecto real: «Construyendo bienestar humano y resiliencia en bosques amazónicos a través de la puesta en valor de la Biodiversidad para Seguridad Alimentaria y los Bionegocios con base en el bosque en pie, en un contexto de Cambio Climático». Usar el ID `10248` para localizarlo, no el nombre como clave.

Se recibieron PRODOC MINAM-FAO firmado 03.08.2022, CEO Endorsement, OPA FAO–PROFONANPE, convenio específico MINAM-PROFONANPE, cartas GEF/primer desembolso y cofinanciamiento, anexos/apéndices, presupuesto, actas de Comité Directivo (I a VI), designaciones, memorias/materiales del CTC (incluida II sesión 22.04.2026), PIR y Excel de seguimiento trimestral/ejecución de indicadores. Las versiones originales y evidencias se administran en el catálogo real; no están necesariamente en Git, no añadir archivos institucionales privados a commits. Evitar duplicados de documentos por versiones renombradas.

Montos históricos de referencia aportados para ficha técnica (USD): donación GEF 13,155,659; financiamiento Perú 104,751,702; PPG 300,000; FEE 1,211,006; total de inversión registrado 119,418,367. No recalcular o sobrescribir el total registrado por una suma distinta sin confirmación del responsable y revisión documental. Si hay diferencias con el registro actual, prevalece la fuente autorizada. No cargar automáticamente datos de este handoff.

## 12. Pruebas y procedimiento de publicación

```bash
npm run build
node --test tests/*.test.mjs
node tests/technical-sheet-browser.mjs
node tests/followup-browser.mjs
node tests/quarterly-browser.mjs
node tests/procurement-browser.mjs
node tests/reporting-browser.mjs
```

Los scripts de navegador usan un Chrome headless y Vite local con fixtures o mocks; algunos esperan `/usr/bin/google-chrome` y WebSocket nativo de Node. En otro sistema adaptar la ruta del navegador de la prueba, no la aplicación. `tests/office-public-browser.mjs` y `tests/browser-smoke.mjs` son verificaciones adicionales; leer requisitos de configuración antes de lanzarlas. `tests/phase23-db.sql` se usa con PostgreSQL desechable, nunca como prueba destructiva de producción. El build no sustituye pruebas de persistencia.

Flujo para cualquier cambio:

1. Revisar `git status`, rama, contexto y `git pull --ff-only` (no sobrescribir cambios ajenos).
2. Inspeccionar fuentes y datos autorizados; delimitar alcance; rama temporal cuando el usuario pida previsualización o el cambio sea de riesgo. No crear otra aplicación.
3. Implementar con cambios pequeños, tests de regresión y revisión de estilos. No probar editando ASL2 real.
4. Verificar build, tests específicos, navegación, permisos, datos existentes, impresión y móvil según impacto.
5. Tras aprobación o instrucción directa del responsable, integrar con commit claro en `main`. No hacer force push. Verificar Vercel (commit exacto, target production, READY y respuesta HTTP), y distinguir disponibilidad pública de pruebas autenticadas.
6. Reportar lo realmente verificado, problemas, decisiones y siguientes pendientes.

### Evidencia de la última iteración

- `ee120f4`: consulta compacta en tres fichas, editor completo, notas editables, helpers de valores ausentes. 52 tests unitarios aprobados; pruebas de navegador de ficha técnica, seguimiento, contrataciones y matrices trimestrales aprobadas en fixtures aislados. Una primera prueba sticky falló y pasó al repetir; vigilar estabilidad de ese test.
- `73ff60f`: ancho de etiquetas reducido en ficha técnica, versión imprimible y regresión de ancho escritorio. Build + navegador de ficha técnica (estilos, 1440/390 px, impresión, edición/guardado/reapertura) pasaron. Push a main y Vercel production READY, HTTP 200.
- No se modificaron datos reales de ASL2 durante estas dos iteraciones. No afirmar que se validó cada rol con cuentas institucionales reales ni que todos los datos históricos están conciliados.

## 13. Qué queda por revisar o continuar

No hay un requerimiento nuevo de funcionalidad aprobado tras el ajuste de ancho. Antigravity debe esperar la siguiente solicitud concreta y evitar rehacer trabajo. Como backlog de verificación, no como órdenes automáticas:

- Validación de permisos de cuentas reales (solo en entorno autorizado) y coherencia entre RLS y el frontend; confirmar si el cliente quiere ampliar la ficha de contrataciones fuera del piloto.
- Revisar que nuevos campos/filas agregados se muestren solo cuando exista contenido, manteniendo acceso completo de edición. Verificar campos que se editan desde fuente vinculada, y criterios de impresión que aún conservan el formato oficial completo.
- Revisar estabilidad del sticky de las dos primeras columnas y matrices en dispositivos estrechos.
- Conciliación de cortes y evidencias financieras/físicas e indicadores con archivos oficiales si se solicita expresamente. No reemplazar datos registrados por valores de pruebas.
- Revisar requisitos de cliente para nuevas gráficas o reportes sin inventar metas, agregaciones ni denominadores.
- Mantener pruebas de visor PDF/DOCX/XLSX, almacenamiento, carga múltiple y reintentos; los cambios SQL requieren procedimiento coordinado y respaldo.

## 14. Prompt de arranque para Antigravity

> Continúa el proyecto MINAM/OGCAI existente `Proyectos-MINAM/bd-minam-Cooperacion`, rama main. Lee primero `HANDOFF_ANTIGRAVITY.md`, `GEMINI.md`, `STYLE_GUIDELINES.md` y las fuentes reales del módulo solicitado. No reconstruyas el proyecto ni sustituyas Supabase; preserva datos, permisos, historial, formato de ficha oficial y diseño institucional. Cambios de consulta no deben eliminar campos de edición ni datos reales; respeta sangrías originales, matriz FMAM con indicador y meta congelados, reportería por proyecto y cálculos acordados. Si hay discrepancias históricas verifica el código y esquema real. Trabaja sobre el último main sin pisar cambios ajenos; si pido preview, usa rama separada y enlace temporal sin editar la BD real. Antes de integrar, corre build y pruebas específicas, revisa escritorio/móvil, y después verifica el deployment de Vercel. Indica cualquier limitación o pendiente real; no declares resultados no comprobados. Espera mi siguiente requerimiento y ejecuta solo lo que corresponda.
