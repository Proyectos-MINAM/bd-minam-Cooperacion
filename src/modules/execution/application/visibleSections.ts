export const visibleSections = ["I","III","II","IV","VIII","IX","X","XI","XII","XIII","Alertas","XIV"] as const;
const labels: Record<string,string> = {
 I:"I. Elementos para el seguimiento", III:"II. Gobernanza", II:"III. Documentos base",
 IV:"IV. Documentos de planificación y gestión", VIII:"V. Hitos del proyecto",
 IX:"VI. Monitoreo, reportes y evaluaciones", X:"VII. Comunicaciones e identidad visual",
 XI:"VIII. Gestión de riesgos", XII:"IX. Gestión del conocimiento", XIII:"X. Cierre del proyecto",
 Alertas:"XI. Alertas o asuntos pendientes", XIV:"XII. Registro y validación de la ficha"
};
export const visibleSectionLabel = (id:string) => labels[id] || id;
