'use client';

import {useState} from 'react';
import {CloudUpload,Copy,CheckCircle2,Film} from 'lucide-react';

const MAX_VIDEO=500*1024*1024;

export default function MuxVideoUploader(){
 const [file,setFile]=useState(null);
 const [title,setTitle]=useState('');
 const [busy,setBusy]=useState(false);
 const [progress,setProgress]=useState(0);
 const [message,setMessage]=useState('');
 const [playbackUrl,setPlaybackUrl]=useState('');
 const [copied,setCopied]=useState(false);

 async function startUpload(event){
  event.preventDefault();
  if(!file)return;
  setBusy(true);setProgress(0);setMessage('Meminta URL upload yang aman...');
  setPlaybackUrl('');
  try{
   const create=await fetch('/api/mux/upload',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({title:title||file.name})});
   const created=await create.json();
   if(!create.ok)throw new Error(created.error||'Gagal memulai upload.');
   setMessage('Mengunggah video ke Mux...');
   await new Promise((resolve,reject)=>{
    const xhr=new XMLHttpRequest();
    xhr.open('PUT',created.uploadUrl);
    xhr.setRequestHeader('Content-Type',file.type||'application/octet-stream');
    xhr.upload.onprogress=(e)=>{if(e.lengthComputable)setProgress(Math.round(e.loaded/e.total*100));};
    xhr.onload=()=>xhr.status>=200&&xhr.status<300?resolve():reject(new Error('Upload video gagal (HTTP '+xhr.status+').'));
    xhr.onerror=()=>reject(new Error('Koneksi terputus saat upload.'));
    xhr.onabort=()=>reject(new Error('Upload dibatalkan.'));
    xhr.send(file);
   });
   setProgress(100);setMessage('Upload selesai. Mux sedang memproses video...');
   for(let attempt=0;attempt<90;attempt++){
    await new Promise(resolve=>setTimeout(resolve,5000));
    const statusResponse=await fetch('/api/mux/upload?id='+encodeURIComponent(created.uploadId),{cache:'no-store'});
    const status=await statusResponse.json();
    if(!statusResponse.ok)throw new Error(status.error||'Gagal memeriksa status video.');
    if(status.ready){setPlaybackUrl(status.playbackUrl);setMessage('Video siap diputar. Salin URL HLS di bawah ke kolom URL video episode.');return;}
    if(['errored','cancelled','timed_out'].includes(status.status))throw new Error('Upload Mux berstatus '+status.status+'. Coba upload ulang.');
   }
   throw new Error('Pemrosesan video memakan waktu lama. Coba muat ulang halaman dan periksa kembali statusnya di dashboard Mux.');
  }catch(error){setMessage(error.message||'Terjadi kesalahan upload.');}
  finally{setBusy(false);}
 }

 async function copyUrl(){
  try{await navigator.clipboard.writeText(playbackUrl);setCopied(true);setTimeout(()=>setCopied(false),1800);}
  catch{setMessage('Tidak dapat menyalin otomatis. Tekan lama URL untuk menyalinnya.');}
 }

 return <section className="form-card admin-upload-card mux-uploader">
  <div className="admin-form-heading"><div><span className="section-kicker">VIDEO HOSTING</span><h2>Upload video episode</h2><p>Upload langsung dari perangkat ke Mux. URL HLS akan dibuat setelah video selesai diproses.</p></div><span className="page-title-icon"><Film size={22}/></span></div>
  <div className="form-field"><label htmlFor="mux-title">Nama video</label><input id="mux-title" value={title} onChange={e=>setTitle(e.target.value)} maxLength={100} placeholder="Contoh: Episode 1 - Awal Perjalanan"/></div>
  <div className="form-field"><label htmlFor="mux-file"><CloudUpload size={15}/> File video <small>MP4, MOV, MKV, WebM · Maks. 500 MB per upload</small></label><input id="mux-file" type="file" accept="video/mp4,video/quicktime,video/x-matroska,video/webm" onChange={e=>{setFile(e.target.files?.[0]||null);setPlaybackUrl('');setMessage('');}} disabled={busy}/></div>
  {file&&<p className="field-hint">Dipilih: {file.name} · {(file.size/1024/1024).toFixed(1)} MB</p>}
  {busy&&<div className="upload-progress"><div><span>Upload {progress}%</span><span>Memproses...</span></div><progress max="100" value={progress}/></div>}
  <button className="primary-button" type="button" onClick={startUpload} disabled={busy||!file}>{busy?'Sedang diproses...':'Upload video ke Mux'}</button>
  {message&&<p className="form-message" role="status">{message}</p>}
  {playbackUrl&&<div className="form-field"><label htmlFor="mux-playback-url">URL streaming HLS</label><div className="copy-url-row"><input id="mux-playback-url" readOnly value={playbackUrl}/><button type="button" className="secondary-button" onClick={copyUrl}><Copy size={15}/>{copied?'Tersalin':'Salin'}</button></div><p className="field-hint">Tempel URL ini pada kolom URL video episode di form Tambah Anime.</p></div>}
  <p className="field-hint">Hanya unggah video yang kamu miliki atau yang kamu punya izin untuk didistribusikan.</p>
 </section>;
}
