'use client';

import {useEffect,useMemo,useState} from 'react';
import {useRouter} from 'next/navigation';
import {ImagePlus,Film,Tags,UploadCloud,CheckCircle2} from 'lucide-react';
import {createClient} from '@/lib/supabase/client';

const MAX_POSTER=5*1024*1024;
const slugify=(value)=>value.toLowerCase().normalize('NFKD').replace(/[\\u0300-\\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,70);

export default function AnimeUploadForm(){
 const router=useRouter();
 const [genres,setGenres]=useState([]);
 const [selectedGenres,setSelectedGenres]=useState([]);
 const [posterPreview,setPosterPreview]=useState('');
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState('');
 const [messageType,setMessageType]=useState('info');

 useEffect(()=>{
  const supabase=createClient();
  if(!supabase)return;
  supabase.from('genres').select('id,name').order('name').then(({data,error})=>{
   if(error){setMessage('Genre gagal dimuat: '+error.message);setMessageType('error');}
   else setGenres(data||[]);
  });
 },[]);

 const selectedCount=useMemo(()=>selectedGenres.length,[selectedGenres]);
 function toggleGenre(id){
  setSelectedGenres(current=>current.includes(id)?current.filter(x=>x!==id):[...current,id]);
 }
 function onPosterChange(event){
  const file=event.target.files?.[0];
  setPosterPreview('');
  if(!file)return;
  if(!['image/jpeg','image/png','image/webp','image/avif'].includes(file.type)){
   event.target.value='';setMessage('Thumbnail harus JPG, PNG, WebP, atau AVIF.');setMessageType('error');return;
  }
  if(file.size>MAX_POSTER){
   event.target.value='';setMessage('Ukuran thumbnail maksimal 5 MB.');setMessageType('error');return;
  }
  setPosterPreview(URL.createObjectURL(file));
 }

 async function submit(event){
  event.preventDefault();const formElement=event.currentTarget;setBusy(true);setMessage('Memeriksa akses admin...');setMessageType('info');
  const form=new FormData(event.currentTarget);
  const supabase=createClient();
  try{
   if(!supabase)throw new Error('Supabase belum dikonfigurasi.');
   const {data:{user},error:authError}=await supabase.auth.getUser();
   if(authError||!user)throw new Error('Sesi login tidak ditemukan. Silakan masuk ulang.');
   const {data:profile,error:profileError}=await supabase.from('profiles').select('role').eq('id',user.id).maybeSingle();
   if(profileError)throw new Error('Tidak dapat memverifikasi role: '+profileError.message);
   if(!profile||!['admin','owner'].includes(profile.role))throw new Error('Akses ditolak. Hanya Admin dan Owner yang dapat mengelola anime.');

   const title=String(form.get('title')||'').trim();
   const synopsis=String(form.get('synopsis')||'').trim();
   const slug=slugify(String(form.get('slug')||title));
   const poster=form.get('poster');
   const episodeNumber=String(form.get('episode_number')||'').trim();
   const episodeTitle=String(form.get('episode_title')||'').trim();
   const episodeUrl=String(form.get('video_url')||'').trim();
   const visibility=String(form.get('visibility')||'draft');
   if(!title||!slug)throw new Error('Judul anime wajib diisi.');
   if(!poster||!poster.size)throw new Error('Thumbnail anime wajib dipilih.');
   if(selectedGenres.length===0)throw new Error('Pilih minimal satu genre.');
   if(episodeNumber&&!Number.isFinite(Number(episodeNumber)))throw new Error('Nomor episode tidak valid.');
   if(episodeNumber&&Number(episodeNumber)<=0)throw new Error('Nomor episode harus lebih dari 0.');
   if(episodeUrl&&!episodeUrl.toLowerCase().startsWith('https://'))throw new Error('URL video harus menggunakan HTTPS.');

   setMessage('Menyimpan data anime...');
   const {data:anime,error:animeError}=await supabase.from('anime').insert({
    title,slug,synopsis,poster_url:null,status:String(form.get('status')||'ongoing'),
    type:String(form.get('type')||'TV'),release_year:Number(form.get('release_year'))||null,
    visibility,created_by:user.id
   }).select('id').single();
   if(animeError)throw new Error('Gagal menyimpan anime: '+animeError.message);

   const extension=poster.name.split('.').pop().toLowerCase();
   const posterPath=`${anime.id}/poster-${Date.now()}.${extension}`;
   const {error:uploadError}=await supabase.storage.from('anime-posters').upload(posterPath,poster,{contentType:poster.type,upsert:false});
   if(uploadError){
    await supabase.from('anime').delete().eq('id',anime.id);
    throw new Error('Thumbnail gagal diunggah: '+uploadError.message);
   }
   const {data:publicData}=supabase.storage.from('anime-posters').getPublicUrl(posterPath);
   const {error:posterUpdateError}=await supabase.from('anime').update({poster_url:publicData.publicUrl}).eq('id',anime.id);
   if(posterUpdateError)throw new Error('Anime tersimpan tetapi URL thumbnail gagal disimpan: '+posterUpdateError.message);

   const genreRows=selectedGenres.map(genre_id=>({anime_id:anime.id,genre_id}));
   const {error:genreError}=await supabase.from('anime_genres').insert(genreRows);
   if(genreError)throw new Error('Anime dan thumbnail tersimpan, tetapi genre gagal disimpan: '+genreError.message);

   if(episodeNumber){
    const {error:episodeError}=await supabase.from('episodes').insert({
     anime_id:anime.id,episode_number:Number(episodeNumber),title:episodeTitle||null,
     video_url:episodeUrl||null
    });
    if(episodeError)throw new Error('Anime tersimpan, tetapi episode gagal disimpan: '+episodeError.message);
   }

   setMessage('Anime berhasil ditambahkan ke katalog WIBUDESU.');setMessageType('success');
   formElement.reset();setSelectedGenres([]);setPosterPreview('');
   router.refresh();
  }catch(error){
   setMessage(error.message||'Terjadi kesalahan saat menyimpan anime.');setMessageType('error');
  }finally{setBusy(false);}
 }

 return <form className="form-card admin-upload-card" onSubmit={submit}>
  <div className="admin-form-heading"><div><span className="section-kicker">KATALOG WIBUDESU</span><h2>Tambah anime baru</h2><p>Lengkapi informasi anime, poster vertikal, genre, dan episode awal.</p></div><span className="page-title-icon"><Film size={23}/></span></div>
  <div className="form-field"><label htmlFor="anime-title">Judul anime *</label><input id="anime-title" name="title" required maxLength="140" placeholder="Contoh: Sousou no Frieren"/></div>
  <div className="form-field"><label htmlFor="anime-slug">URL / Slug <small>Opsional, dibuat otomatis dari judul.</small></label><input id="anime-slug" name="slug" placeholder="sousou-no-frieren"/></div>
  <div className="form-field"><label htmlFor="anime-synopsis">Sinopsis *</label><textarea id="anime-synopsis" name="synopsis" rows="5" required maxLength="5000" placeholder="Ceritakan gambaran singkat anime..."/></div>
  <div className="form-field">
   <label><Tags size={15}/> Pilih genre * <small>{selectedCount} dipilih</small></label>
   {genres.length?<div className="genre-picker">{genres.map(genre=><button type="button" key={genre.id} onClick={()=>toggleGenre(genre.id)} className={selectedGenres.includes(genre.id)?'genre-chip selected':'genre-chip'} aria-pressed={selectedGenres.includes(genre.id)}>{genre.name}</button>)}</div>:<p className="field-hint">Belum ada genre. Pastikan migration katalog genre sudah dijalankan.</p>}
  </div>
  <div className="form-grid">
   <div className="form-field"><label htmlFor="anime-year">Tahun rilis</label><input id="anime-year" name="release_year" type="number" min="1900" max="2100" placeholder="2026"/></div>
   <div className="form-field"><label htmlFor="anime-type">Tipe</label><select id="anime-type" name="type"><option value="TV">TV Series</option><option value="Movie">Movie</option><option value="OVA">OVA</option><option value="ONA">ONA</option><option value="Special">Special</option></select></div>
  </div>
  <div className="form-grid">
   <div className="form-field"><label htmlFor="anime-status">Status tayang</label><select id="anime-status" name="status"><option value="ongoing">Ongoing</option><option value="completed">Completed</option><option value="upcoming">Upcoming</option></select></div>
   <div className="form-field"><label htmlFor="anime-visibility">Publikasi</label><select id="anime-visibility" name="visibility"><option value="draft">Draft</option><option value="public">Publik</option><option value="premium">Premium</option></select></div>
  </div>
  <div className="form-field">
   <label htmlFor="anime-poster"><ImagePlus size={15}/> Thumbnail anime * <small>Format vertikal 9:16 · Maks. 5 MB</small></label>
   <label className="poster-upload-zone" htmlFor="anime-poster">
    {posterPreview?<img src={posterPreview} alt="Preview thumbnail anime"/>:<span className="poster-upload-placeholder"><UploadCloud size={28}/><strong>Pilih thumbnail</strong><small>JPG, PNG, WebP, atau AVIF</small></span>}
   </label>
   <input id="anime-poster" name="poster" type="file" accept="image/jpeg,image/png,image/webp,image/avif" required onChange={onPosterChange}/>
   <p className="field-hint">Gunakan gambar portrait 9:16 agar konsisten dengan kartu anime.</p>
  </div>
  <div className="form-divider"/>
  <div className="admin-form-heading episode-heading"><div><span className="section-kicker">EPISODE</span><h3>Episode pertama</h3><p>Nomor episode wajib diisi jika ingin langsung menambahkan episode.</p></div></div>
  <div className="form-grid">
   <div className="form-field"><label htmlFor="episode-number">Episode ke-</label><input id="episode-number" name="episode_number" type="number" min="0.01" step="0.01" placeholder="1"/></div>
   <div className="form-field"><label htmlFor="episode-title">Judul episode</label><input id="episode-title" name="episode_title" maxLength="140" placeholder="Awal perjalanan"/></div>
  </div>
  <div className="form-field"><label htmlFor="episode-url">URL video episode <small>Opsional · gunakan URL HTTPS dari penyedia video kamu.</small></label><input id="episode-url" name="video_url" type="url" placeholder="https://..."/></div>
  <button className="primary-button" type="submit" disabled={busy}>{busy?'Menyimpan...':'Terbitkan anime'}</button>
  {message&&<p className={messageType==='error'?'form-message error':messageType==='success'?'form-message success':'form-message'} role="status">{messageType==='success'&&<CheckCircle2 size={16}/>} {message}</p>}
 </form>;
}
