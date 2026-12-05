import './globals.css';
import SiteHeader from '@/components/site-header';
import {createClient} from '@/lib/supabase/server';

export const metadata={title:'WIBUDESU — Your Anime, Your World',description:'Temukan dan tonton anime favoritmu di WIBUDESU.',applicationName:'WIBUDESU'};
export default async function RootLayout({children}){
 const supabase=await createClient();
 const {data:{user}}=supabase?await supabase.auth.getUser():{data:{user:null}};
 return <html lang="id"><body><SiteHeader initialAuthenticated={Boolean(user)}/><main>{children}</main><footer className="site-footer"><span>WIBUDESU</span><p>Your Anime, Your World.</p><small>© {new Date().getFullYear()} WIBUDESU</small></footer></body></html>;
}