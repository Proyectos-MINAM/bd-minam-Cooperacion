# Seguimiento trimestral — matrices financiera y física

Referencia: DGDB_ASL2_4to trimestre 2024 23.01.25.xlsx, fichas 1 y 2. El archivo se emplea exclusivamente como formato; no se cargan sus cifras históricas.

- Nivel 2, sección IX: B — Ejecución financiera trimestral; C — Ejecución física y logros obtenidos.
- `execution_records.record.monitoring.financialExecution` es un arreglo de ejercicios con identificador estable, año calendario, lista correlativa de trimestres y filas financieras por componente/producto/PMC. `physical` contiene metas programadas, reprogramadas y ejecutadas, y logros e indicadores por trimestre.
- El primer ejercicio se inicializa con el año de inicio registrado del proyecto (si existe), sus componentes y PMC; todos los importes y metas son nulos. Un trimestre nuevo amplía ambas matrices. Un año nuevo mantiene las etiquetas de componentes, pero no copia importes ni metas.
- Todos los valores son números o null; cero significa cero reportado. Los totales incompletos permanecen sin calcular. Los porcentajes usan la suma de ejecuciones y el presupuesto modificado, si existe, o el inicial. El cuarto trimestre permite completar explícitamente el presupuesto con el saldo anual menos la ejecución de los tres trimestres anteriores.
- Las evidencias por ejercicio y componente conservan claves estables y se cargan en almacenamiento privado con el mecanismo del nivel 2. Los reportes precedentes siguen en sus campos originales y se muestran en un desplegable histórico.
- La persistencia usa el registro de ejecución existente, su revisión optimista y auditoría. No se necesita migración destructiva ni se ha modificado ninguna fila de producción. Los registros anteriores adquieren la estructura al leer y solo se persiste al guardar.
- La reportaría de nivel 3 queda fuera de este cambio. Puede consumir los registros por proyecto, ejercicio, trimestre y componente, aplicar los mismos cálculos y respetar el acceso institucional. Antes de implementarla definir permisos, filtros, indicadores y criterios de agrupación.

Pruebas: `npm run build`, `node --test tests/*.test.mjs`, `node tests/quarterly-browser.mjs`. La última usa un fixture aislado con el editor real y persistencia de prueba; no modifica Supabase.
