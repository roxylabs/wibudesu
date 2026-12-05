import Link from 'next/link';
import {UserRound,ShieldCheck} from 'lucide-react';
import {createClient} from '@/lib/supabase/server';
import ProfileEditor from '@/components/profile-editor';
export const dynamic='force-dynamic';
const roles={free:'Wibu Biasa',premium:'Wibu Sepuh',admin:'Wibu Nolep',owner:'Wibu Ultra'};
export default async function ProfilePage(){
 const supabase=await createClient();
 if(!supabase)return <div className="app-shell inner-page"><div className="notice-card"><strong>Supabase belum terhubung</strong><p>Konfigurasikan URL dan anon key Supabase.</p></div></div>;
 const {data:{user}}=await supabase.auth.getUser();
 if(!user)return <div className="app-shell inner-page"><div className="page-title-row"><div><span className="section-kicker">AKUN WIBUDESU</span><h1>Profil</h1><p>Masuk untuk mengelola profil dan statistik tontonan.</p></div><span className="page-title-icon"><UserRound size={23}/></span></div><div className="empty-state"><h3>Kamu belum masuk</h3><p>Masuk ke akun untuk melihat profil WIBUDESU.</p><Link href="/login" className="primary-button profile-login-button">Masuk ke akun</Link></div></div>;
 const {data:p,error}=await supabase.from('profiles').select('username,display_name,avatar_url,bio,role,xp,level,total_watch_minutes,total_episodes_watched').eq('id',user.id).maybeSingle();
 const profile=p||{username:user.user_metadata?.username||'',display_name:user.user_metadata?.display_name||user.email?.split('@')[0]||'Wibu',role:null,xp:0,level:1,total_watch_minutes:0,total_episodes_watched:0,bio:'',avatar_url:null};
 return <div className="app-shell inner-page"><div className="page-title-row"><div><span className="section-kicker">AKUN WIBUDESU</span><h1>Profil</h1><p>Atur identitas dan lihat aktivitas menontonmu.</p></div><span className="page-title-icon"><UserRound size={23}/></span></div>
 {error&&<div className="notice-card profile-warning"><strong>Data profil belum terbaca</strong><p>{error.message}</p><small>Role tidak ditampilkan sebagai Wibu Biasa karena data profil belum berhasil dibaca.</small></div>}
 <div className="profile-summary"><div className="profile-avatar">{profile.avatar_url?<img src={profile.avatar_url} alt="Foto profil"/>:<span>{(profile.display_name||'W').slice(0,1).toUpperCase()}</span>}</div><div className="profile-meta"><h2>{profile.display_name||profile.username||'Wibu'}</h2><p>{profile.role?(roles[profile.role]||profile.role):'Role belum terbaca'} · Level {profile.level||1}</p><p>{profile.bio||'Belum ada bio.'}</p></div><span className="role-mark"><ShieldCheck size={17}/></span></div>
 <div className="stat-grid"><div className="stat-box"><strong>{Number(profile.xp||0).toLocaleString('id-ID')}</strong><span>Total XP</span></div><div className="stat-box"><strong>{Number(profile.total_watch_minutes||0).toLocaleString('id-ID')}</strong><span>Menit menonton</span></div><div className="stat-box"><strong>{Number(profile.total_episodes_watched||0).toLocaleString('id-ID')}</strong><span>Episode selesai</span></div></div>
 {!error&&p&&<ProfileEditor profile={profile}/>}<form className="logout-form" action="/auth/signout" method="post"><button className="secondary-button" type="submit">Keluar dari akun</button></form>
 </div>;
}