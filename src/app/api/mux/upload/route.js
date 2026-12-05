import {NextResponse} from 'next/server';
import {createClient} from '@/lib/supabase/server';

export const runtime='nodejs';

async function requireStaff(){
 const supabase=await createClient();
 if(!supabase)return {error:NextResponse.json({error:'Supabase belum dikonfigurasi.'},{status:503})};
 const {data:{user},error}=await supabase.auth.getUser();
 if(error||!user)return {error:NextResponse.json({error:'Login diperlukan.'},{status:401})};
 const {data:profile,error:profileError}=await supabase.from('profiles').select('role').eq('id',user.id).maybeSingle();
 if(profileError||!profile||!['admin','owner'].includes(profile.role))return {error:NextResponse.json({error:'Akses hanya untuk Admin dan Owner.'},{status:403})};
 return {user};
}

function muxAuth(){
 const id=process.env.MUX_TOKEN_ID;
 const secret=process.env.MUX_TOKEN_SECRET;
 if(!id||!secret)throw new Error('MUX_TOKEN_ID dan MUX_TOKEN_SECRET belum diatur di environment Vercel.');
 return 'Basic '+Buffer.from(id+':'+secret).toString('base64');
}

export async function POST(request){
 const auth=await requireStaff();if(auth.error)return auth.error;
 try{
  const {title='WIBUDESU episode'}=await request.json().catch(()=>({}));
  const origin=process.env.NEXT_PUBLIC_SITE_URL||new URL(request.url).origin;
  const response=await fetch('https://api.mux.com/video/v1/uploads',{
   method:'POST',
   headers:{Authorization:muxAuth(),'Content-Type':'application/json'},
   body:JSON.stringify({
    cors_origin:origin,
    new_asset_settings:{playback_policies:['public'],video_quality:'basic',meta:{title:String(title).slice(0,100)}}
   }),
   cache:'no-store'
  });
  const payload=await response.json();
  if(!response.ok) return NextResponse.json({error:payload?.error?.messages?.join(', ')||payload?.error||'Mux gagal membuat upload URL.'},{status:502});
  return NextResponse.json({uploadId:payload.data.id,uploadUrl:payload.data.url},{status:201});
 }catch(error){return NextResponse.json({error:error.message||'Gagal membuat upload.'},{status:500});}
}

export async function GET(request){
 const auth=await requireStaff();if(auth.error)return auth.error;
 const uploadId=new URL(request.url).searchParams.get('id');
 if(!uploadId||!/^[a-zA-Z0-9_-]{8,120}$/.test(uploadId))return NextResponse.json({error:'Upload ID tidak valid.'},{status:400});
 try{
  const response=await fetch('https://api.mux.com/video/v1/uploads/'+encodeURIComponent(uploadId),{
   headers:{Authorization:muxAuth()},cache:'no-store'
  });
  const payload=await response.json();
  if(!response.ok)return NextResponse.json({error:'Gagal memeriksa status upload Mux.'},{status:502});
  const upload=payload.data;
  if(upload.status!=='asset_created')return NextResponse.json({status:upload.status,ready:false});
  const assetResponse=await fetch('https://api.mux.com/video/v1/assets/'+encodeURIComponent(upload.asset_id),{
   headers:{Authorization:muxAuth()},cache:'no-store'
  });
  const assetPayload=await assetResponse.json();
  if(!assetResponse.ok)return NextResponse.json({status:'processing',ready:false});
  const asset=assetPayload.data;
  const playbackId=asset.playback_ids?.find(item=>item.policy==='public')?.id;
  if(asset.status!=='ready'||!playbackId)return NextResponse.json({status:asset.status||'processing',ready:false});
  return NextResponse.json({status:'ready',ready:true,playbackId,playbackUrl:'https://stream.mux.com/'+playbackId+'.m3u8'});
 }catch(error){return NextResponse.json({error:error.message||'Gagal memeriksa video.'},{status:500});}
}
