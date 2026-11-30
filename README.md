# Base de Datos de Cooperación Internacional en el sector Ambiente (MINAM - OGCAI)

Plataforma oficial desarrollada para el **Ministerio del Ambiente del Perú (MINAM)**, administrada por la **Oficina General de Cooperación y Asuntos Internacionales (OGCAI)**, orientada al registro, visualización pública, monitoreo técnico-financiero y seguimiento operativo de la cartera de proyectos ambientales financiados por cooperación internacional no reembolsable (GEF, GCF, cooperación bilateral y multilateral).

- **Repositorio Oficial:** `https://github.com/Proyectos-MINAM/bd-minam-Cooperacion.git`
- **Producción en Vercel:** `https://minam-proyectos-cooperacion.vercel.app`

---

## 📚 Documentación del Proyecto

El repositorio cuenta con guías completas y estructuradas:

1. **[PROJECT_DOCUMENTATION.md](./PROJECT_DOCUMENTATION.md):**  
   Documentación técnica completa: arquitectura Clean Architecture simplificada, stack tecnológico (React 19, TypeScript, Vite, Leaflet), catálogo de módulos (`projects`, `execution`, `documents`, `gis`, `auth`, `reports`), reglas de estilo institucional y comandos de compilación.

2. **[HANDOFF_CODEX.md](./HANDOFF_CODEX.md):**  
   Documento de relevo técnico (*handoff*) con la especificación detallada de los nuevos requerimientos solicitados por el cliente (Alicia Chang / Paola - MINAM) para continuar el desarrollo (hipervínculos a repositorio documental, selector de control de cambios, registro de adendas a contratos, modo editable/guardar y trazabilidad con segundos).

3. **[STYLE_GUIDELINES.md](./STYLE_GUIDELINES.md):**  
   Directrices obligatorias de diseño institucional MINAM: paleta de colores, tipografía (`Plus Jakarta Sans` y `JetBrains Mono`), prohibición estricta de chips/pastillas de colores en celdas de tablas, y formato de nombres sin siglas redundantes.

4. **[GEMINI.md](./GEMINI.md):**  
   Reglas de contexto y estándares de desarrollo para asistentes de código y agentes de IA.

---

## 🚀 Inicio Rápido en Local

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar servidor de desarrollo (HMR en puerto 5173)
npm run dev

# 3. Compilar y verificar tipos de TypeScript
npm run build

# 4. Probar la versión compilada en local
npm run preview
```

---

## 🏛️ Entorno Institucional y Acceso

- **Nivel 1 (Público):** Consulta libre de la cartera de proyectos, visualizador GIS territorial, Ficha Técnica Institucional (formato APEC / ANEXO 2) y repositorio de documentos públicos.
- **Nivel 2 (Interno / OGCAI):** Pestaña **`SEGUIMIENTO DE EJECUCIÓN`**, accesible mediante autenticación institucional (simulada SSO `@minam.gob.pe`), que incluye las 14 secciones operativas de proyectos GEF, control integrado de cambios, contrataciones UGP y auditoría append-only.
