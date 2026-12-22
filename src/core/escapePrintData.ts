// Preserve numeric and boolean types; escape only text interpolated into HTML.
export function escapePrintData<T>(value: T): T {
  if (typeof value === "string") return value.replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!)) as T;
  if (Array.isArray(value)) return value.map(escapePrintData) as T;
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, v])=>[key,escapePrintData(v)])) as T;
  return value;
}
