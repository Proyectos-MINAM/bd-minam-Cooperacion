/** Un proyecto de N años tiene N-1 PIR anuales y un informe final. */
export function createPirPeriods(startYear: number, durationYears: number) {
  if (!Number.isInteger(startYear) || startYear < 1900 || startYear > 2200) throw new RangeError("Año de inicio inválido");
  if (!Number.isInteger(durationYears) || durationYears < 1 || durationYears > 30) throw new RangeError("Duración del proyecto inválida");
  return Array.from({ length: durationYears }, (_, index) => ({
    label: index === durationYears - 1
      ? `Informe final (${startYear + index})`
      : `PIR ${index + 1} · Julio ${startYear + index - 1} – Junio ${startYear + index}`,
    date: "Pendiente",
    summary: "Pendiente de presentación",
  }));
}
