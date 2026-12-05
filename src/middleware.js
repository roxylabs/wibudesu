import {createServerClient} from '@supabase/ssr';
import {NextResponse} from 'next/server';

export async function middleware(request){
 let response=NextResponse.next({request});
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
 const key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 if(url&&key){
  const supabase=createServerClient(url,key,{
   cookieOptions:{path:'/',sameSite:'lax',secure:process.env.NODE_ENV==='production'},
   cookies:{
    getAll(){return request.cookies.getAll();},
    setAll(cookiesToSet){
     cookiesToSet.forEach(({name,value})=>request.cookies.set(name,value));
     response=NextResponse.next({request});
     cookiesToSet.forEach(({name,value,options})=>response.cookies.set(name,value,options));
    }
   }
  });
  // getUser verifies the access token with Supabase and refreshes expired sessions.
  await supabase.auth.getUser();
 }
 response.headers.set('X-Content-Type-Options','nosniff');
 response.headers.set('X-Frame-Options','DENY');
 response.headers.set('Referrer-Policy','strict-origin-when-cross-origin');
 response.headers.set('Permissions-Policy','camera=(), microphone=(), geolocation=()');
 if(process.env.NODE_ENV==='production')response.headers.set('Strict-Transport-Security','max-age=63072000; includeSubDomains; preload');
 return response;
}
export const config={matcher:['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)']};