import Link from 'next/link';
import { Tags } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
export const revalidate=300;
export default async function GenrePage(){
 const supabase=await createClient();let genres=[],error=false;
 if(supabase){const r=await supabase.from('genres').select('id,name,slug').order('name');genres=r.data||[];error=Boolean(r.error);}
 return <div className="app-shell inner-page"><div className="page-title-row"><div><span className="section-kicker">JELAJAHI KOLEKSI</span><h1>Genre Anime</h1><p>Pilih genre untuk menemukan cerita yang kamu suka.</p></div><span className="page-title-icon"><Tags size={23}/></span></div>{error?<div className="notice-card"><strong>Genre belum dapat dimuat</strong><p>Periksa konfigurasi Supabase.</p></div>:genres.length?<div className="chip-list">{genres.map(g=><Link className="chip" href={`/genre/${g.slug}`} key={g.id}>{g.name}</Link>)}</div>:<div className="empty-state"><h3>Belum ada genre</h3><p>Admin dapat menambahkan genre melalui pengelolaan katalog.</p></div>}</div>;
}