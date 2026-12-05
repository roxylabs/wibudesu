import Link from 'next/link';
import {ArrowLeft} from 'lucide-react';
import {notFound} from 'next/navigation';
import {createClient} from '@/lib/supabase/server';
import AnimeWatchPanel from '@/components/anime-watch-panel';

export const dynamic = 'force-dynamic';

function DatabaseErrorNotice() {
 return (
  <div className="app-shell">
   <div className="notice-card">
    <strong>Anime gagal dimuat</strong>
    <p>Terjadi masalah saat mengambil data anime. Silakan coba beberapa saat lagi.</p>
    <Link href="/" className="text-link">Kembali ke katalog</Link>
   </div>
  </div>
 );
}

export default async function AnimePage({params}) {
 const {slug} = await params;
 const supabase = await createClient();

 if (!supabase) {
  return (
   <div className="app-shell">
    <div className="notice-card">
     <strong>Database belum terhubung</strong>
     <p>Konfigurasikan Supabase untuk membuka anime.</p>
    </div>
   </div>
  );
 }

 // Jangan samakan kegagalan query dengan anime yang tidak ditemukan.
 // Sebelumnya semua error Supabase langsung memanggil notFound() dan terlihat sebagai 404.
 const {data: anime, error} = await supabase
  .from('anime')
  .select('id,title,slug,synopsis,poster_url,status,release_year,type,visibility')
  .eq('slug', slug)
  .maybeSingle();

 if (error) {
  console.error('[AnimePage] Failed to fetch anime:', {
   slug,
   code: error.code,
   message: error.message
  });
  return <DatabaseErrorNotice />;
 }

 if (!anime) notFound();

 // Anime draft/premium tidak ditampilkan melalui halaman publik ini.
 if (anime.visibility !== 'public') notFound();

 const {data: {user}} = await supabase.auth.getUser();

 const [
  {data: episodes, error: episodesError},
  {count: likesCount, error: likesError},
  {data: comments, error: commentsError}
 ] = await Promise.all([
  supabase.from('episodes')
   .select('id,episode_number,title,video_url,duration_seconds,is_premium')
   .eq('anime_id', anime.id)
   .order('episode_number'),
  supabase.from('anime_likes')
   .select('*', {count: 'exact', head: true})
   .eq('anime_id', anime.id),
  supabase.from('comments')
   .select('id,body,created_at,user_id,profiles(display_name,username,avatar_url)')
   .eq('anime_id', anime.id)
   .order('created_at', {ascending: false})
   .limit(50)
 ]);

 // Data tambahan tidak boleh membuat anime yang valid berubah menjadi 404.
 if (episodesError) console.error('[AnimePage] Episodes query failed:', episodesError);
 if (likesError) console.error('[AnimePage] Likes query failed:', likesError);
 if (commentsError) console.error('[AnimePage] Comments query failed:', commentsError);

 return (
  <div className="app-shell inner-page anime-watch-page">
   <Link href="/" className="text-link watch-back">
    <ArrowLeft size={15}/> Kembali ke katalog
   </Link>
   <AnimeWatchPanel
    anime={anime}
    episodes={episodes || []}
    initialComments={comments || []}
    initialLikes={likesCount || 0}
    userId={user?.id || null}
   />
  </div>
 );
}
