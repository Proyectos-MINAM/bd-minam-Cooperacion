# Fases 2 y 3 — procedimiento de publicación

Los scripts `phase2_audit_and_permissions.sql` y `phase3_document_integrity.sql` se aplican **en ese orden**, después de las migraciones existentes. Cada script usa una transacción. No son scripts de carga de datos de proyectos.

La vista previa comparte los datos reales con producción. No ejecutar estos scripts allí mientras siga activo el cliente anterior: el servidor normaliza las nuevas entradas de bitácora y el cliente nuevo debe conservar la respuesta completa de guardado. Coordinar ventana de actualización, copia de seguridad de esquema y datos, revisión de las políticas existentes, migración y despliegue de la nueva versión. Si hay que revertir la UI, mantener compatible la revisión de bitácora o revertir primero sus disparadores, sin borrar el historial existente.

Verificar permisos con cuentas de prueba (público, lector, editor sin reportería, editor autorizado, administrador), acceso a la ficha técnica, seguimiento, contrataciones y reportería. Probar registro de evidencia privada, publicación pública, sustitución, recuperación de errores, reintento, y guardado concurrente. No editar el proyecto real como prueba. Revisar los resultados de `tests/phase23-db.sql` en PostgreSQL desechable y `node --experimental-strip-types --test tests/*.test.mjs`.

Los archivos registrados antes de fallar un guardado de ficha se conservan y pueden vincularse/reintentarse. Para un objeto subido sin metadatos confirmados, conservar el identificador de la incidencia, reconciliar almacenamiento y catálogo mediante un administrador, y no borrar objetos automáticamente mientras haya operaciones concurrentes. La validación de contenido en el navegador no sustituye un análisis antivirus del lado servidor.
