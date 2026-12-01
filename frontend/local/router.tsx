/** Compatibilidad exclusiva del build local sin acceso al registro npm.
 * El build normal continúa usando react-router-dom original. */
import React,{createContext,useContext,useEffect,useState,Children,isValidElement,type ReactNode,type AnchorHTMLAttributes} from 'react';
type Location={pathname:string;search:string};
const read=():Location=>{const raw=window.location.hash.slice(1)||'/';const [path,...q]=raw.split('?');return {pathname:path.startsWith('/')?path:'/',search:q.length?'?'+q.join('?'):''};};
const C=createContext<{loc:Location;navigate:(t:string,o?:{replace?:boolean})=>void}>({loc:{pathname:'/',search:''},navigate:()=>{}});
const P=createContext<Record<string,string>>({});
export function HashRouter({children}:{children:ReactNode}){const [loc,setLoc]=useState(read);useEffect(()=>{const f=()=>setLoc(read());window.addEventListener('hashchange',f);return()=>window.removeEventListener('hashchange',f);},[]);const navigate=(to:string,o?:{replace?:boolean})=>{if(o?.replace)window.history.replaceState(null,'','#'+to);else window.location.hash=to;setLoc(read());};return <C.Provider value={{loc,navigate}}>{children}</C.Provider>;}
export const useLocation=()=>useContext(C).loc;
export const useNavigate=()=>useContext(C).navigate;
export const useParams=()=>useContext(P);
export const useSearchParams=()=>[new URLSearchParams(useLocation().search)] as const;
export function Route(_: {path:string;element:ReactNode}){return null;}
export function Routes({children}:{children:ReactNode}){const {pathname}=useLocation();let fallback:ReactNode=null;for(const child of Children.toArray(children)){if(!isValidElement(child))continue;const {path,element}=child.props as {path:string;element:ReactNode};if(path==='*'){fallback=element;continue;}const names:string[]=[];const pattern=path.split('/').map(x=>x.startsWith(':')?(names.push(x.slice(1)),'([^/]+)'):x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('/');const result=pathname.match(new RegExp('^'+pattern+'/?$'));if(result){const params=Object.fromEntries(names.map((n,i)=>[n,decodeURIComponent(result[i+1])]));return <P.Provider value={params}>{element}</P.Provider>;}}return <>{fallback}</>;}
export function Navigate({to,replace}: {to:string;replace?:boolean}){const nav=useNavigate();useEffect(()=>{nav(to,{replace});},[to,replace]);return null;}
type LinkProps=Omit<AnchorHTMLAttributes<HTMLAnchorElement>,'href'|'className'>&{to:string;className?:string|((s:{isActive:boolean})=>string)};
export function Link({to,children,className,onClick,...rest}:LinkProps){const {loc,navigate}=useContext(C);return <a {...rest} href={'#'+to} className={typeof className==='function'?className({isActive:loc.pathname===to}):className} onClick={e=>{onClick?.(e);if(!e.defaultPrevented&&e.button===0&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){e.preventDefault();navigate(to);}}}>{children}</a>;}
export function NavLink(p:LinkProps){return <Link {...p}/>;}
