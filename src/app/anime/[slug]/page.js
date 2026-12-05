import Link from 'next/link';
import {ArrowLeft,Play} from 'lucide-react';
import {notFound} from 'next/navigation';
import {createClient} from '@/lib/supabase/server';
import AnimeWatchPanel from '@/components/anime-watch-panel';

export const dynamic='force-dynamic';
export default async function AnimePage({params}){
 const {slug}=await params;
 const supabase=await createClient();
 if(!supabase) return <div className="app-shell"><div className="notice-card"><strong>Database belum terhubung</strong><p>Konfigurasikan Supabase untuk membuka anime.</p></div></div>;
 const [{data:anime,error},{data:{user}}]=await Promise.all([
  supabase.from('anime').select('id,title,slug,synopsis,poster_url,status,release_year,type,visibility').eq('slug',slug).maybeSingle(),
  supabase.auth.getUser()
 ]);
 if(error||!anime||anime.visibility!=='public')notFound();
 const [{data:episodes},{count:likesCount},{data:comments}]=await Promise.all([
  supabase.from('episodes').select('id,episode_number,title,video_url,duration_seconds,is_premium').eq('anime_id',anime.id).order('episode_number'),
  supabase.from('anime_likes').select('*',{count:'exact',head:true}).eq('anime_id',anime.id),
  supabase.from('comments').select('id,body,created_at,user_id,profiles(display_name,username,avatar_url)').eq('anime_id',anime.id).order('created_at',{ascending:false}).limit(50)
 ]);
 return <div className="app-shell inner-page anime-watch-page"><Link href="/" className="text-link watch-back"><ArrowLeft size={15}/> Kembali ke katalog</Link><AnimeWatchPanel anime={anime} episodes={episodes||[]} initialComments={comments||[]} initialLikes={likesCount||0} userId={user?.id||null}/></div>;
}
