import { ADDRESS, EMAIL, PHONE_LABEL } from '@/lib/site';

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
        <p>Surf Brothers, {ADDRESS.slice(1).join(', ')}. You can reach us at <a href={`mailto:${EMAIL.value}`}>{EMAIL.value}</a> or {PHONE_LABEL}.</p>

        <h2>What we collect</h2>
        <ul>
          <li><b>When you ask or book:</b> your name, phone number, email, dates, group size and anything you tell us, such as food preferences.</li>
          <li><b>When you pay:</b> payments go through BookingSutra. We don't see or store your card or UPI details. BookingSutra's own privacy policy covers what they handle.</li>
          <li><b>At check-in:</b> a government photo ID for each guest, because the law requires us to keep a guest register. For guests who aren't Indian citizens, we also record passport and visa details and report the stay to the Bureau of Immigration (Form C), as the law requires.</li>
          <li><b>For your safety in the water:</b> whether you can swim and any injury or condition you choose to tell us about, so the coaches can look after you.</li>
          <li><b>Photos and videos:</b> we film sessions and life at the hostel for our Instagram and YouTube. If you'd rather not appear, tell us at check-in. If you see yourself in a post and want it taken down, message us and we'll remove it.</li>
        </ul>

        <h2>This website</h2>
        <p>You can browse the site without giving us anything. It doesn't use advertising trackers. Like any website, our hosting providers keep basic technical logs (such as IP address and browser type) to keep the site running and secure. Some pictures on the site load from Google and Instagram, which may see that your browser requested them. If we add visit statistics later, we'll say so here first.</p>

        <h2>Why we use it</h2>
        <ul>
          <li>To confirm and run your booking, and to reply when you message us.</li>
          <li>To keep you safe during surf lessons, kayaking and other activities.</li>
          <li>To meet legal duties, such as the guest register and Form C.</li>
        </ul>

        <h2>Who we share it with</h2>
        <ul>
          <li>BookingSutra, which runs our bookings and payments.</li>
          <li>WhatsApp, email and phone providers, when you contact us through them.</li>
          <li>Government authorities, only where the law requires it.</li>
        </ul>

        <h2>How long we keep it</h2>
        <p>We keep booking details for as long as we need them for your stay, our accounts and the law. We keep ID details only for as long as the law requires for guest records, and then delete them.</p>

        <h2>Your choices</h2>
        <p>You can ask us what information we hold about you, ask us to correct it, or ask us to delete it where the law allows. You can also withdraw any consent you've given, for example to appear in our photos. Write to <a href={`mailto:${EMAIL.value}`}>{EMAIL.value}</a> with "Privacy" in the subject line and we'll reply as soon as we can, usually within a week. If you're not happy with our answer, you can take your complaint to the Data Protection Board of India.</p>

        <h2>Changes</h2>
        <p>If we change how we use your information, we'll update this page and the date at the top.</p>
      </div>
    </section>
  );
}
