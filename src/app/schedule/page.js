import Link from 'next/link';
import {CalendarDays,ArrowLeft} from 'lucide-react';
import {createClient} from '@/lib/supabase/server';
export const dynamic='force-dynamic';
const days=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
export default async function SchedulePage(){
 const supabase=await createClient();let schedules=[],unavailable=!supabase;
 if(supabase){const {data,error}=await supabase.from('schedules').select('id,airing_day,airing_time,anime:anime!schedules_anime_id_fkey(id,title,slug,poster_url)').order('airing_day').order('airing_time');schedules=data||[];unavailable=Boolean(error);}
 const grouped=days.map((name,index)=>({name,index,items:schedules.filter(item=>item.airing_day===index)})).filter(day=>day.items.length);
 return <div className="app-shell inner-page"><div className="page-title-row"><div><span className="section-kicker">JANGAN LEWATKAN</span><h1>Jadwal Tayang</h1><p>Jadwal episode anime terbaru di WIBUDESU.</p></div><span className="page-title-icon"><CalendarDays size={23}/></span></div>
 {unavailable?<div className="notice-card"><strong>Jadwal belum bisa dimuat</strong><p>Pastikan migration <code>0002_wibudesu_features.sql</code> sudah dijalankan di Supabase, lalu periksa koneksi database.</p><p className="schedule-help">Setelah tabel tersedia, Admin atau Owner perlu menambahkan jadwal tayang untuk setiap anime.</p></div>:grouped.length?<div className="schedule-days">{grouped.map(day=><section className="schedule-day-group" key={day.index}><h2>{day.name}</h2><div className="schedule-list">{day.items.map(item=><Link className="schedule-row" href={item.anime?.slug?'/anime/'+item.anime.slug:'/search'} key={item.id}><span className="schedule-name">{item.anime?.title||'Anime'}</span><time>{item.airing_time?String(item.airing_time).slice(0,5)+' WIB':'Waktu menyusul'}</time></Link>)}</div></section>)}</div>:<div className="empty-state"><div className="empty-icon"><CalendarDays size={22}/></div><h3>Belum ada jadwal tayang</h3><p>Database sudah terhubung. Jadwal akan muncul setelah Admin atau Owner menambahkannya.</p><Link href="/" className="text-link centered-link"><ArrowLeft size={15}/> Kembali ke Home</Link></div>}
 </div>;
}