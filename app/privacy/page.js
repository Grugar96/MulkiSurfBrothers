import { BOOKING_ONLINE, ADDRESS, EMAIL, GRIEVANCE } from '@/lib/site';

export const metadata = {
  alternates: { canonical: '/privacy' },
  title: 'Privacy policy',
  description: 'What personal information Surf Brothers collects when you book or stay with us in Mulki, why, who we share it with, and how to reach us about it.',
};

const UPDATED = '9 December 2026';

export default function Privacy() {
  return (
    <section className="section legal">
      <div className="wrap legal-wrap">
        <p className="label">Last updated {UPDATED}</p>
        <h1>Privacy policy</h1>
        <p className="lead">We keep this simple. We collect what we need to host you safely and run your booking, and nothing else. We never sell your information.</p>

        <h2>Who we are</h2>
        <p>Surf Brothers is run by Whimsical Adventures, a partnership firm, at {ADDRESS.slice(1).join(', ')}. Our privacy contact is {GRIEVANCE.name}, {GRIEVANCE.role}: <a href={`mailto:${EMAIL.value}`}>{EMAIL.value}</a> or {GRIEVANCE.phoneLabel}.</p>

        <h2>What we collect</h2>
        <ul>
          <li><b>When you ask or book:</b> your name, phone number, email, dates, group size and anything you tell us, such as food preferences.</li>
          <li><b>When you pay:</b> {BOOKING_ONLINE ? "payments go through BookingSutra. We don't see or store your card or UPI details. BookingSutra's own privacy policy covers what they handle." : "we record the amount and date you paid. If you pay by UPI or bank transfer, your bank or UPI app handles the payment, and we don't see your card or bank login."}</li>
          <li><b>At check-in:</b> a valid government-issued ID for every guest, for verification, our guest records and legal compliance. For foreign nationals, including OCI cardholders, we also record passport, visa or OCI details and report arrival and departure to the immigration authorities (Form III, earlier Form C), as the law requires.</li>
          <li><b>For your safety in the water:</b> whether you can swim and any injury or condition you choose to tell us about, so the coaches can look after you.</li>
          <li><b>Photos and videos:</b> we film sessions and life at the hostel for our Instagram and YouTube. If you'd rather not appear, tell us at check-in. If you see yourself in a post and want it taken down, message us and we'll remove it.</li>
        </ul>

        <h2>This website</h2>
        <p>You can browse the site without giving us anything. It doesn't use advertising trackers. Like any website, our hosting providers keep basic technical logs (such as IP address and browser type) to keep the site running and secure. Some pictures on the site load from Google and Instagram, which may see that your browser requested them. We count visits with Umami, which sets no cookies and doesn't identify you. It tells us things like which pages people read and how many tap the WhatsApp or booking buttons, so we can improve the site.</p>

        <h2>Why we use it</h2>
        <ul>
          <li>To confirm and run your booking, and to reply when you message us.</li>
          <li>To keep you safe during surf lessons, kayaking and other activities.</li>
          <li>To meet legal duties, such as the guest register and Form C.</li>
        </ul>

        <h2>Who we share it with</h2>
        <ul>
          {BOOKING_ONLINE && <li>BookingSutra, which runs our bookings and payments.</li>}
          <li>WhatsApp, email and phone providers, when you contact us through them.</li>
          <li>Government authorities, only where the law requires it.</li>
        </ul>

        <h2>How long we keep it</h2>
        <p>ID documents and personal details are kept securely, and only authorised staff can see them. We keep guest records only for the period applicable laws and legitimate business needs require. When that period ends, we securely delete or destroy them, unless the law requires us to keep them longer. We never sell your information or share it for marketing.</p>

        <h2>Your choices</h2>
        <p>You can ask us what information we hold about you, ask us to correct it, or ask us to delete it where the law allows. You can also withdraw any consent you've given, for example to appear in our photos. Write to {GRIEVANCE.name} at <a href={`mailto:${EMAIL.value}`}>{EMAIL.value}</a> with "Privacy" in the subject line and we'll reply as soon as we can, usually within a week. If you're not happy with our answer, you can take your complaint to the Data Protection Board of India.</p>

        <h2>Changes</h2>
        <p>If we change how we use your information, we'll update this page and the date at the top.</p>
      </div>
    </section>
  );
}
