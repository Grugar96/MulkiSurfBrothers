import { Oswald, Roboto, Caveat } from 'next/font/google';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import JsonLd from '@/components/JsonLd';
import Analytics from '@/components/Analytics';
import ScrollEffects from '@/components/ScrollEffects';
import Sky from '@/components/Sky';
import Thoranam, { THORANAM_SCRIPT } from '@/components/Thoranam';
import { SITE_URL } from '@/lib/site';

const oswald = Oswald({ subsets: ['latin'], weight: ['500', '600'], variable: '--font-oswald', display: 'swap' });
const roboto = Roboto({ subsets: ['latin'], weight: ['400', '500', '700'], variable: '--font-roboto', display: 'swap' });
const caveat = Caveat({ subsets: ['latin'], weight: ['600'], variable: '--font-caveat', display: 'swap' });

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Surf Brothers · Surf stay & lessons in Mulki, near Mangaluru', template: '%s | Surf Brothers' },
  description: 'A surf stay in a quiet coastal village in Mulki, Karnataka. Beginner surf lessons (no swimming needed), AC hostel dorms and tents, sunsets, kayaking and a crew that plans your days.',
  openGraph: { title: 'Surf Brothers — Stay • Surf • Belong', description: 'Surf lessons, sunsets, a stay under the palms and good people in Mulki, Karnataka.', images: ['/img/sunset-board.jpg'], type: 'website' },
};

export const viewport = { themeColor: '#3B96B5' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${oswald.variable} ${roboto.variable} ${caveat.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: THORANAM_SCRIPT }} /></head>
      <body>
        <Thoranam />
        {/* Shared paint-grain filter for the painted icons (components/Doodle.js) */}
        <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
          <filter id="sb-paint" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="1.5" numOctaves="1" seed="9" result="n" />
            <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -24 18.6" result="speck" />
            <feComposite in="SourceGraphic" in2="speck" operator="in" />
          </filter>
        </svg>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <Analytics />
        <JsonLd />
        <ScrollEffects />
        <Sky />
      </body>
    </html>
  );
}
