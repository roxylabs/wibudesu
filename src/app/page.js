import Link from 'next/link';
import { Play, ArrowRight, Sparkles } from 'lucide-react';
import AnimeCard from '@/components/anime-card';
import { createClient } from '@/lib/supabase/server';

export const revalidate = 60;

async function getLatestAnime() {
  const supabase = await createClient();
  if (!supabase) return { data: [], configured: false };
  const { data, error } = await supabase
    .from('anime')
    .select('id,title,slug,poster_url,status,release_year,type')
    .eq('visibility', 'public')
    .order('created_at', { ascending: false })
    .limit(12);
  if (error) return { data: [], configured: true, error: true };
  return { data: data || [], configured: true };
}

export default async function HomePage() {
  const result = await getLatestAnime();
  return (
    <div className="page-shell">
      <section className="hero">
        <div className="hero-content">
          <div className="eyebrow"><Sparkles size={14}/> ANIME STREAMING PLATFORM</div>
          <h1>Dunia anime,<br/><span>dalam satu tempat.</span></h1>
          <p>Temukan cerita baru, ikuti episode terbaru, dan lanjutkan petualangan anime favoritmu.</p>
          <div className="hero-actions"><Link href="/search" className="primary-button"><Play size={16} fill="currentColor"/> Jelajahi Anime</Link><Link href="/schedule" className="secondary-button">Jadwal Tayang <ArrowRight size={16}/></Link></div>
        </div>
        <div className="hero-art" aria-hidden="true"><div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/><div className="hero-monogram">W<span>.</span></div><div className="hero-caption">YOUR ANIME<br/>YOUR WORLD</div></div>
      </section>

      <section className="section-block">
        <div className="section-heading"><div><span className="section-kicker">KOLEKSI WIBUDESU</span><h2>Anime terbaru</h2></div><Link href="/search" className="text-link">Lihat semua <ArrowRight size={15}/></Link></div>
        {!result.configured ? <div className="notice-card"><strong>Database belum dikonfigurasi</strong><p>Tambahkan kredensial Supabase pada file .env.local, lalu jalankan migration yang tersedia.</p></div> : result.error ? <div className="notice-card"><strong>Belum bisa memuat anime</strong><p>Periksa koneksi Supabase dan konfigurasi tabel, lalu coba lagi.</p></div> : result.data.length ? <div className="anime-grid">{result.data.map(anime => <AnimeCard anime={anime} key={anime.id}/>)}</div> : <div className="empty-state"><div className="empty-icon">✦</div><h3>Belum ada anime</h3><p>Anime yang ditambahkan admin akan muncul di sini.</p></div>}
      </section>
    </div>
  );
}
