import Link from 'next/link';
import { Search, CalendarDays, Clock3, Bookmark, UserRound, Menu, House } from 'lucide-react';

const links = [
  { label:'Home', href:'/', icon:House },
  { label:'Jadwal', href:'/schedule', icon:CalendarDays },
  { label:'Favorit', href:'/favorites', icon:Bookmark },
  { label:'History', href:'/history', icon:Clock3 },
  { label:'Profil', href:'/profile', icon:UserRound },
];

export default function SiteHeader() {
  return <>
    <header className="site-header"><div className="header-inner">
      <Link href="/" className="brand" aria-label="WIBUDESU Home">WIBU<span>DESU</span><i>.</i></Link>
      <nav className="desktop-nav" aria-label="Navigasi utama">{links.slice(0,3).map(({label,href})=><Link href={href} key={href}>{label}</Link>)}</nav>
      <div className="header-actions">
        <Link href="/search" className="icon-button" aria-label="Cari anime"><Search size={19}/></Link>
        <Link href="/login" className="login-button">Masuk</Link>
        <details className="mobile-menu-wrap"><summary className="icon-button mobile-menu" aria-label="Buka menu"><Menu size={21}/></summary>
          <nav className="mobile-nav" aria-label="Menu tambahan">{links.map(({label,href})=><Link href={href} key={href}>{label}</Link>)}<Link href="/genre">Genre</Link></nav>
        </details>
      </div>
    </div></header>
    <nav className="bottom-nav" aria-label="Navigasi bawah">{links.map(({label,href,icon:Icon},i)=><Link href={href} key={href} className={i===0?'bottom-nav-link active':'bottom-nav-link'}><Icon size={21}/><span>{label}</span></Link>)}</nav>
  </>;
}