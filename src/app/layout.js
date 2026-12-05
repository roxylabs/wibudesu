import './globals.css';
import SiteHeader from '@/components/site-header';

export const metadata = {
  title: 'WIBUDESU — Your Anime, Your World',
  description: 'Temukan dan tonton anime favoritmu di WIBUDESU.',
  applicationName: 'WIBUDESU',
};

export default function RootLayout({ children }) {
  return <html lang="id"><body><SiteHeader/><main>{children}</main><footer className="site-footer"><span>WIBUDESU</span><p>Your Anime, Your World.</p><small>© {new Date().getFullYear()} WIBUDESU</small></footer></body></html>;
}