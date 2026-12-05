import Link from 'next/link';
import { Bookmark } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import AnimeCard from '@/components/anime-card';

export const dynamic='force-dynamic';
export default async function FavoritesPage(){
 const supabase=await createClient();if(!supabase)return <div className="app-shell inner-page"><div className="notice-card"><strong>Hubungkan Supabase</strong><p>Favorit membutuhkan konfigurasi database dan akun pengguna.</p><Link href="/login" className="text-link centered-link">Masuk / Daftar</Link></div></div>;
 const {data:{user}}=await supabase.auth.getUser();
 if(!user)return <div className="app-shell inner-page"><div className="page-title-row"><div><span className="section-kicker">KOLEKSI KAMU</span><h1>Favorit</h1><p>Anime yang kamu simpan akan muncul di sini.</p></div><span className="page-title-icon"><Bookmark size={23}/></span></div><div className="empty-state"><h3>Masuk untuk melihat favorit</h3><p>Simpan anime favorit setelah masuk ke akun WIBUDESU.</p><Link href="/login" className="text-link centered-link">Masuk sekarang</Link></div></div>;
 const {data,error}=await supabase.from('favorites').select('anime:anime!favorites_anime_id_fkey(id,title,slug,poster_url,status,release_year,type)').eq('user_id',user.id).order('created_at',{ascending:false}).limit(100);
 const items=(data||[]).map(row=>row.anime).filter(Boolean);
 return <div className="app-shell inner-page"><div className="page-title-row"><div><span className="section-kicker">KOLEKSI KAMU</span><h1>Favorit</h1><p>{items.length} anime tersimpan.</p></div><span className="page-title-icon"><Bookmark size={23}/></span></div>{error?<div className="notice-card"><strong>Gagal memuat favorit</strong><p>{error.message}</p><small>Periksa tabel favorites, relasi anime_id, dan kebijakan RLS.</small></div>:items.length?<div className="anime-grid">{items.map(item=><AnimeCard anime={item} key={item.id}/>)}</div>:<div className="empty-state"><h3>Belum ada anime favorit</h3><p>Buka detail anime lalu tekan tombol Tambah ke Favorit.</p><Link href="/search" className="text-link centered-link">Jelajahi anime</Link></div>}</div>;
}