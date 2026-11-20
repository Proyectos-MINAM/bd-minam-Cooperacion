# Guía de Estilos y Directrices de Diseño (Style Guidelines)
## Plataforma de Proyectos MINAM — OGCAI

Este documento establece los estándares de diseño, interfaz de usuario (UI), experiencia de usuario (UX) y estilo visual para la **Plataforma de Base de Datos de Cooperación Internacional en el sector Ambiente (MINAM)**. Sirve como directriz obligatoria para mantener coherencia en desarrollos y modificaciones futuras.

---

## 1. Reglas Específicas de la Interfaz y Tablas de Datos

### 1.1 Nombre del Proyecto (Columna Principal)
- **Título Limpio:** Debe mostrar únicamente el nombre oficial del proyecto como botón/enlace interactivo.
- **Prohibido acrónimos entre paréntesis:** **NO** añadir etiquetas de acrónimo o siglas entre paréntesis (ej. `(CLIMA)`, `(BIODIV-2030)`, `(AMAZONIA)`) junto o debajo del título.
- **Acceso Restringido:** El indicador de `Restringido (Interno)` se muestra solo para proyectos con `!p.approved` y usuarios autorizados de OGCAI.

### 1.2 Columnas de Metadatos: N° GEF, Tratado y Estado
- **Texto Normal (Sin Chips ni Pastillas):**
  - **N° GEF (Ciclo):** Renderizar como texto plano institucional (ej. `GEF-8 (2022–2026)`, `Fase Piloto (1991–1994)` o `—`). No envolver en etiquetas con fondos grises ni bordes (chips).
  - **Tratado:** Renderizar como texto plano (ej. `CMNUCC`, `CBD`, `BBNJ`, `MINAMATA`, `ESTOCOLMO` o `—`). Sin fondos ni pastillas.
  - **Estado:** Renderizar como texto plano (ej. `Diseño`, `Ejecución`, `Cierre`). Sin chips ni pastillas de color de fondo.
- **Justificación:** Evita la sobrecarga cognitiva y la saturación visual en tablas de alta densidad de datos, asegurando una lectura ágil y profesional acorde a portales de gobierno.

### 1.3 Formato de Códigos e Identificadores
- Los códigos de proyecto (ej. `GEF8_PE_01`, `PILOT_PE_01`) deben presentarse con:
  - Tipografía monoespaciada: `'JetBrains Mono', monospace`.
  - Peso: `font-weight: 700`.
  - Color distintivo institucional: `var(--primary)` (`#005a36`).
  - Tamaño: `12px`.

---

## 2. Sistema de Color y Variables CSS

La paleta institucional refleja los tonos oficiales del Ministerio del Ambiente del Perú (MINAM):

```css
:root {
  /* Identidad MINAM (Verdes institucionales) */
  --primary: #005a36;        /* Verde bosque principal */
  --primary-hover: #004529;  /* Verde oscuro para estados hover */
  --primary-light: #e8f5ee;  /* Verde tenue para fondos activos */
  --primary-border: #99d6bb; /* Borde verde suave */

  /* Colores de Acento y Alerta */
  --accent-blue: #0284c7;    /* Enlaces informativos / datos técnicos */
  --accent-amber: #d97706;   /* Alertas / observaciones */
  --accent-red: #dc2626;     /* Restricciones / eliminaciones */

  /* Superficies y Fondos */
  --bg-app: #ffffff;         /* Fondo de la aplicación */
  --surface: #ffffff;        /* Fondo de tarjetas y paneles */
  --surface-alt: #f1f5f9;    /* Fondo secundario (slate suave) */

  /* Escala de Tintas (Texto) */
  --ink-primary: #0f172a;    /* Texto principal (slate 900) */
  --ink-secondary: #475569;  /* Texto secundario (slate 600) */
  --ink-muted: #64748b;      /* Texto atenuado / etiquetas (slate 500) */
  --ink-faint: #94a3b8;      /* Marcadores de posición / separadores */

  /* Bordes y Sombras */
  --border: #e2e8f0;         /* Borde estándar */
  --border-strong: #cbd5e1;  /* Borde reforzado */
  --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
  --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.07);

  /* Radios de borde */
  --radius-sm: 6px;
  --radius-md: 8px;
  --radius-lg: 12px;
}
```

---

## 3. Tipografía

| Uso | Familia Tipográfica | Pesos habituales |
| :--- | :--- | :--- |
| **Interfaz General** | `'Plus Jakarta Sans', system-ui, sans-serif` | `400` (Regular), `500` (Medium), `600` (SemiBold), `700` (Bold) |
| **Códigos, Cifras y Montos** | `'JetBrains Mono', monospace` | `500` (Medium), `700` (Bold) |

---

## 4. Estándares para Tablas (`.data-table`)

- **Encabezados (`th`):** Fondo `#f8fafc`, tipografía en `var(--ink-secondary)`, `font-weight: 700`, padding `11px 14px`, borde inferior `1px solid var(--border)`, `white-space: nowrap`.
- **Celdas (`td`):** Padding de `12px 14px`, borde inferior de `1px solid var(--border)`, alineación vertical centrada (`vertical-align: middle`).
- **Filas en Hover (`tr:hover td`):** Cambio sutil a `background-color: #f8fafc`.
- **Botones de Proyecto (`.project-name-btn`):** Texto en verde institucional `var(--primary)`, sin fondos ni bordes, alineación izquierda, `font-weight: 700`, `font-size: 13.5px`.

---

## 5. Cuándo Usar y Cuándo No Usar Chips / Badges

| Elemento | Formato Requerido | Motivo |
| :--- | :--- | :--- |
| **Nombre del Proyecto** | Texto en botón sin siglas entre paréntesis | Evitar redundancia visual. |
| **N° GEF (Ciclo)** | **Texto normal** | Lectura limpia en tablas tabulares. |
| **Tratado** | **Texto normal** | Nombre de convenio directo (`CMNUCC`, `CBD`, etc.). |
| **Estado del Proyecto** | **Texto normal** | Evitar saturación de pastillas de colores. |
| **Acceso Restringido** | **Badge** (`.badge-restricted`) | Señalización de seguridad crítica y visible. |
| **Pestañas de Navegación** | **Botones de Pestaña activos/inactivos** | Control de vistas y filtros superiores. |

---

## 6. Arquitectura del Código y Componentes

1. **Estructura Modular (Clean Architecture simplificada):**
   - `src/modules/projects/`: Lógica, dominio, filtros y vistas de proyectos.
   - `src/modules/gis/`: Visualización geoespacial con Leaflet.
   - `src/modules/documents/`: Repositorio documental y previsualización.
   - `src/modules/auth/`: Contexto y permisos de usuario (Público vs OGCAI).
   - `src/modules/reports/`: Generación de reportes ejecutivos.
   - `src/core/`: Componentes comunes (`Header`, `Sidebar`, `Toast`, `Breadcrumb`) y estilos globales.

2. **Convenciones React:**
   - React 19 funcional con TypeScript.
   - Centralización de estilos en `src/core/styles/main.css` utilizando variables CSS para coherencia temática.
   - Evitar estilos en línea (`style={{ ... }}`) complejos o repetitivos; preferir clases semánticas.

