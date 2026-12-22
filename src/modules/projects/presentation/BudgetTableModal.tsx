import type {Project} from "../domain/Project";
import {ProposalBudgetView} from "./ProposalBudgetView";
import {X} from "lucide-react";

export function BudgetTableModal({project,isOpen,onClose}:{project:Project;isOpen:boolean;onClose:()=>void}){
 if(!isOpen)return null;
 return <div className="modal-overlay" onClick={onClose}><div className="modal-content" style={{maxWidth:920,width:"95%"}} onClick={e=>e.stopPropagation()}><div className="modal-header"><h3>Presupuesto del proyecto</h3><button className="preview-close-btn" aria-label="Cerrar" onClick={onClose}><X size={18}/></button></div><ProposalBudgetView project={project} onBack={onClose}/></div></div>;
}
