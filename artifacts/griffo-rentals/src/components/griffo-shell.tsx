import { useState, type ReactNode } from 'react';
import { Link, useLocation } from 'wouter';
import { useClerk, useUser } from '@clerk/react';
import { useGetSession } from '@workspace/api-client-react';
import { LayoutDashboard, CarFront, UsersRound, FileText, Wallet, Wrench, ReceiptText, ListTodo, ChartNoAxesCombined, Sparkles, History, Settings2, Menu, X, ArrowUpRight, LogOut, ChevronDown } from 'lucide-react';

const groups = [
  {label:'VISÃO GERAL',items:[['/app','Painel',LayoutDashboard],['/app/vehicles','Frota',CarFront],['/app/customers','Clientes',UsersRound],['/app/contracts','Contratos',FileText]]},
  {label:'OPERAÇÃO',items:[['/app/finance','Financeiro',Wallet],['/app/maintenance','Manutenção',Wrench],['/app/fines','Multas',ReceiptText],['/app/tasks','Tarefas',ListTodo]]},
  {label:'INTELIGÊNCIA',items:[['/app/reports','Relatórios',ChartNoAxesCombined],['/app/assistant','Assistente',Sparkles],['/app/audit','Auditoria',History],['/app/settings','Configurações',Settings2]]}
] as const;
const roleNames: Record<string,string> = {administrador:'Administrador',financeiro:'Financeiro',operacoes:'Operações',atendimento:'Atendimento'};

export function Logo({light=false}: {light?:boolean}) {
  return <span className={`brand ${light?'brand-light':''}`}><span className="brand-mark"><i/><i/></span><span className="display brand-name">griffo<span className="brand-dot">.</span><small>RENTALS</small></span></span>;
}
export function Shell({children,title,eyebrow,description,action}: {children:ReactNode;title:string;eyebrow:string;description?:string;action?:ReactNode}) {
  const [open,setOpen] = useState(false);
  const [location] = useLocation();
  const {signOut} = useClerk();
  const {user} = useUser();
  const session = useGetSession();
  const logout = () => signOut({redirectUrl:import.meta.env.BASE_URL || '/'});
  return <div className="app-frame">
    {open && <button aria-label="Fechar menu" className="mobile-scrim" onClick={()=>setOpen(false)} data-testid="button-close-menu-overlay"/>}
    <aside className={`sidebar ${open?'sidebar-open':''}`}>
      <div className="sidebar-top"><Link href="/app" onClick={()=>setOpen(false)} data-testid="link-brand"><Logo light/></Link><button className="mobile-close" onClick={()=>setOpen(false)} aria-label="Fechar menu" data-testid="button-close-menu"><X size={20}/></button></div>
      <div className="sidebar-context"><span className="pulse-dot"/> CENTRAL DE OPERAÇÕES <span className="context-number">01 / 01</span></div>
      <nav className="sidebar-nav">{groups.map(group=><div className="nav-group" key={group.label}><p>{group.label}</p>{group.items.map(([path,label,Icon])=><Link key={path} href={path} onClick={()=>setOpen(false)} className={`nav-link ${location===path?'nav-active':''}`} data-testid={`link-nav-${path.replace(/\W/g,'-')}`}><Icon size={17} strokeWidth={1.85}/><span>{label}</span>{location===path&&<span className="nav-indicator"/>}</Link>)}</div>)}</nav>
      <div className="sidebar-bottom"><div className="sidebar-demo"><span className="demo-mini">DEMONSTRAÇÃO</span><p>Ambiente de exploração. Nenhum pagamento ou rastreamento real.</p></div><button className="profile" onClick={logout} title="Sair da conta" data-testid="button-sign-out"><span className="avatar">{user?.firstName?.[0] || user?.primaryEmailAddress?.emailAddress?.[0]?.toUpperCase() || 'G'}</span><span className="profile-copy"><strong>{user?.fullName || user?.primaryEmailAddress?.emailAddress || 'Conta Griffo'}</strong><small>{session.data ? roleNames[session.data.role] : 'Carregando perfil'}</small></span><LogOut size={16}/></button></div>
    </aside>
    <div className="workspace">
      <header className="topbar"><div className="topbar-left"><button className="menu-trigger" onClick={()=>setOpen(true)} aria-label="Abrir menu" data-testid="button-open-menu"><Menu size={21}/></button><span className="topbar-product">GRIFFO / OPERAÇÕES</span><span className="topbar-separator">/</span><span className="topbar-current">{title}</span></div><div className="topbar-right"><span className="live-pill"><span className="pulse-dot"/> AMBIENTE DEMO</span><span className="topbar-date">{new Intl.DateTimeFormat('pt-BR',{day:'2-digit',month:'long',year:'numeric'}).format(new Date())}</span><ChevronDown size={14}/></div></header>
      <main className="page-content"><div className="page-heading"><div><div className="eyebrow"><span className="eyebrow-line"/>{eyebrow}</div><h1 className="display">{title}<span className="heading-period">.</span></h1>{description&&<p>{description}</p>}</div>{action&&<div className="heading-action">{action}</div>}</div>{children}<footer className="app-footer"><span>GRIFFO RENTALS / CENTRAL DE OPERAÇÕES</span><span>DADOS DE DEMONSTRAÇÃO · NÃO REPRESENTAM OPERAÇÕES REAIS</span></footer></main>
    </div>
  </div>;
}
export function SectionTitle({number,title,aside}: {number:string;title:string;aside?:ReactNode}) { return <div className="section-title"><div><span>{number}</span><h2 className="display">{title}</h2></div>{aside}</div>; }
export function StatePanel({kind='empty',title,description,onRetry}: {kind?:'empty'|'error'|'loading';title?:string;description?:string;onRetry?:()=>void}) {
  if(kind==='loading') return <div className="state-panel skeleton-wrap" data-testid="status-loading"><div className="skeleton skeleton-title"/><div className="skeleton skeleton-line"/><div className="skeleton skeleton-line"/><div className="skeleton skeleton-line"/></div>;
  return <div className="state-panel" data-testid={`status-${kind}`}><span className="state-symbol">{kind==='error'?'!':'+'}</span><h3 className="display">{title || (kind==='error'?'Não foi possível carregar.':'Nada por aqui ainda.')}</h3><p>{description || (kind==='error'?'Confira a conexão e tente novamente.':'Os registros aparecerão aqui quando forem adicionados.')}</p>{onRetry&&<button className="btn btn-outline" onClick={onRetry} data-testid="button-retry">Tentar novamente <ArrowUpRight size={15}/></button>}</div>;
}