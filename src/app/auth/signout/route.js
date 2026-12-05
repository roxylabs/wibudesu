import {NextResponse} from 'next/server';
import {createClient} from '@/lib/supabase/server';
export async function POST(request){
 const origin=request.headers.get('origin');
 if(origin&&origin!==new URL(request.url).origin)return new NextResponse('Forbidden',{status:403});
 const supabase=await createClient();
 if(supabase)await supabase.auth.signOut();
 const response=NextResponse.redirect(new URL('/login?status=signed-out',request.url),303);
 response.headers.set('Cache-Control','no-store');
 return response;
}