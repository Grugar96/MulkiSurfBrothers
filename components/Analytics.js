'use client';
import Script from 'next/script';
import { useEffect } from 'react';

// Umami Cloud (cookieless, free Hobby plan). Off until NEXT_PUBLIC_UMAMI_ID is set.
// Counts the taps that matter as named events, so we can see which pages lead to bookings.
const ID = process.env.NEXT_PUBLIC_UMAMI_ID;

function kind(href) {
  if (!href) return null;
  if (href.includes('bookingsutra.com')) return 'Book on BookingSutra';
  if (href.includes('wa.me')) return 'WhatsApp';
  if (href.startsWith('tel:')) return 'Call';
  if (href.startsWith('mailto:')) return 'Email';
  if (href.includes('instagram.com')) return 'Instagram';
  if (href.includes('google.com/maps') || href.includes('maps.app.goo.gl')) return 'Directions';
  return null;
}

export default function Analytics() {
  useEffect(() => {
    if (!ID) return;
    const onClick = (e) => {
      const a = e.target.closest && e.target.closest('a[href]');
      const name = a && kind(a.getAttribute('href'));
      if (!name || !window.umami) return;
      const label = (a.textContent || a.getAttribute('aria-label') || '').trim().slice(0, 60);
      window.umami.track(name, { page: location.pathname, label });
    };
    document.addEventListener('click', onClick, { capture: true });
    return () => document.removeEventListener('click', onClick, { capture: true });
  }, []);
  if (!ID) return null;
  return <Script src="https://cloud.umami.is/script.js" data-website-id={ID} strategy="afterInteractive" />;
}
