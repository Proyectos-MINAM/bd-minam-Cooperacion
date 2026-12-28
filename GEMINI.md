# Directrices de Desarrollo y Estilos — Plataforma de Proyectos MINAM

Este archivo define las reglas de contexto y diseño institucional que deben respetarse en cualquier desarrollo, modificación de vistas o refactorización dentro de este repositorio.

**Continuidad actual:** leer primero [HANDOFF_ANTIGRAVITY.md](./HANDOFF_ANTIGRAVITY.md), que documenta la arquitectura vigente, los tres niveles, permisos, reportería y decisiones posteriores del cliente.

---

## 1. Directrices de Estilo Visual y UI (Style Guidelines)

1. **Nombres de Proyectos en Tablas y Listados:**
   - Mostrar únicamente el nombre del proyecto como botón/enlace interactivo.
   - **NUNCA** añadir etiquetas de acrónimo o siglas entre paréntesis (ej. `(CLIMA)`, `(BIODIV-2030)`, `(AMAZONIA)`) junto al nombre.

2. **Columnas N° GEF, Tratado y Estado en Tablas:**
   - Deben presentarse como **texto plano normal** (`<td>`), **SIN chips ni pastillas de fondo gris o bordes**.
   - **N° GEF (Ciclo):** Texto plano del periodo (ej. `GEF-8 (2022–2026)` o `Fase Piloto (1991–1994)`).
   - **Tratado:** Texto plano del convenio (ej. `CMNUCC`, `CBD`, `BBNJ`, `MINAMATA`, o `—`).
   - **Estado:** Texto plano simple (ej. `Diseño`, `Ejecución`, `Cierre`).

3. **Formato de Códigos de Proyecto:**
   - Usar tipografía monoespaciada (`'JetBrains Mono', monospace`), peso `700`, tamaño `12px` y color verde institucional `var(--primary)` (`#005a36`).

4. **Paleta y Variables CSS:**
   - Respetar siempre las variables de diseño definidas en `src/core/styles/main.css`:
     - Verde MINAM principal: `--primary: #005a36`
     - Textos: `--ink-primary: #0f172a`, `--ink-secondary: #475569`, `--ink-muted: #64748b`
     - Bordes: `--border: #e2e8f0`, `--border-strong: #cbd5e1`
     - Superficies: `--surface: #ffffff`, `--surface-alt: #f1f5f9`
   - No introducir colores arbitrarios ni estilos inline complejos para elementos de tabla.

Para mayores detalles y especificaciones técnicas completas, consultar [STYLE_GUIDELINES.md](./STYLE_GUIDELINES.md).

