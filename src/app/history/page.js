import Link from 'next/link';
import { Clock3 } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import AnimeCard from '@/components/anime-card';
export const dynamic='force-dynamic';
export default async function HistoryPage(){
 const supabase=await createClient();if(!supabase)return <div className="app-shell inner-page"><div className="notice-card"><strong>Hubungkan Supabase</strong><p>Riwayat tontonan disimpan ke akun WIBUDESU.</p></div></div>;
 const {data:{user}}=await supabase.auth.getUser();if(!user)return <div className="app-shell inner-page"><div className="empty-state"><h3>Masuk untuk melihat riwayat</h3><p>Riwayat tontonan tersimpan pada akunmu.</p><Link href="/login" className="text-link centered-link">Masuk sekarang</Link></div></div>;
 const {data,error}=await supabase.from('watch_history').select('id,last_watched_at,anime:anime!watch_history_anime_id_fkey(id,title,slug,poster_url,status,release_year,type)').eq('user_id',user.id).order('last_watched_at',{ascending:false}).limit(60);
 const items=(data||[]).map(x=>x.anime).filter(Boolean);
 return <div className="app-shell inner-page"><div className="page-title-row"><div><span className="section-kicker">LANJUTKAN TONTONAN</span><h1>Riwayat</h1><p>Anime yang terakhir kamu tonton.</p></div><span className="page-title-icon"><Clock3 size={23}/></span></div>{error?<div className="notice-card"><strong>Gagal memuat riwayat</strong><p>{error.message}</p><small>Periksa tabel watch_history, relasi anime_id, dan kebijakan RLS.</small></div>:items.length?<div className="anime-grid">{items.map((x,i)=><AnimeCard anime={x} key={x.id+i}/>)}</div>:<div className="empty-state"><h3>Belum ada riwayat tontonan</h3><p>Episode yang kamu tonton akan tercatat di sini.</p><Link href="/search" className="text-link centered-link">Cari anime</Link></div>}</div>;
}