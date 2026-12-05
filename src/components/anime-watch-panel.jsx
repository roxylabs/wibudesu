'use client';

import {useEffect,useMemo,useState} from 'react';
import {useRouter} from 'next/navigation';
import {Heart,MessageCircle,Send,Play,ChevronDown,LogIn,LoaderCircle} from 'lucide-react';
import Link from 'next/link';
import {createClient} from '@/lib/supabase/client';

export default function AnimeWatchPanel({anime,episodes,initialComments=[],initialLikes=0,userId=null}){
 const router=useRouter();
 const supabase=useMemo(()=>createClient(),[]);
 const [active,setActive]=useState(episodes[0]||null);
 const [likes,setLikes]=useState(initialLikes);
 const [liked,setLiked]=useState(false);
 const [comments,setComments]=useState(initialComments);
 const [body,setBody]=useState('');
 const [busy,setBusy]=useState(false);
 const [notice,setNotice]=useState('');
 const [showEpisodes,setShowEpisodes]=useState(true);

 useEffect(()=>{let live=true;(async()=>{if(!supabase||!userId)return;const {data}=await supabase.from('anime_likes').select('anime_id').eq('anime_id',anime.id).eq('user_id',userId).maybeSingle();if(live)setLiked(Boolean(data));})();return()=>{live=false};},[supabase,userId,anime.id]);

 async function toggleLike(){
  if(!userId){router.push('/login');return;}
  if(busy)return;setBusy(true);setNotice('');
  const next=!liked;setLiked(next);setLikes(v=>Math.max(0,v+(next?1:-1)));
  const result=next?await supabase.from('anime_likes').insert({anime_id:anime.id,user_id:userId}):await supabase.from('anime_likes').delete().eq('anime_id',anime.id).eq('user_id',userId);
  if(result.error){setLiked(!next);setLikes(v=>Math.max(0,v+(next?-1:1)));setNotice(result.error.message);}
  setBusy(false);
 }
 async function addComment(event){
  event.preventDefault();if(!userId){router.push('/login');return;}
  const text=body.trim();if(!text||busy)return;
  setBusy(true);setNotice('');
  const {data,error}=await supabase.from('comments').insert({anime_id:anime.id,user_id:userId,body:text}).select('id,body,created_at,user_id').single();
  if(error)setNotice(error.message);
  else{const {data:profile}=await supabase.from('profiles').select('display_name,username,avatar_url').eq('id',userId).maybeSingle();setComments(current=>[{...data,profiles:profile||{display_name:'Wibu'}} ,...current]);setBody('');}
  setBusy(false);
 }
 return <div className="watch-layout">
  <section className="watch-main">
   <div className="watch-player-wrap">
    {active?.video_url?<video key={active.id} className="watch-video" controls playsInline preload="metadata" src={active.video_url} poster={anime.poster_url||undefined}><track kind="captions" /></video>:<div className="watch-no-video"><Play size={34}/><strong>Video episode belum tersedia</strong><span>Admin belum menambahkan URL video untuk episode ini.</span></div>}
   </div>
   <div className="watch-episode-heading"><div><span className="section-kicker">SEDANG DIPUTAR</span><h1>{anime.title}</h1><p>{active?('Episode '+active.episode_number+(active.title?' · '+active.title:'')):'Belum ada episode'}</p></div></div>
   <div className="watch-actions">
    <button type="button" className={liked?'watch-action liked':'watch-action'} onClick={toggleLike} disabled={busy}><Heart size={19} fill={liked?'currentColor':'none'}/><span>{likes.toLocaleString('id-ID')} Suka</span></button>
    <a className="watch-action" href="#komentar"><MessageCircle size={19}/><span>{comments.length} Komentar</span></a>
   </div>
   <section className="watch-description"><h2>Sinopsis</h2><p>{anime.synopsis||'Belum ada sinopsis untuk anime ini.'}</p></section>
   <section className="comments-panel" id="komentar"><div className="watch-section-title"><div><span className="section-kicker">DISKUSI WIBUDESU</span><h2>Komentar <span>{comments.length}</span></h2></div><MessageCircle size={21}/></div>
    {userId?<form className="comment-form" onSubmit={addComment}><textarea value={body} onChange={e=>setBody(e.target.value)} maxLength={2000} rows={3} placeholder="Bagaimana pendapatmu tentang anime ini?..." required/><div><small>{body.length}/2000</small><button className="comment-send" type="submit" disabled={busy||!body.trim()}>{busy?<LoaderCircle size={16} className="spin"/>:<Send size={16}/>} Kirim</button></div></form>:<div className="comment-login">Masuk untuk ikut berdiskusi. <Link href="/login">Masuk sekarang <LogIn size={14}/></Link></div>}
    {notice&&<p className="form-message error">{notice}</p>}
    <div className="comment-list">{comments.length?comments.map(comment=><article className="comment-item" key={comment.id}><div className="comment-avatar">{(comment.profiles?.display_name||comment.profiles?.username||'W').slice(0,1).toUpperCase()}</div><div className="comment-content"><div><strong>{comment.profiles?.display_name||comment.profiles?.username||'Wibu'}</strong><time>{new Date(comment.created_at).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'})}</time></div><p>{comment.body}</p></div></article>):<div className="comment-empty">Belum ada komentar. Jadilah yang pertama berbagi pendapat!</div>}</div>
   </section>
  </section>
  <aside className="watch-sidebar"><button className="episode-toggle" type="button" onClick={()=>setShowEpisodes(v=>!v)}><span><span className="section-kicker">DAFTAR TONTONAN</span><strong>Episode ({episodes.length})</strong></span><ChevronDown size={19} className={showEpisodes?'':'rotated'}/></button>
   {showEpisodes&&<div className="episode-list">{episodes.map(ep=><button key={ep.id} type="button" className={active?.id===ep.id?'episode-option active':'episode-option'} onClick={()=>{setActive(ep);window.scrollTo({top:0,behavior:'smooth'});}}><span className="episode-number">{String(ep.episode_number).replace(/\.00$/,'')}</span><span><strong>Episode {ep.episode_number}</strong><small>{ep.title||'Tonton episode ini'}</small></span><Play size={15}/></button>)}</div>}
  </aside>
 </div>;
}
