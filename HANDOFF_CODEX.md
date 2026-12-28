# Documento de Relevo Técnico (Handoff para Codex)

> Documento histórico de noviembre de 2026. Para continuar el desarrollo actual, leer [HANDOFF_ANTIGRAVITY.md](./HANDOFF_ANTIGRAVITY.md); los requerimientos aquí enumerados no deben tratarse como pendientes sin comprobar el código vigente.
## Plataforma de Base de Datos de Proyectos — MINAM / OGCAI

> **Fecha del Handoff:** Noviembre 2026  
> **Destinatario:** Codex (Agente de Desarrollo) / Equipo de Desarrollo  
> **Rama de Trabajo:** `main`  
> **Repositorio:** `https://github.com/Proyectos-MINAM/bd-minam-Cooperacion.git`  
> **Deploy Activo:** `https://minam-proyectos-cooperacion.vercel.app`  

---

## 1. Contexto Inmediato y Estado Actual del Proyecto

El sistema se encuentra en un estado funcional y compilando limpiamente (`tsc -b && vite build` $\rightarrow$ 0 errores). Se han consolidado:
1. Las directrices de diseño institucional de `STYLE_GUIDELINES.md` (sin chips de colores en celdas de tablas, códigos en `JetBrains Mono` 700 verde, nombres limpios sin acrónimos).
2. La **Ficha Técnica (Nivel 1)** en formato APEC continuo de 15 campos con cabecera superior persistente y botones `Imprimir Ficha | Presupuesto del Proyecto | Volver`.
3. La **Ficha Continua de Seguimiento y Ejecución GEF (Nivel 2 Interno)** dentro de `src/modules/execution/`, integrada como la 3.ª pestaña `SEGUIMIENTO DE EJECUCIÓN` (restringida a usuarios autenticados con `useAuth().currentUser`).

---

## 2. Requerimientos del Cliente a Implementar (Feedback de Alicia Chang y Paola - MINAM)

El cliente ha solicitado un paquete específico de mejoras funcionales y de experiencia de usuario sobre la ficha de seguimiento interno. A continuación se desglosan en orden de implementación:

### Requerimiento 1: Hipervínculos a Documentos en Toda la Ficha de Seguimiento
- **Necesidad:** En cada lugar donde se mencione un documento, plan, acta, informe o comunicación (Secciones II, III, IV, VI, VII, VIII, IX, X, XII, XIII), el nombre o código del documento debe ser un **enlace clickeable (hipervínculo)**.
- **Comportamiento esperado:** Al hacer clic, debe abrir directamente el documento en el visor modal (`DocumentPreviewModal` de `src/modules/documents/`) o en una nueva pestaña (si posee `downloadUrl`/URL externa), evitando que el usuario deba buscarlo manualmente en la pestaña de documentos o en carpetas externas.
- **Secciones específicas destacadas por el cliente:**
  - **II. Documentos base:** Cada uno de los documentos (CEO Endorsement, PRODOC, Convenios, etc.).
  - **III. Gobernanza:** Miembros del Comité Directivo debe tener un enlace a las comunicaciones formales de designación institucional de representantes; actas de instalación y actas de cada sesión.
  - **IV. Instrumentos de planificación:** Enlace a cada plan (POA, PAC, Manual de Operaciones, Cronograma, etc.).
  - **VI. Personal UGP:** Enlaces a TDR aprobados, bases, informes de evaluación y contratos.
  - **VII. Bienes y servicios:** Enlaces a TDR, contratos, órdenes de servicio y entregables.

### Requerimiento 2: Control de Cambios con Selector Desplegable de Estados
- **Necesidad:** En la Sección **V. Control integrado de cambios**, el estado de cada solicitud debe poder modificarse interactivamente mediante un selector desplegable (`<select>`).
- **Flujo de estados:**
  `Solicitado` $\rightarrow$ `En evaluación` $\rightarrow$ `Aprobado` | `Rechazado` $\rightarrow$ `En implementación` $\rightarrow$ `Implementado`.
- **Regla:** El estado `Implementado` requiere que se completen los datos de verificación (`Verificado por`, `Cargo` y `Documento de verificación`). Al cambiar el estado, debe registrarse automáticamente en la bitácora de trazabilidad.

### Requerimiento 3: Gestión de Adendas en Contratos de Personal y Servicios
- **Pregunta del cliente:** *«¿Dónde se registraría la información cuando hay adenda(s) a un contrato?»*
- **Solución técnica a implementar:**
  - En la interfaz `ExecutionUgpStaff` y `ExecutionGoodsServiceContract` (`src/modules/execution/domain/ExecutionRecord.ts`), agregar un arreglo opcional `addendums?: ContractAddendum[]`.
  - Estructura de `ContractAddendum`:
    ```typescript
    export interface ContractAddendum {
      id: string;
      number: number; // Adenda N° 1, 2, etc.
      type: "Plazo" | "Monto" | "Obligaciones/Alcance" | "Mixta";
      approvalDate: string;
      documentCode: string;
      documentUrl?: string;
      description: string;
      newEndDate?: string;
      additionalAmount?: string;
    }
    ```
  - En la vista tabular, incluir una sub-fila o tabla colapsable para listar las adendas asociadas al contrato con botón `+ Registrar Adenda`.

