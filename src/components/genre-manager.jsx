'use client';

import {useCallback,useEffect,useState} from 'react';
import {useRouter} from 'next/navigation';
import {Plus,Tags,Trash2,RefreshCw} from 'lucide-react';
import {createClient} from '@/lib/supabase/client';

const slugify=(value)=>value.toLowerCase().normalize('NFKD').replace(/[\\u0300-\\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,70);

export default function GenreManager(){
 const router=useRouter();
 const [genres,setGenres]=useState([]);
 const [name,setName]=useState('');
 const [loading,setLoading]=useState(true);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState('');
 const [error,setError]=useState(false);

 const load=useCallback(async()=>{
  const supabase=createClient();
  if(!supabase){setMessage('Supabase belum dikonfigurasi.');setError(true);setLoading(false);return;}
  const {data:{user},error:authError}=await supabase.auth.getUser();
  if(authError||!user){setMessage('Sesi login tidak ditemukan.');setError(true);setLoading(false);return;}
  const {data:profile,error:profileError}=await supabase.from('profiles').select('role').eq('id',user.id).maybeSingle();
  if(profileError||!profile||!['admin','owner'].includes(profile.role)){setMessage('Akses hanya untuk Admin dan Owner.');setError(true);setLoading(false);return;}
  const {data,error:queryError}=await supabase.from('genres').select('id,name,slug').order('name');
  if(queryError){setMessage('Genre gagal dimuat: '+queryError.message);setError(true);}
  else{setGenres(data||[]);setMessage('');setError(false);}
  setLoading(false);
 },[]);

 useEffect(()=>{load();},[load]);

 async function addGenre(event){
  event.preventDefault();
  const clean=name.trim();
  const slug=slugify(clean);
  if(!clean||!slug)return;
  setBusy(true);setMessage('');
  const supabase=createClient();
  try{
   const {data:{user},error:authError}=await supabase.auth.getUser();
   if(authError||!user)throw new Error('Silakan masuk ulang.');
   const {data:profile,error:profileError}=await supabase.from('profiles').select('role').eq('id',user.id).maybeSingle();
   if(profileError||!profile||!['admin','owner'].includes(profile.role))throw new Error('Akses ditolak.');
   const {error:insertError}=await supabase.from('genres').insert({name:clean,slug});
   if(insertError)throw new Error(insertError.code==='23505'?'Genre dengan nama atau slug tersebut sudah ada.':insertError.message);
   setName('');setMessage('Genre berhasil ditambahkan.');setError(false);
   await load();router.refresh();
  }catch(e){setMessage(e.message||'Gagal menambahkan genre.');setError(true);}
  finally{setBusy(false);}
 }

 async function removeGenre(genre){
  if(!window.confirm('Hapus genre "'+genre.name+'"? Tag genre pada anime terkait juga akan dilepas.'))return;
  setBusy(true);setMessage('');
  const supabase=createClient();
  try{
   const {data:{user}}=await supabase.auth.getUser();
   if(!user)throw new Error('Sesi login tidak ditemukan.');
   const {data:profile}=await supabase.from('profiles').select('role').eq('id',user.id).maybeSingle();
   if(!profile||!['admin','owner'].includes(profile.role))throw new Error('Akses ditolak.');
   const {error:deleteError}=await supabase.from('genres').delete().eq('id',genre.id);
   if(deleteError)throw deleteError;
   setMessage('Genre berhasil dihapus.');setError(false);
   await load();router.refresh();
  }catch(e){setMessage(e.message||'Gagal menghapus genre.');setError(true);}
  finally{setBusy(false);}
 }

 return <section className="form-card admin-upload-card genre-manager">
  <div className="admin-form-heading"><div><span className="section-kicker">PENGELOLAAN KATEGORI</span><h2>Atur genre anime</h2><p>Genre yang dibuat di sini langsung tersedia di form upload anime.</p></div><span className="page-title-icon"><Tags size={22}/></span></div>
  <form className="genre-create-row" onSubmit={addGenre}>
   <input aria-label="Nama genre baru" value={name} onChange={e=>setName(e.target.value)} maxLength={50} placeholder="Contoh: Psychological" required/>
   <button className="primary-button" type="submit" disabled={busy||!name.trim()}><Plus size={16}/> Tambah</button>
  </form>
  {loading?<p className="field-hint">Memuat daftar genre...</p>:genres.length?<div className="genre-picker">{genres.map(genre=><span className="genre-chip" key={genre.id}>{genre.name}<button type="button" aria-label={'Hapus genre '+genre.name} title="Hapus genre" disabled={busy} onClick={()=>removeGenre(genre)}><Trash2 size={13}/></button></span>)}</div>:<p className="field-hint">Belum ada genre. Tambahkan genre pertama.</p>}
  {message&&<p className={error?'form-message error':'form-message success'} role="status">{message}</p>}
  <button className="text-link" type="button" onClick={()=>{setLoading(true);load();}} disabled={busy}><RefreshCw size={14}/> Muat ulang genre</button>
 </section>;
}
