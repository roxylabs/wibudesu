'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search, CalendarDays, Clock3, Bookmark, UserRound, House } from 'lucide-react';

const links = [
  { label:'Home', href:'/', icon:House },
  { label:'Jadwal', href:'/schedule', icon:CalendarDays },
  { label:'Favorit', href:'/favorites', icon:Bookmark },
  { label:'History', href:'/history', icon:Clock3 },
  { label:'Profil', href:'/profile', icon:UserRound },
];

export default function SiteHeader() {
  const pathname = usePathname();
  return <>
    <header className="site-header"><div className="header-inner">
      <Link href="/" className="brand" aria-label="WIBUDESU Home">WIBU<span>DESU</span><i>.</i></Link>
      <nav className="desktop-nav" aria-label="Navigasi utama">{links.map(({label,href})=><Link href={href} key={href} className={pathname===href?'nav-active':''}>{label}</Link>)}</nav>
      <div className="header-actions">
        <Link href="/search" className="icon-button" aria-label="Cari anime"><Search size={19}/></Link>
        <Link href="/login" className="login-button">Masuk</Link>
      </div>
    </div></header>
    <nav className="bottom-nav" aria-label="Navigasi bawah">{links.map(({label,href,icon:Icon})=><Link href={href} key={href} className={pathname===href?'bottom-nav-link active':'bottom-nav-link'}><Icon size={21}/><span>{label}</span></Link>)}</nav>
  </>;
}