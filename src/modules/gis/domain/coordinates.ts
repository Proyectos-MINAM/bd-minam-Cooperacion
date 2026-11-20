export const PERU_CENTER: [number, number] = [-9.19, -75.0152];
export const DEFAULT_ZOOM = 5;

export const DEPARTMENT_COORDS: Record<string, [number, number]> = {
  Amazonas: [-6.2317, -77.8690],
  Áncash: [-9.5278, -77.5278],
  Apurímac: [-13.6339, -72.8814],
  Arequipa: [-16.4090, -71.5375],
  Ayacucho: [-13.1588, -74.2239],
  Cajamarca: [-7.1617, -78.5128],
  Callao: [-12.0566, -77.1181],
  Cusco: [-13.5319, -71.9675],
  Huancavelica: [-12.7864, -74.9757],
  Huánuco: [-9.9306, -76.2422],
  Ica: [-14.0678, -75.7286],
  Junín: [-12.0651, -75.2049],
  "La Libertad": [-8.1091, -79.0288],
  Lambayeque: [-6.7714, -79.8409],
  Lima: [-12.0464, -77.0428],
  Loreto: [-3.7491, -73.2538],
  "Madre de Dios": [-12.5933, -69.1891],
  Moquegua: [-17.1983, -70.9357],
  Pasco: [-10.6675, -76.2561],
  Piura: [-5.1945, -80.6328],
  Puno: [-15.8422, -70.0199],
  "San Martín": [-6.4853, -76.3686],
  Tacna: [-18.0146, -70.2536],
  Tumbes: [-3.5669, -80.4515],
  Ucayali: [-8.3791, -74.5539],
  Multiregional: [-9.19, -75.0152],
};

export const DEPARTMENTS_LIST = Object.keys(DEPARTMENT_COORDS).filter(
  (d) => d !== "Multiregional"
).sort();

export const GEF_FOCAL_AREAS = [
  "Biodiversidad",
  "Cambio climático",
  "Degradación de tierras",
  "Aguas internacionales",
  "Productos químicos y desechos",
];

export const COOPERATING_AGENCIES = [
  "PNUD",
  "CAF",
  "BID",
  "Banco Mundial",
  "GIZ",
];
