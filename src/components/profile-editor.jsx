'use client';
import {useRef,useState} from 'react';
import {useRouter} from 'next/navigation';
import {createClient} from '@/lib/supabase/client';
export default function ProfileEditor({profile}){
 const [busy,setBusy]=useState(false),[message,setMessage]=useState('');const fileRef=useRef(null);const router=useRouter();
 async function save(e){
  e.preventDefault();setBusy(true);setMessage('');
  const supabase=createClient();if(!supabase){setMessage('Supabase belum dikonfigurasi.');setBusy(false);return;}
  const {data:{user},error:userError}=await supabase.auth.getUser();
  if(userError||!user){setMessage('Sesi tidak valid. Silakan masuk kembali.');setBusy(false);return;}
  const form=new FormData(e.currentTarget);
  const username=String(form.get('username')||'').trim().toLowerCase();
  const display_name=String(form.get('display_name')||'').trim();
  const bio=String(form.get('bio')||'').trim();
  if(username.length<3||username.length>24||! /^[a-z0-9_]+$/.test(username)){setMessage('Username harus 3–24 karakter, hanya huruf kecil, angka, dan underscore.');setBusy(false);return;}
  if(!display_name||display_name.length>40||bio.length>180){setMessage('Nama wajib diisi (maksimal 40 karakter), bio maksimal 180 karakter.');setBusy(false);return;}
  let avatar_url=profile.avatar_url||null;const file=fileRef.current?.files?.[0];
  if(file){
   if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>3*1024*1024){setMessage('Foto harus JPG, PNG, atau WebP dengan ukuran maksimal 3 MB.');setBusy(false);return;}
   const ext=file.type==='image/png'?'png':file.type==='image/webp'?'webp':'jpg';const path=user.id+'/avatar.'+ext;
   const {error:uploadError}=await supabase.storage.from('profile-avatars').upload(path,file,{upsert:true,contentType:file.type,cacheControl:'3600'});
   if(uploadError){setMessage('Gagal mengunggah foto: '+uploadError.message);setBusy(false);return;}
   const {data}=supabase.storage.from('profile-avatars').getPublicUrl(path);avatar_url=data.publicUrl+'?v='+Date.now();
  }
  const {error}=await supabase.from('profiles').update({username,display_name,avatar_url,bio}).eq('id',user.id);
  if(error){setMessage(error.code==='23505'?'Username sudah digunakan.':error.message);setBusy(false);return;}
  setMessage('Profil berhasil diperbarui.');setBusy(false);router.refresh();
 }
 return <form className="form-card profile-editor" onSubmit={save}>
  <div className="editor-heading"><div><span className="section-kicker">PERSONALISASI</span><h2>Edit profil</h2></div></div>
  <div className="form-field"><label htmlFor="avatar">Foto profil</label><input ref={fileRef} id="avatar" name="avatar" type="file" accept="image/png,image/jpeg,image/webp"/><small>JPG, PNG, WebP · Maksimal 3 MB.</small></div>
  <div className="form-field"><label htmlFor="display_name">Nama tampilan</label><input id="display_name" name="display_name" defaultValue={profile.display_name||''} maxLength={40} required placeholder="Nama kamu"/></div>
  <div className="form-field"><label htmlFor="username">Username</label><input id="username" name="username" defaultValue={profile.username||''} minLength={3} maxLength={24} pattern="[a-zA-Z0-9_]+" required placeholder="username_kamu"/><small>Unik, 3–24 karakter. Gunakan huruf, angka, atau underscore.</small></div>
  <div className="form-field"><label htmlFor="bio">Bio</label><textarea id="bio" name="bio" rows={3} maxLength={180} defaultValue={profile.bio||''} placeholder="Ceritakan sedikit tentang dirimu..."/></div>
  <button className="primary-button" disabled={busy}>{busy?'Menyimpan...':'Simpan perubahan'}</button>{message&&<p className="form-message" role="status">{message}</p>}
 </form>;
}