### Requerimiento 4: Botón Explícito de "Guardar Información" y Modo Edición
- **Pregunta del cliente:** *«¿Existe algún botón donde permita guardar la información en el sistema o que indique que está en modo editable?»*
- **Solución técnica a implementar:**
  - Agregar en la barra superior de herramientas (`.apec-toolbar`) un indicador de estado y botones claros:
    - Botón `Guardar Cambios` (con icono `Save`), que persista explícitamente en el almacenamiento y dispare una notificación visual (`showToast("Cambios guardados con éxito en la base de datos institucional", true)`).
    - Alternador de `Modo Edición` (`Habilitar Edición` / `Modo Lectura`) para evitar modificaciones accidentales en campos de texto de la ficha.

### Requerimiento 5: Añadir Nuevos Documentos en "II. Documentos Base"
- **Necesidad:** En la Sección **II. Documentos base**, incorporar un botón `+ Añadir Documento Base` que permita agregar nuevas filas personalizadas (ej. cartas aclaratorias, nuevas adendas de convenio, etc.) con campos: `Documento`, `Fecha`, `Comentarios`, `Enlace/Archivo`.

### Requerimiento 6: Generación de Reportes Parciales y Totales
- **Pregunta del cliente:** *«¿Existe posibilidad de algún icono de generar reporte de todo o parte de la ficha?»*
- **Solución técnica a implementar:**
  - Ya existe el botón global `Imprimir Ficha de Seguimiento` en PDF (`ExecutionPrintSheet.ts`).
  - Agregar iconos discretos de exportación/impresión por sección relevante (ej. *Exportar resumen de Gobernanza y Sesiones*, *Exportar matriz de Contrataciones*, *Exportar Alertas pendientes*).

### Requerimiento 7: Trazabilidad Rigurosa con Segundos (`hh:mm:ss`)
- **Regla inmutable:** Cada guardado, cambio de estado, subida de documento o adenda debe registrarse en `auditTrail` con:
  - Nombre del usuario (`currentUser.name`)
  - Cargo / Oficina (`currentUser.department` o `currentUser.role`)
  - Fecha y hora exacta con segundos: formato `YYYY-MM-DD HH:mm:ss`
  - Sección afectada y detalle exacto de la acción efectuada.

---

## 3. Archivos Clave del Módulo de Seguimiento

1. **`src/modules/execution/domain/ExecutionRecord.ts`:**
   - Define todos los contratos de datos de las 14 secciones. Aquí deben agregarse los tipos de `addendums`, `documentUrl` en documentos base y metadatos de hipervínculos.
2. **`src/modules/execution/application/mockExecutionData.ts`:**
   - Genera los datos semilla (`buildDefaultExecutionRecord`) y gestiona la persistencia en `localStorage` (`loadExecutionRecord`, `saveExecutionRecord`).
3. **`src/modules/execution/presentation/ExecutionTrackingSheet.tsx`:**
   - Componente React principal que renderiza la ficha continua tabular (`.apec-form-table`). Aquí deben ubicarse los selectores desplegables, enlaces interactivos y modales de adendas.
4. **`src/modules/execution/presentation/ExecutionPrintSheet.ts`:**
   - Genera el HTML y CSS optimizado para impresión en PDF A4. Debe mantenerse sincronizado con los nuevos campos de adendas y estados.
5. **`src/modules/documents/presentation/DocumentPreviewModal.tsx`:**
   - Modal existente para previsualizar expedientes y PDFs. Puede reutilizarse para abrir los documentos enlazados sin salir de la ficha.

---

## 4. Guía de Verificación y Buenas Prácticas

1. **No romper `STYLE_GUIDELINES.md`:**
   - No usar pastillas (chips) con fondos grises ni colores chillones en celdas de tablas.
   - Textos de estado siempre en texto plano dentro de `<td>` o en selectores estilizados con bordes sutiles `#cbd5e1`.
   - Fechas, códigos y sellos de tiempo siempre con `fontFamily: "var(--font-mono)"` (`JetBrains Mono`).
2. **Verificación continua de compilación:**
   ```powershell
   npm run build
   ```
   Asegurar que `tsc -b && vite build` devuelva código `0` sin alertas de variables no leídas (`error TS6133`).
3. **Despliegue a producción:**
   ```powershell
   git add .
   git commit -m "feat(seguimiento): implementar hipervinculos, adendas y selector de control de cambios"
   git push origin main
   npx vercel deploy --prod --yes
   ```
