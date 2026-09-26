import { useEffect, useRef, type ReactNode } from 'react';
import { ClerkProvider, SignIn, SignUp, Show, useClerk } from '@clerk/react';
import { publishableKeyFromHost } from '@clerk/react/internal';
import { shadcn } from '@clerk/themes';
import { QueryClient, QueryClientProvider, useQueryClient } from '@tanstack/react-query';
import { Switch, Route, Redirect, Link, useLocation, Router as WouterRouter } from 'wouter';
import { Toaster } from 'sonner';
import { ErrorBoundary } from '@/components/error-boundary';
import { HomePage } from '@/pages/home';
import { DashboardPage } from '@/pages/dashboard';
import { RecordsPage } from '@/pages/records-page';
import { ReportsPage, AssistantPage, AuditPage, SettingsPage } from '@/pages/other-pages';
import { Shell } from '@/components/griffo-shell';
import type { Resource } from '@workspace/api-client-react';
import '@/app.css';

const clerkPubKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");
function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}
if (!clerkPubKey) {
  throw new Error('Missing VITE_CLERK_PUBLISHABLE_KEY in .env file');
}
const queryClient = new QueryClient({defaultOptions:{queries:{retry:1,staleTime:30000}}});
const clerkAppearance = {
  theme: shadcn, cssLayerName:'clerk',
  options:{logoPlacement:'inside' as const,logoLinkUrl:basePath||'/',logoImageUrl:`${window.location.origin}${basePath}/logo.svg`},
  variables:{colorPrimary:'#df603c',colorForeground:'#182f35',colorMutedForeground:'#637577',colorDanger:'#bc493e',colorBackground:'#fbf8f1',colorInput:'#f4f0e8',colorInputForeground:'#182f35',colorNeutral:'#d8d4c8',fontFamily:'DM Sans, sans-serif',borderRadius:'9px'},
  elements:{rootBox:'w-full flex justify-center',cardBox:'bg-[#fbf8f1] rounded-xl w-[440px] max-w-full overflow-hidden border border-[#ddd7ca] shadow-xl',card:'!shadow-none !border-0 !bg-transparent !rounded-none',footer:'!shadow-none !border-0 !bg-transparent !rounded-none',headerTitle:'text-[#182f35] font-bold',headerSubtitle:'text-[#637577]',socialButtonsBlockButtonText:'text-[#182f35]',formFieldLabel:'text-[#182f35]',footerActionLink:'text-[#c75132] font-semibold',footerActionText:'text-[#637577]',dividerText:'text-[#637577]',identityPreviewEditButton:'text-[#c75132]',formFieldSuccessText:'text-[#356e58]',alertText:'text-[#9f4239]',logoBox:'mb-4',logoImage:'h-12 w-auto',socialButtonsBlockButton:'border-[#d8d4c8] bg-[#fbf8f1]',formButtonPrimary:'bg-[#df603c] text-[#fffaf3] hover:bg-[#bb4c30]',formFieldInput:'border-[#d8d4c8] bg-[#f4f0e8] text-[#182f35]',footerAction:'bg-transparent',dividerLine:'bg-[#d8d4c8]',alert:'bg-[#f8e5de]',otpCodeFieldInput:'text-[#182f35] bg-[#f4f0e8]',formFieldRow:'text-[#182f35]',main:'text-[#182f35]'}
};
function AuthPage({kind}: {kind:'in'|'up'}) { return <div className="auth-page"><div className="auth-brand"><span>GRIFFO / ACESSO SEGURO</span><h1 className="display">Sua operação<br/><em>começa aqui.</em></h1><p>Gestão elétrica com visão de negócio.</p></div><div className="auth-card"><div className="auth-caption">AMBIENTE DE DEMONSTRAÇÃO / CONTA {kind==='in'?'EXISTENTE':'NOVA'}</div>{kind==='in'?<SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`}/>:<SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`}/>}</div></div>; }
function HomeRedirect(){return <><Show when="signed-in"><Redirect to="/app"/></Show><Show when="signed-out"><HomePage/></Show></>;}
function Protected({children}: {children:ReactNode}) {return <><Show when="signed-in">{children}</Show><Show when="signed-out"><Redirect to="/"/></Show></>;}
function ClerkQueryClientCacheInvalidator(){
  const {addListener}=useClerk();
  const client=useQueryClient();
  const prevUserIdRef=useRef<string|null|undefined>(undefined);
  useEffect(()=>{const unsubscribe=addListener(({user})=>{const id=user?.id??null;if(prevUserIdRef.current!==undefined&&prevUserIdRef.current!==id)client.clear();prevUserIdRef.current=id;});return unsubscribe;},[addListener,client]);
  return null;
}
function NotFound(){return <Shell title="Página não encontrada" eyebrow="ERRO / 404" description="Este caminho não faz parte da operação."><div className="not-found-panel"><span className="display">404</span><p>Volte ao painel para encontrar o que precisa.</p><Link href="/app" className="btn btn-primary" data-testid="link-back-dashboard">Voltar ao painel</Link></div></Shell>;}
function RoutedErrorBoundary({children}:{children:ReactNode}) {const [location]=useLocation();return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;}
function Router(){
  const [,setLocation]=useLocation();
  const routes:[string,Resource][]=[['/app/vehicles','vehicles'],['/app/customers','customers'],['/app/contracts','contracts'],['/app/finance','charges'],['/app/maintenance','maintenance'],['/app/fines','fines'],['/app/tasks','tasks']];
  return <ClerkProvider publishableKey={clerkPubKey} proxyUrl={clerkProxyUrl} appearance={clerkAppearance} signInUrl={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} localization={{signIn:{start:{title:'Bem-vindo de volta',subtitle:'Acesse sua central de operações'}},signUp:{start:{title:'Crie sua conta',subtitle:'Comece a operar com clareza'}}}} routerPush={to=>setLocation(stripBase(to))} routerReplace={to=>setLocation(stripBase(to),{replace:true})}>
    <QueryClientProvider client={queryClient}><ClerkQueryClientCacheInvalidator/><RoutedErrorBoundary><Switch>
      <Route path="/" component={HomeRedirect}/>
      <Route path="/sign-in/*?">{()=> <AuthPage kind="in"/>}</Route>
      <Route path="/sign-up/*?">{()=> <AuthPage kind="up"/>}</Route>
      <Route path="/app">{()=> <Protected><DashboardPage/></Protected>}</Route>
      {routes.map(([path,resource])=><Route key={path} path={path}>{()=> <Protected><RecordsPage resource={resource}/></Protected>}</Route>)}
      <Route path="/app/reports">{()=> <Protected><ReportsPage/></Protected>}</Route>
      <Route path="/app/assistant">{()=> <Protected><AssistantPage/></Protected>}</Route>
      <Route path="/app/audit">{()=> <Protected><AuditPage/></Protected>}</Route>
      <Route path="/app/settings">{()=> <Protected><SettingsPage/></Protected>}</Route>
      <Route>{()=> <Protected><NotFound/></Protected>}</Route>
    </Switch></RoutedErrorBoundary><Toaster richColors position="bottom-right"/></QueryClientProvider>
  </ClerkProvider>;
}
function App(){return <WouterRouter base={basePath}><Router/></WouterRouter>;}
export default App;