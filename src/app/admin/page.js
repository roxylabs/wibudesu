import Link from 'next/link';
import {ShieldCheck} from 'lucide-react';
import {createClient} from '@/lib/supabase/server';
import AnimeUploadForm from '@/components/anime-upload-form';
import GenreManager from '@/components/genre-manager';
import MuxVideoUploader from '@/components/mux-video-uploader';
export const dynamic='force-dynamic';
export default async function AdminPage(){
 const supabase=await createClient();if(!supabase)return <div className="app-shell inner-page"><div className="notice-card"><strong>Supabase belum terhubung</strong><p>Konfigurasikan Supabase untuk membuka panel staf.</p></div></div>;
 const {data:{user}}=await supabase.auth.getUser();if(!user)return <div className="app-shell inner-page"><div className="empty-state"><h3>Login diperlukan</h3><Link href="/login" className="text-link centered-link">Masuk</Link></div></div>;
 const {data:profile}=await supabase.from('profiles').select('role').eq('id',user.id).maybeSingle();
 if(!profile||!['admin','owner'].includes(profile.role))return <div className="app-shell inner-page"><div className="notice-card"><strong>Akses ditolak</strong><p>Panel ini hanya untuk Wibu Nolep (Admin) dan Wibu Ultra (Owner).</p></div></div>;
 return <div className="app-shell inner-page"><div className="page-title-row"><div><span className="section-kicker">PANEL PENGELOLAAN</span><h1>Admin Studio</h1><p>Kelola katalog dan unggah konten WIBUDESU.</p></div><span className="page-title-icon"><ShieldCheck size={23}/></span></div><div className="notice-card"><strong>Role: {profile.role==='owner'?'Wibu Ultra':'Wibu Nolep'}</strong><p>Perubahan data tetap divalidasi oleh Supabase Row Level Security.</p></div><GenreManager/><MuxVideoUploader/><AnimeUploadForm/></div>;
}