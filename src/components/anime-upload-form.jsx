'use client';
import {useState} from 'react';
import {useRouter} from 'next/navigation';
import {createClient} from '@/lib/supabase/client';

function slugify(value){return value.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,70);}
export default function AnimeUploadForm(){
 const [busy,setBusy]=useState(false),[message,setMessage]=useState('');const router=useRouter();
 async function submit(e){
  e.preventDefault();setBusy(true);setMessage('');
  const f=new FormData(e.currentTarget),supabase=createClient();
  if(!supabase){setMessage('Supabase belum dikonfigurasi.');setBusy(false);return;}
  const {data:{user}}=await supabase.auth.getUser();if(!user){setMessage('Silakan masuk terlebih dahulu.');setBusy(false);return;}
  const {data:profile}=await supabase.from('profiles').select('role').eq('id',user.id).maybeSingle();
  if(!profile||!['admin','owner'].includes(profile.role)){setMessage('Akses ditolak. Hanya Admin dan Owner yang dapat mengunggah anime.');setBusy(false);return;}
  const title=String(f.get('title')||'').trim(),slug=slugify(String(f.get('slug')||title));
  if(!title||!slug){setMessage('Judul anime tidak valid.');setBusy(false);return;}
  const {data:anime,error:insertError}=await supabase.from('anime').insert({title,slug,synopsis:String(f.get('synopsis')||''),status:String(f.get('status')||'ongoing'),type:String(f.get('type')||'TV'),release_year:Number(f.get('release_year'))||null,visibility:String(f.get('visibility')||'draft'),created_by:user.id}).select('id').single();
  if(insertError){setMessage(insertError.message);setBusy(false);return;}
  const poster=f.get('poster');
  if(poster instanceof File&&poster.size){
   const ext=poster.name.split('.').pop().toLowerCase(),path=`${anime.id}/poster-${Date.now()}.${ext}`;
   const uploaded=await supabase.storage.from('anime-posters').upload(path,poster,{contentType:poster.type,upsert:true});
   if(uploaded.error){setMessage('Anime dibuat, tetapi poster gagal diunggah: '+uploaded.error.message);setBusy(false);return;}
   const {data:publicUrl}=supabase.storage.from('anime-posters').getPublicUrl(path);
   const updated=await supabase.from('anime').update({poster_url:publicUrl.publicUrl}).eq('id',anime.id);
   if(updated.error){setMessage('Poster terunggah, tetapi data poster gagal disimpan: '+updated.error.message);setBusy(false);return;}
  }
  const episodeNumber=Number(f.get('episode_number')),video=f.get('video');
  if(video instanceof File&&video.size&&episodeNumber>0){
   const ext=video.name.split('.').pop().toLowerCase(),path=`${anime.id}/episode-${episodeNumber}-${Date.now()}.${ext}`;
   const uploaded=await supabase.storage.from('anime-videos').upload(path,video,{contentType:video.type||'video/mp4',upsert:false});
   if(uploaded.error){setMessage('Anime dibuat, tetapi video gagal diunggah: '+uploaded.error.message);setBusy(false);return;}
   const episode=await supabase.from('episodes').insert({anime_id:anime.id,episode_number:episodeNumber,title:String(f.get('episode_title')||''),video_url:path});
   if(episode.error){setMessage('Video tersimpan, tetapi data episode gagal disimpan: '+episode.error.message);setBusy(false);return;}
  }
  setMessage('Anime berhasil ditambahkan.');e.currentTarget.reset();setBusy(false);router.refresh();
 }
 return <form className="form-card admin-upload-card" onSubmit={submit}>
  <h2>Tambah anime</h2><p>Isi metadata anime. Poster dan episode pertama bersifat opsional.</p>
  <div className="form-field"><label>Judul anime</label><input name="title" required maxLength="140" placeholder="Contoh: Anime Baru"/></div>
  <div className="form-field"><label>Slug (opsional)</label><input name="slug" placeholder="otomatis-dari-judul"/></div>
  <div className="form-field"><label>Sinopsis</label><textarea name="synopsis" rows="4" maxLength="5000" placeholder="Ringkasan cerita..."/></div>
  <div className="form-grid"><div className="form-field"><label>Tahun rilis</label><input name="release_year" type="number" min="1900" max="2100"/></div><div className="form-field"><label>Tipe</label><select name="type"><option>TV</option><option>Movie</option><option>OVA</option><option>ONA</option><option>Special</option></select></div></div>
  <div className="form-grid"><div className="form-field"><label>Status</label><select name="status"><option value="ongoing">Ongoing</option><option value="completed">Completed</option><option value="upcoming">Upcoming</option></select></div><div className="form-field"><label>Visibilitas</label><select name="visibility"><option value="draft">Draft</option><option value="public">Publik</option><option value="premium">Premium</option></select></div></div>
  <div className="form-field"><label>Poster (JPG, PNG, WebP)</label><input name="poster" type="file" accept="image/jpeg,image/png,image/webp,image/avif"/></div>
  <hr className="form-divider"/><h3>Episode pertama (opsional)</h3>
  <div className="form-grid"><div className="form-field"><label>Nomor episode</label><input name="episode_number" type="number" min="0.01" step="0.01"/></div><div className="form-field"><label>Judul episode</label><input name="episode_title" maxLength="140"/></div></div>
  <div className="form-field"><label>File video MP4/WebM</label><input name="video" type="file" accept="video/mp4,video/webm"/></div>
  <button className="primary-button" disabled={busy}>{busy?'Mengunggah...':'Simpan anime'}</button>{message&&<p className="form-message" role="status">{message}</p>}
 </form>;
}