import Link from 'next/link';
import { ADVANCE_PER_PERSON, PLATFORM_FEE, PLATFORM_FEE_PCT, PEAK, WEEKDAY_OFFER, EMAIL, PHONE_LABEL, wa } from '@/lib/site';

export const metadata = {
  alternates: { canonical: '/terms' },
  title: 'Booking terms',
  description: 'How booking, payment, the advance, refunds, peak prices and safety work at Surf Brothers in Mulki, Karnataka.',
};

const UPDATED = '9 December 2026';
const inr = (n) => '₹' + n.toLocaleString('en-IN');

export default function Terms() {
  return (
    <section className="section legal">
      <div className="wrap legal-wrap">
        <p className="label">Last updated {UPDATED}</p>
        <h1>Booking terms</h1>
        <p className="lead">The short version: pay a small advance to hold your spot, pay the rest when you arrive, and listen to the coaches in the water. The details are below.</p>

        <h2>Booking and payment</h2>
        <ul>
          <li><b>Stay &amp; Surf packages:</b> a {inr(ADVANCE_PER_PERSON)} advance per person confirms your booking. You pay it on our BookingSutra page. BookingSutra adds a {PLATFORM_FEE_PCT}% platform fee on the advance ({inr(PLATFORM_FEE)} per person), which goes to them, not us. You pay the rest of the package price to us at check-in.</li>
          <li><b>Surf Only:</b> the full amount is paid when you book.</li>
          <li><b>Peak season:</b> peak prices apply from {PEAK.when}. Peak and regular prices are both shown on the <Link href="/stay#packages">Stay page</Link>.</li>
          <li><b>Weekday offer:</b> {inr(WEEKDAY_OFFER)} off Stay &amp; Surf packages with code WEEKDAY1000, for Monday to Thursday check-ins. Not valid in peak season, subject to availability, not for Surf Only and not combinable with other offers.</li>
        </ul>

        <h2>Cancellations and refunds</h2>
        <ul>
          <li>The Stay &amp; Surf advance is non-refundable.</li>
          <li>Surf Only bookings can't be refunded after booking.</li>
          <li>Plans changed? <a href={wa('Hi Surf Brothers! My plans have changed for my booking.')} target="_blank" rel="noopener">Message us</a> as early as you can and we'll see what we can do.</li>
        </ul>

        <h2>Sea and weather</h2>
        <p>Surf sessions depend on the ocean and the weather. Each morning the coaches check the forecast and look at the beach before deciding. If they decide the sea isn't safe, their call is final.</p>

        <h2>Safety</h2>
        <ul>
          <li>Surfing, kayaking and the other activities are water and outdoor sports, and they carry some risk. You take part at your own risk.</li>
          <li>Follow the instructors' directions in and out of the water.</li>
          <li>Tell us about any injury, medical condition or medication that could affect you in the water.</li>
          <li>No surfing or kayaking after drinking alcohol or taking drugs.</li>
        </ul>

        <h2>Check-in</h2>
        <ul>
          <li>Check-in is from 1:00 PM, and check-out is by 11:00 AM.</li>
          <li>Every guest needs a valid government photo ID at check-in. Guests who aren't Indian citizens need their passport and a valid visa, because we have to report your stay to the Bureau of Immigration within 24 hours.</li>
          <li>All AC rooms are shared, mixed bunk-bed dorms, except Room 1, which is for women only.</li>
        </ul>

        <h2>Questions or complaints</h2>
        <p>Talk to us first. We'd rather fix things on the spot. Write to <a href={`mailto:${EMAIL.value}`}>{EMAIL.value}</a> or call {PHONE_LABEL}. See our <Link href="/privacy">privacy policy</Link> for how we handle your information.</p>
      </div>
    </section>
  );
}
