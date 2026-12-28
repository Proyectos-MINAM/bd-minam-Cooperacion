/** Display only recorded values. Zero, false and N/A are real information. */
export function hasValue(value: unknown): boolean {
  if (value == null) return false;
  if (typeof value === "string") return !/^(?:\s*|—|–)$/u.test(value.trim());
  if (typeof value === "number") return Number.isFinite(value);
  if (Array.isArray(value)) return value.some(hasValue);
  if (typeof value === "object") return Object.values(value).some(hasValue);
  return true;
}

/** Legacy forms use these strings as initial unregistered narrative/date values. */
export function hasRecorded(value: unknown): boolean {
  return hasValue(value) && !(typeof value === "string" && /^(?:pendiente|sin registrar|sin dato[s]?)$/iu.test(value.trim()));
}

export function visibleValue<T>(value: T): T | "" {
  return hasRecorded(value) ? value : "";
}
