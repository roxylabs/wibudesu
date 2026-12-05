import Link from 'next/link';
import { Search } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import AnimeCard from '@/components/anime-card';

export const dynamic='force-dynamic';
export default async function SearchPage({searchParams}){
 const params=await searchParams;const q=String(params?.q||'').trim().slice(0,80);
 const supabase=await createClient();let anime=[],error=false;
 if(supabase&&q){const result=await supabase.from('anime').select('id,title,slug,poster_url,status,release_year,type').eq('visibility','public').ilike('title',`%${q.replace(/[%_]/g,'')}%`).order('created_at',{ascending:false}).limit(30);anime=result.data||[];error=Boolean(result.error);}
 return <div className="app-shell inner-page"><div className="page-title-row"><div><span className="section-kicker">TEMUKAN TONTONAN</span><h1>Cari Anime</h1><p>Temukan judul anime dari koleksi WIBUDESU.</p></div><span className="page-title-icon"><Search size={23}/></span></div>
 <form action="/search" className="search-form"><input className="search-input" name="q" defaultValue={q} placeholder="Ketik judul anime..." aria-label="Cari anime"/><button className="primary-button" type="submit">Cari</button></form>
 {error?<div className="notice-card"><strong>Pencarian gagal</strong><p>Periksa koneksi database dan coba lagi.</p></div>:q?anime.length?<div className="anime-grid">{anime.map(item=><AnimeCard anime={item} key={item.id}/>)}</div>:<div className="empty-state"><h3>Anime tidak ditemukan</h3><p>Coba kata kunci atau judul lain.</p></div>:<div className="empty-state"><h3>Mulai pencarian</h3><p>Masukkan judul anime pada kolom di atas.</p></div>}
 </div>;
}