import { StrictMode, Component, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'

const root = createRoot(document.getElementById('root')!)
function StartupError(){return <main role="alert" style={{maxWidth:640,margin:"64px auto",padding:24}}><h1>No se pudo iniciar la plataforma</h1><p>Revise la configuración o vuelva a cargar la página. Si el problema persiste, contacte al administrador.</p><button className="btn btn-primary" onClick={()=>location.reload()}>Reintentar</button></main>}
class AppBoundary extends Component<{children:ReactNode},{failed:boolean}>{
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true};}
 render(){return this.state.failed?<StartupError/>:this.props.children;}
}
import('./App.tsx').then(({default:App})=>root.render(<StrictMode><AppBoundary><App/></AppBoundary></StrictMode>)).catch(error=>{console.error("Error al iniciar la plataforma",error);root.render(<StartupError/>);});
