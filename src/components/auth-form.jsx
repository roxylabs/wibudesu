'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function AuthForm({ mode='login' }) {
  const [busy,setBusy]=useState(false),[message,setMessage]=useState('');
  const router=useRouter();
  const isRegister=mode==='register';
  async function submit(event){
    event.preventDefault();setBusy(true);setMessage('');
    const form=new FormData(event.currentTarget);
    const email=String(form.get('email')||'').trim();
    const password=String(form.get('password')||'');
    const supabase=createClient();
    if(!supabase){setMessage('Supabase belum dikonfigurasi. Tambahkan environment variables terlebih dahulu.');setBusy(false);return;}
    const result=isRegister
      ? await supabase.auth.signUp({email,password,options:{data:{username:String(form.get('username')||'').trim().toLowerCase(),display_name:String(form.get('username')||'').trim()}}})
      : await supabase.auth.signInWithPassword({email,password});
    if(result.error){setMessage(result.error.message);setBusy(false);return;}
    if(isRegister && !result.data.session){setMessage('Pendaftaran berhasil. Periksa email untuk konfirmasi akun sebelum masuk.');setBusy(false);return;}
    router.replace('/');router.refresh();
  }
  return <form className="form-card" onSubmit={submit}>
    <span className="section-kicker">WIBUDESU ACCOUNT</span>
    <h1>{isRegister?'Buat akun':'Selamat datang kembali'}</h1>
    <p>{isRegister?'Daftar untuk menyimpan favorit dan progres tontonanmu.':'Masuk untuk melanjutkan pengalaman anime-mu.'}</p>
    {isRegister&&<div className="form-field"><label htmlFor="username">Nama pengguna</label><input id="username" name="username" minLength="3" maxLength="24" required autoComplete="username" placeholder="nama_pengguna"/></div>}
    <div className="form-field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="email" placeholder="nama@email.com"/></div>
    <div className="form-field"><label htmlFor="password">Password</label><input id="password" name="password" type="password" minLength="8" required autoComplete={isRegister?'new-password':'current-password'} placeholder="Minimal 8 karakter"/></div>
    <button className="primary-button" disabled={busy}>{busy?'Memproses...':isRegister?'Daftar sekarang':'Masuk'}</button>
    {message&&<p className="form-message" role="status">{message}</p>}
    <div className="form-note">{isRegister?'Sudah punya akun? ':'Belum punya akun? '}<Link href={isRegister?'/login':'/register'}>{isRegister?'Masuk':'Daftar'}</Link></div>
  </form>;
}