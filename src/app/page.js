import Link from 'next/link';
import { ArrowRight, Play, Crown, Search, Sparkles, Clock3 } from 'lucide-react';
import AnimeCard from '@/components/anime-card';
import { createClient } from '@/lib/supabase/server';

export const revalidate = 60;

async function getHomeData() {
  const supabase = await createClient();
  if (!supabase) return { anime: [], configured: false, error: false };
  const { data, error } = await supabase.from('anime')
    .select('id,title,slug,poster_url,status,release_year,type')
    .eq('visibility', 'public').order('created_at', { ascending: false }).limit(12);
  return { anime: data || [], configured: true, error: Boolean(error) };
}

const features = [
  ['PILIHAN WIBUDESU', 'Temukan anime favoritmu', 'Mulai petualangan baru hari ini.', 'feature-one'],
  ['ANIME COLLECTION', 'Cerita seru menantimu', 'Jelajahi koleksi anime pilihan.', 'feature-two'],
  ['YOUR ANIME SPACE', 'Lanjutkan duniamu', 'Simpan progres dan lanjutkan kapan saja.', 'feature-three'],
];

export default async function HomePage() {
  const result = await getHomeData();
  return <div className="app-shell">
    <div className="home-topline">
      <div className="welcome-block"><span className="eyebrow"><Sparkles size={13}/> ANIME STREAMING</span><h1>Halo, <span>Wibu!</span></h1><p>Temukan tontonan seru hari ini.</p></div>
      <Link href="/login" className="profile-chip"><span className="avatar-placeholder">W</span><span>Masuk</span></Link>
    </div>
    <div className="quick-search-row">
      <Link href="/search" className="search-field"><Search size={19}/><span>Cari anime di sini</span></Link>
      <Link href="/genre" className="quick-action"><Sparkles size={18}/><span>Genre</span></Link>
    </div>
    <section className="feature-grid" aria-label="Sorotan WIBUDESU">
      {features.map(([label,title,subtitle,tone],i)=><article className={`feature-card ${tone}`} key={label}>
        <div className="feature-art" aria-hidden="true"><span>W</span><i>✦</i><b>0{i+1}</b></div>
        <div className="feature-copy"><span>{label}</span><h2>{title}</h2><p>{subtitle}</p><Link href="/search" className="feature-button"><Play size={15} fill="currentColor"/> Jelajahi Anime</Link></div>
      </article>)}
    </section>
    <div className="feature-dots" aria-hidden="true"><i/><i/><i/></div>
    <Link href="/premium" className="premium-banner"><span className="premium-icon"><Crown size={18} fill="currentColor"/> Premium</span><span>Nikmati pengalaman Wibu Sepuh</span><ArrowRight size={19}/></Link>
    <section className="section-block">
      <div className="section-heading"><div><span className="section-kicker">UPDATE TERBARU</span><h2>Anime terbaru</h2></div><Link href="/search" className="text-link">Lihat semua <ArrowRight size={15}/></Link></div>
      {!result.configured ? <div className="notice-card"><strong>Database belum terhubung</strong><p>Tambahkan URL dan anon key Supabase di environment Vercel, lalu jalankan migration database.</p></div> : result.error ? <div className="notice-card"><strong>Gagal memuat anime</strong><p>Periksa koneksi Supabase. Muat ulang halaman setelah koneksi pulih.</p></div> : result.anime.length ? <div className="anime-grid">{result.anime.map(anime=><AnimeCard anime={anime} key={anime.id}/>)}</div> : <div className="empty-state"><div className="empty-icon"><Play size={20}/></div><h3>Belum ada anime</h3><p>Anime yang diunggah admin akan tampil di bagian ini.</p></div>}
    </section>
    <section className="section-block compact-section">
      <div className="section-heading"><div><span className="section-kicker">JANGAN SAMPAI TERLEWAT</span><h2>Jadwal tayang</h2></div><Link href="/schedule" className="text-link">Lihat jadwal <ArrowRight size={15}/></Link></div>
      <Link href="/schedule" className="schedule-teaser"><span className="schedule-icon"><Clock3 size={20}/></span><span><strong>Cek jadwal episode terbaru</strong><small>Temukan update anime berdasarkan hari tayang.</small></span><ArrowRight size={18}/></Link>
    </section>
  </div>;
}