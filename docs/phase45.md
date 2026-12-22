# Fases 4 y 5 — Reportería, experiencia y rendimiento

## Reporterías
- Mantiene los 29 campos acordados. Los campos monetarios se obtienen de la ficha técnica y la matriz registrada; los datos complementarios conservan su registro independiente.
- Filtros por ejercicio, entidad, fondo, estado, agencia, disponibilidad de datos y búsqueda sin distinción de tildes. Ordenamiento de cada columna, con valores ausentes al final.
- Los totales muestran la cobertura (proyectos con cifras / proyectos seleccionados); cero no equivale a un dato ausente. Los porcentajes consolidados utilizan únicamente pares de presupuesto positivo y ejecución registrados, nunca el promedio simple de porcentajes individuales. La ejecución acumulada solo se consolida si los cortes coinciden y son conocidos. La ejecución anual puede contener trimestres aún no ingresados; revisar el detalle trimestral y la cobertura.
- Gráfico de presupuesto y ejecución por trimestre con escala común. No suma metas físicas heterogéneas.
- XLSX sin fórmulas ni macros, con 29 columnas, importes numéricos, porcentajes nativos, códigos como texto y hoja de cortes/notas. El CSV se mantiene como alternativa. Exportación de todos los resultados filtrados y ordenados.

## Experiencia y rendimiento
- Carga diferida por módulo de fichas, documentos, contrataciones, mapa, reportería y editores; los estados de espera y error tienen mensajes explícitos.
- La reportería solicita solo la parte financiera del JSON de seguimiento. La cartera se consulta en páginas de 500 registros y se muestra de 50 en 50. La descarga del directorio conserva el conjunto filtrado completo.
- Navegación de teclado, foco visible, aviso de sesión con cambios pendientes, botones según permisos, ajustes de diseño móvil y preferencias de movimiento reducido.

## Validación
- `npm run build`; `node --experimental-strip-types --test tests/*.test.mjs`.
- `node tests/reporting-browser.mjs`, `node tests/quarterly-browser.mjs`, `node tests/procurement-browser.mjs`, y `node tests/office-public-browser.mjs` tras compilar con las variables públicas del entorno permitido.
- `phase45.test.mjs`: cálculos, filtros/orden y apertura del XLSX con lector independiente. Las pruebas de edición son con repositorios aislados, no con las cuentas institucionales reales.
- No incluye cambios SQL ni la activación de las migraciones de fases 2 y 3. La aprobación de la vista previa y el despliegue coordinado siguen siendo necesarios antes de producción.
