export const visibleSections = ["I","III","II","IV","VIII","IX","XIII","XIV"] as const;
const labels: Record<string,string> = {
 I:"I. Elementos para el seguimiento", III:"II. Gobernanza y organización", II:"III. Documentos base",
 IV:"IV. Documentos de planificación y gestión", VIII:"V. Taller de incepción",
 IX:"VI. Monitoreo, reportes y evaluaciones", XIII:"VII. Cierre administrativo y financiero",
 XIV:"VIII. Registro y validación de la ficha"
};
export const visibleSectionLabel = (id:string) => labels[id] || id;
