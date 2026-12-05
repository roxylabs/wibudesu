'use client';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {useEffect,useState} from 'react';
import {Search,CalendarDays,Clock3,Bookmark,UserRound,House,ShieldCheck} from 'lucide-react';
import {createClient} from '@/lib/supabase/client';

const links=[{label:'Home',href:'/',icon:House},{label:'Jadwal',href:'/schedule',icon:CalendarDays},{label:'Favorit',href:'/favorites',icon:Bookmark},{label:'History',href:'/history',icon:Clock3},{label:'Profil',href:'/profile',icon:UserRound}];
export default function SiteHeader({initialAuthenticated=false}){
 const pathname=usePathname();
 const [authenticated,setAuthenticated]=useState(initialAuthenticated);
 const [isStaff,setIsStaff]=useState(false);
 useEffect(()=>{
  const supabase=createClient();if(!supabase)return;
  let alive=true;
  async function syncSession(){
   const {data:{user}}=await supabase.auth.getUser();
   if(!alive)return;
   setAuthenticated(Boolean(user));
   if(!user){setIsStaff(false);return;}
   const {data:profile}=await supabase.from('profiles').select('role').eq('id',user.id).maybeSingle();
   if(alive)setIsStaff(['admin','owner'].includes(profile?.role));
  }
  syncSession();
  const {data:{subscription}}=supabase.auth.onAuthStateChange(()=>{syncSession();});
  return ()=>{alive=false;subscription.unsubscribe();};
 },[]);
 const active=(href)=>href==='/'?pathname==='/':pathname===href||pathname.startsWith(href+'/');
 return <>
  <header className="site-header"><div className="header-inner">
   <Link href="/" className="brand" aria-label="WIBUDESU Home">WIBU<span>DESU</span><i>.</i></Link>
   <nav className="desktop-nav" aria-label="Navigasi utama">{links.map(({label,href})=><Link href={href} key={href} className={active(href)?'nav-active':''}>{label}</Link>)}</nav>
   <div className="header-actions"><Link href="/search" className="icon-button" aria-label="Cari anime"><Search size={19}/></Link>{isStaff&&<Link href="/admin" className="login-button admin-nav-button"><ShieldCheck size={15}/> Studio</Link>}<Link href={authenticated?'/profile':'/login'} className="login-button">{authenticated?'Profil':'Masuk'}</Link></div>
  </div></header>
  <nav className="bottom-nav" aria-label="Navigasi bawah">{links.map(({label,href,icon:Icon})=><Link href={href} key={href} className={active(href)?'bottom-nav-link active':'bottom-nav-link'}><Icon size={21}/><span>{label}</span></Link>)}</nav>
 </>;
}
