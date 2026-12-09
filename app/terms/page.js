import Link from 'next/link';
import { BOOKING_ONLINE, ADDRESS, ADVANCE_PER_PERSON, PLATFORM_FEE, PLATFORM_FEE_PCT, PEAK, WEEKDAY_OFFER, EMAIL, GRIEVANCE, wa } from '@/lib/site';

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
        <p>Surf Brothers is run by Whimsical Adventures, a partnership firm, at {ADDRESS.slice(1).join(', ')}.</p>

        <h2>Booking and payment</h2>
        <ul>
          <li><b>Stay &amp; Surf packages:</b> a {inr(ADVANCE_PER_PERSON)} advance per person confirms your booking. {BOOKING_ONLINE
            ? <>You pay it on our BookingSutra page. BookingSutra adds a {PLATFORM_FEE_PCT}% platform fee on the advance ({inr(PLATFORM_FEE)} per person), which goes to them, not us.</>
            : <>Message us on WhatsApp with your dates and we'll send you the payment details.</>} You pay the rest of the package price to us at check-in.</li>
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

        <h2>Check-in and ID</h2>
        <ul>
          <li>Check-in is from 1:00 PM, and check-out is by 11:00 AM.</li>
          <li>Every guest must show a valid government-issued photo ID at check-in. We use it only for verification, our guest records and legal compliance. See our <Link href="/privacy">privacy policy</Link> for how we store it and when we delete it.</li>
          <li>All AC rooms are shared, mixed bunk-bed dorms, except Room 1, which is for women only.</li>
        </ul>

        <h2>Foreign guests</h2>
        <ul>
          <li>All foreign nationals, including OCI cardholders, need a valid passport and visa, or OCI documents, at check-in.</li>
          <li>Indian law requires us to report your arrival and departure to the immigration authorities (Form III, earlier called Form C) within 24 hours. We record the details we need for this at check-in.</li>
          <li>Questions about foreign guest registration? Ask the management team.</li>
        </ul>

        <h2>Children and minors</h2>
        <p>Families and younger travellers are welcome. The safety of children comes first, so:</p>
        <ul>
          <li>Guests under 18 must be accompanied by a parent or legal guardian during their stay.</li>
          <li>A parent or legal guardian must give consent before a minor takes part in surfing, kayaking or any other adventure activity.</li>
          <li>Age and activity-specific safety requirements must be met before a minor takes part.</li>
          <li>Parents or guardians are responsible for supervising minors outside organised activity sessions.</li>
          <li>Minors can't book or check in on their own without an accompanying parent or legal guardian.</li>
        </ul>
        <p>We can restrict anyone's participation in an activity if its safety requirements aren't met.</p>

        <h2>Questions or complaints</h2>
        <p>Talk to us first. We'd rather fix things on the spot. Our contact for complaints is {GRIEVANCE.name}, {GRIEVANCE.role}: <a href={`mailto:${EMAIL.value}`}>{EMAIL.value}</a> or {GRIEVANCE.phoneLabel}. See our <Link href="/privacy">privacy policy</Link> for how we handle your information.</p>
      </div>
    </section>
  );
}
