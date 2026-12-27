import { createRoot } from "react-dom/client";
import { AuthProvider } from "../src/modules/auth/application/AuthContext";
import { ProjectsProvider } from "../src/modules/projects/application/ProjectsContext";
import { ProjectDetailView } from "../src/modules/projects/presentation/ProjectDetailView";
import { ASL2 } from "../src/modules/projects/infrastructure/asl2";
import "../src/core/styles/main.css";

const project = {
  ...ASL2,
  officialData: {
    ...ASL2.officialData!,
    indicators: [...ASL2.officialData!.indicators, {label:"Área total bajo manejo mejorado (Hectáreas)",target:"—"}],
    indicatorNote:"Nota del cuadro recibido: QA",
  },
  finance: {...ASL2.finance, feeUSD:1211006, feeBreakdownUSD:[1184007,26999], sourceNote:"Total declarado: QA"},
  governance: {...ASL2.governance!, implementingAgencyContacts:[{name:"FAO",contactPerson:"QA A"},{name:"FAO",contactPerson:"QA B"}]},
};
createRoot(document.getElementById("root")!).render(<AuthProvider><ProjectsProvider><ProjectDetailView project={project}/></ProjectsProvider></AuthProvider>);
