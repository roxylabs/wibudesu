import Link from 'next/link';
import { CalendarDays, ArrowLeft } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';

export const revalidate = 60;
const days = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];

export default async function SchedulePage() {
  const supabase = await createClient();
  let schedules = [];
  let unavailable = !supabase;
  if (supabase) {
    const {data,error} = await supabase.from('schedules')
      .select('id,airing_day,airing_time,anime:anime!schedules_anime_id_fkey(id,title,slug,poster_url)')
      .order('airing_time');
    schedules = data || [];
    unavailable = Boolean(error);
  }
  return <div className="app-shell inner-page">
    <div className="page-title-row"><div><span className="section-kicker">JANGAN LEWATKAN</span><h1>Jadwal Tayang</h1><p>Jadwal episode anime terbaru di WIBUDESU.</p></div><span className="page-title-icon"><CalendarDays size={23}/></span></div>
    {unavailable ? <div className="notice-card"><strong>Jadwal belum tersedia</strong><p>Hubungkan Supabase dan jalankan migration terbaru untuk mengaktifkan jadwal tayang.</p></div> : schedules.length ? <div className="schedule-list">{schedules.map(item=><Link className="schedule-row" href={item.anime?.slug?`/anime/${item.anime.slug}`:'/search'} key={item.id}><span className="schedule-day">{days[item.airing_day]||'TBA'}</span><span className="schedule-name">{item.anime?.title||'Anime'}</span><time>{item.airing_time||'TBA'}</time></Link>)}</div> : <div className="empty-state"><div className="empty-icon"><CalendarDays size={22}/></div><h3>Belum ada jadwal tayang</h3><p>Jadwal anime akan muncul setelah ditambahkan oleh admin.</p><Link href="/" className="text-link centered-link"><ArrowLeft size={15}/> Kembali ke Home</Link></div>}
  </div>;
}