# Reportería de cooperación

- Vista transversal en Gestión Institucional, 29 columnas en el orden solicitado, filtro por ejercicio/entidad/búsqueda, consolidado y gráfico trimestral, exportación CSV compatible con Excel.
- Identificación y financiamiento del proyecto provienen de la ficha técnica; ejecución, presupuesto anual y acumulado de la matriz de seguimiento (no se copia el importe anual a otra tabla).
- El porcentaje acumulado se calcula con el presupuesto total del proyecto, según confirmación del usuario. La fecha de corte del acumulado se muestra sin recalcular ni sumar períodos que podrían solaparse. El porcentaje anual utiliza presupuesto anual modificado cuando existe, o inicial en caso contrario. Las celdas no registradas quedan vacías; los totales de cartera indican cobertura.
- Datos complementarios (nombre corto, asignación MINAM, fuentes, ejecutor en campo, presupuesto de entidad, fecha operativa y extensiones) se conservan en `cooperation_reporting_details`, con revisión y autor de actualización. No se deducen fechas de operación ni presupuesto exclusivo de MINAM de convenios o cofinanciamiento.
- Acceso específico a través de `cooperation_reporting_access`: administrador y usuarios institucionales autorizados, sin ampliar sus permisos sobre otras fichas. RLS protege ambas tablas; no se conceden permisos anónimos.
- Validación: `node --experimental-strip-types --test tests/reporting.test.mjs tests/financialExecution.test.mjs`; `node tests/reporting-browser.mjs` (repositorio aislado, sin modificar la producción).
