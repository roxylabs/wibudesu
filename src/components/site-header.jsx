import Link from 'next/link';
import { Search, Menu } from 'lucide-react';

const links = [
  ['Home', '/'], ['Jadwal', '/schedule'], ['Genre', '/genre'], ['Favorit', '/favorites']
];

export default function SiteHeader() {
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" className="brand" aria-label="WIBUDESU Home">WIBU<span>DESU</span><i>.</i></Link>
        <nav className="desktop-nav" aria-label="Navigasi utama">
          {links.map(([label, href]) => <Link href={href} key={href}>{label}</Link>)}
        </nav>
        <div className="header-actions">
          <Link href="/search" className="icon-button" aria-label="Cari anime"><Search size={19}/></Link>
          <Link href="/login" className="login-button">Masuk</Link>
          <details className="mobile-menu-wrap"><summary className="icon-button mobile-menu" aria-label="Buka menu"><Menu size={21}/></summary><nav className="mobile-nav" aria-label="Navigasi mobile">{links.map(([label, href]) => <Link href={href} key={href}>{label}</Link>)}<Link href="/profile">Profil</Link></nav></details>
        </div>
      </div>
    </header>
  );
}
