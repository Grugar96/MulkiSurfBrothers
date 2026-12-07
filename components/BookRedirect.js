'use client';
import { useEffect } from 'react';
import { BOOKING_URL, bookHref, wa, PHONES } from '@/lib/site';

// /book: sends people to our BookingSutra page once BOOKING_URL is set; until then, WhatsApp or a call.
export default function BookRedirect() {
  useEffect(() => { if (BOOKING_URL) window.location.replace(BOOKING_URL); }, []);
  return (
    <div className="book-soon">
      <p className="hand">{BOOKING_URL ? 'taking you to booking' : 'book with a message'}</p>
      <h1>{BOOKING_URL ? 'One moment…' : 'Book on WhatsApp'}</h1>
      <p className="lead">{BOOKING_URL
        ? 'Opening our booking page. If nothing happens, use the button below.'
        : 'Online booking is moving to a new home and will be back soon. For now, send us your dates and how many of you are coming, and we confirm your spot and send a payment link.'}</p>
      <div className="btn-row">
        <a className="btn btn-primary" href={bookHref()} target="_blank" rel="noopener">{BOOKING_URL ? 'Open booking' : 'Message us on WhatsApp'}</a>
        <a className="btn btn-secondary" href={`tel:+${PHONES[0][0]}`}>Call {PHONES[0][1]}</a>
      </div>
      {!BOOKING_URL && <p className="small">Prefer to ask first? <a href={wa('Hi Mulki Surf Brothers! I have a question before booking.')} target="_blank" rel="noopener">Ask us anything</a>.</p>}
    </div>
  );
}
