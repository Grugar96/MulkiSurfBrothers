'use client';
import { useState } from 'react';
import Illo from './Illo';
import { wa, MAPS } from '@/lib/site';

// The screen after the last step: the booking as a surf ticket.
// status 'paid'             → webhook confirmed payment (PAID stamp, share, calendar, directions)
// status 'pending'          → hold active / payment link or awaiting webhook settlement
// status 'needs_resolution' → payment captured after hold expiry and beds filled; manual reschedule/refund needed
const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://mulki-surf-brothers.vercel.app';

function Barcode({ text }) {
  // decorative bars derived from the booking ref, so each ticket looks its own
  const bars = []; let x = 0;
  for (const ch of String(text || 'SB').replace(/-/g, '')) {
    const c = ch.charCodeAt(0);
    for (let k = 0; k < 3; k++) { const w = 1 + ((c >> k) & 1) * 2; bars.push(<rect key={x} x={x} y="0" width={w} height="34" />); x += w + 1 + ((c >> (k + 2)) & 1); }
  }
  return <svg className="tk-bars" viewBox={`0 0 ${x} 34`} preserveAspectRatio="none" aria-hidden="true">{bars}</svg>;
}

const icsDate = (d) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;

export default function SurfTicket({ status, bookingRef, title, who, guests, checkIn, checkOut, nights, room, extras, paidNow, dueLater, total, levels, summaryText, fmt, onReset }) {
  const [copied, setCopied] = useState(false);
  const paid = status === 'paid';
  const needsResolution = status === 'needs_resolution';
  const range = `${fmt(checkIn, { day: 'numeric', month: 'short' })} – ${fmt(checkOut, { day: 'numeric', month: 'short', year: 'numeric' })}`;
  const shareText = `I'm going surfing in Mulki! ${title} with Mulki Surf Brothers, ${range}. Come along:`;

  const share = async () => {
    if (navigator.share) { try { await navigator.share({ title: 'My Mulki surf trip', text: shareText, url: SITE }); } catch (e) { /* closed */ } return; }
    window.open(`https://wa.me/?text=${encodeURIComponent(`${shareText} ${SITE}`)}`, '_blank', 'noopener');
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(`${title} · ${range} · ${guests} ${guests > 1 ? 'guests' : 'guest'} · Booking ${bookingRef}`); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch (e) { /* ignore */ }
  };
  const calendar = () => {
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Mulki Surf Brothers//Booking//EN', 'BEGIN:VEVENT',
      `UID:${bookingRef}@mulkisurfbrothers`, `DTSTART;VALUE=DATE:${icsDate(checkIn)}`, `DTEND;VALUE=DATE:${icsDate(new Date(checkOut.getFullYear(), checkOut.getMonth(), checkOut.getDate() + 1))}`,
      `SUMMARY:Surf trip · Mulki Surf Brothers (${bookingRef})`, `DESCRIPTION:${title}\\, ${guests} ${guests > 1 ? 'guests' : 'guest'}. Questions? WhatsApp +91 99721 58288`,
      'LOCATION:Mulki Surf Brothers\\, Bappanadu\\, Mulki\\, Karnataka 574154', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    const a = document.createElement('a'); a.href = url; a.download = `surf-trip-${bookingRef}.ics`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="tk-wrap">
      <header className="tk-head">
        <p className="tk-eyebrow">{paid ? 'you’re booked' : needsResolution ? 'needs a quick call' : 'almost there'}</p>
        <h2>{paid ? 'See you in the water' : needsResolution ? 'We received your payment' : 'Your spot is held'}</h2>
        <p className="tk-lede">{paid
          ? <>Payment received. Your ticket is below. Share it, save it, and we’ll see you in Mulki.</>
          : needsResolution
            ? <>Your payment came through after the hold window closed and those beds filled up. Message us below so our team can confirm alternate dates or issue an immediate refund.</>
            : <>Your spot is temporarily held while payment finishes. Tap below to message us on WhatsApp or request a direct payment link.</>}</p>
      </header>

      <article className={`tk ${paid ? 'is-paid' : 'is-pending'}`} aria-label="Your surf ticket">
        <div className="tk-top">
          <img src="/img/logo-mark.png" alt="" width="54" height="54" className="tk-logo" />
          <div><p className="tk-brand">Mulki Surf Brothers</p><p className="tk-kind">Surf pass · {title}</p></div>
          <span className={`tk-stamp ${paid ? 'paid' : 'held'}`}>{paid ? 'Paid' : needsResolution ? 'Review' : 'Held'}</span>
          <svg className="tk-wave" viewBox="0 0 400 18" preserveAspectRatio="none" aria-hidden="true"><path d="M0 9 Q25 0 50 9 T100 9 T150 9 T200 9 T250 9 T300 9 T350 9 T400 9 V18 H0Z" /></svg>
        </div>

        <div className="tk-body">
          <div className="tk-dates">
            <div><span>Check-in</span><b>{fmt(checkIn, { day: 'numeric', month: 'short' })}</b><small>{fmt(checkIn, { weekday: 'long' })}</small></div>
            <Illo name="ride" size={46} className="tk-mid" />
            <div className="r"><span>{nights ? 'Check-out' : 'Last day'}</span><b>{fmt(checkOut, { day: 'numeric', month: 'short' })}</b><small>{fmt(checkOut, { weekday: 'long' })}</small></div>
          </div>
          <dl className="tk-grid">
            <div><dt>Surfer{guests > 1 ? 's' : ''}</dt><dd>{who}</dd></div>
            <div><dt>Guests</dt><dd>{guests}</dd></div>
            {room && <div><dt>Stay</dt><dd>{room}{nights ? ` · ${nights} night${nights > 1 ? 's' : ''}` : ''}</dd></div>}
            {levels && <div><dt>Level</dt><dd>{levels}</dd></div>}
            {extras && <div className="wide"><dt>Extras</dt><dd>{extras}</dd></div>}
          </dl>
        </div>

        <div className="tk-tear" aria-hidden="true" />

        <div className="tk-stub">
          <div className="tk-money">
            <div><span>{paid || needsResolution ? 'Paid' : 'To pay now'}</span><b>{paidNow}</b></div>
            {dueLater && <div><span>At check-in</span><b>{dueLater}</b></div>}
            <div className="muted"><span>Trip total</span><b>{total}</b></div>
          </div>
          <div className="tk-code"><Barcode text={bookingRef} /><p>{bookingRef}</p></div>
        </div>
      </article>

      <div className="tk-actions">
        {!paid && <a className="btn btn-primary tk-main" href={wa(`${summaryText}\nBooking ref: ${bookingRef}\n${needsResolution ? 'Payment captured after hold expiry — please help reschedule or refund.' : 'Please send the payment link.'}`)}>{needsResolution ? 'Resolve with us on WhatsApp' : 'Get payment link on WhatsApp'}</a>}
        <button type="button" className={`btn ${paid ? 'btn-primary tk-main' : 'btn-secondary'}`} onClick={share}>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          Share my trip
        </button>
        <div className="tk-mini">
          <button type="button" onClick={calendar}>Add to calendar</button>
          <a href={MAPS} target="_blank" rel="noopener">Directions</a>
          <button type="button" onClick={copy}>{copied ? 'Copied' : 'Copy details'}</button>
        </div>
      </div>

      <ol className="tk-next">
        <li><b>{paid ? 'Confirmation' : needsResolution ? 'Immediate follow-up' : 'Payment link'}</b><span>{paid ? 'We’ll message you on WhatsApp to say hi and answer anything.' : needsResolution ? 'Our camp lead has flagged your payment and will reschedule or refund right away.' : 'We send it on WhatsApp. Once paid, your ticket says Paid.'}</span></li>
        <li><b>Before you come</b><span>We share what to pack and how to reach us.</span></li>
        <li><b>On arrival</b><span>{dueLater ? `Settle the rest (${dueLater}) at check-in, then straight to the beach.` : 'Nothing to pay at check-in. Straight to the beach.'}</span></li>
      </ol>
      <p className="tk-foot">
        Questions? <a href={wa(`Hi! About my booking ${bookingRef}`)}>WhatsApp us</a>
        {' · '}<a href="/">Back to home</a>
        {onReset ? <> · <button type="button" onClick={onReset} style={{ background: 'none', border: 0, padding: 0, color: 'inherit', font: 'inherit', textDecoration: 'underline', cursor: 'pointer' }}>Book another trip</button></> : null}
      </p>
    </div>
  );
}
