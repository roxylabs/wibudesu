import Link from 'next/link';
import { ArrowLeft, Sparkles } from 'lucide-react';

const labels = {
  favorites: 'Favorit', history: 'Riwayat Tontonan', profile: 'Profil',
  genre: 'Genre Anime', search: 'Cari Anime', login: 'Masuk',
  premium: 'Wibu Sepuh',
};

export default async function SectionPlaceholder({ params }) {
  const { section } = await params;
  const title = labels[section] || 'Halaman';
  return <div className="app-shell inner-page">
    <div className="page-title-row"><div><span className="section-kicker">WIBUDESU</span><h1>{title}</h1><p>Bagian ini sedang disiapkan dan akan dihubungkan ke akun serta database.</p></div><span className="page-title-icon"><Sparkles size={22}/></span></div>
    <div className="empty-state"><div className="empty-icon"><Sparkles size={21}/></div><h3>{title} segera hadir</h3><p>Fondasi halaman sudah tersedia. Fitur lengkapnya akan diaktifkan pada tahap pengembangan berikutnya.</p><Link href="/" className="text-link centered-link"><ArrowLeft size={15}/> Kembali ke Home</Link></div>
  </div>;
}