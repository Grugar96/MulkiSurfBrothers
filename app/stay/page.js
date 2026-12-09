import Wavy from '@/components/Wavy';
import Link from 'next/link';
import { WarliPalm } from '@/components/kit/Warli';
import StayScene from '@/components/StayScene';
import { SocialLink } from '@/components/Social';
import Illo from '@/components/Illo';
import { PackageCards, WaveSection, BookingBand, Ticks, PackageIncludes } from '@/components/Sections';
import { ROOMS, PACKAGE_DAYS, PACKAGE_PRICE, MEALS, PEAK, POLICY, wa, bookHref } from '@/lib/site';

export const revalidate = 3600;

export const metadata = { alternates: { canonical: '/stay' }, title: 'Stay', description: 'Camping and AC hostel rooms by the backwaters in Mulki, booked as Stay & Surf packages from ₹8,000 per person.' };

const inr = (n) => '₹' + n.toLocaleString('en-IN');

const DAY = [
  ['Morning', 'Surf session', 'Two hours with your instructors: theory on the sand, drills, then into the water.', 'popup', '/img/beach-theory.jpg'],
  ['After surf', 'Ice bath recovery', 'Cold plunge, then breakfast from the open kitchen or the meal plan.', 'icebath', null],
  ['Afternoon', 'Slow time', 'Cycling, hammocks, work on the Wi-Fi, or a paddle on the river.', 'cycle', '/img/kayak-river.jpg'],
  ['Sunset', 'Beach evenings', 'Volleyball, football and the sun going down over the Arabian Sea.', 'sunset', '/img/sunset-board.jpg'],
  ['Night', 'Bonfire & music', 'Karaoke, movie nights and, from October to March, a night kayak on the glowing river.', 'bonfire', '/img/night-volley.jpg'],
];

function DayMedia({ src, alt, icon }) {
  if (!src) return <div className="day-media day-empty"><Illo name={icon} /><span>photo coming soon</span></div>;
  if (src.endsWith('.mp4')) return <div className="day-media"><video src={src} muted loop playsInline autoPlay preload="metadata" aria-label={alt} /></div>;
  return <div className="day-media"><img src={src} alt={alt} loading="lazy" /></div>;
}

export default function Stay() {
  return (
    <>
      <section className="page-hero band-deep stay-hero">
        <div className="wrap">
          <div className="band-head"><Wavy as="p" className="label eyebrow" style={{ margin: 0 }}>{"Stay by the backwaters"}</Wavy></div>
          <h1 className="poster"><span><i>Sleep by</i></span><span><i>the river.</i></span></h1>
          <p className="lead">Tucked away among palms and mangroves on the Shambhavi backwater, a short walk from the sea. Two ways to stay: a tent under the palms or an AC room in the hostel. Both come with a surf lesson every day.</p>
        </div>
        <StayScene />
      </section>
      <WaveSection bg="--sb-offwhite" n={0}>
        <div className="section-head" style={{ marginTop: '3rem' }}><div><Wavy as="p" className="label eyebrow">{"Two ways to stay"}</Wavy><h2>Pick your room</h2></div></div>
        <div className="cards-3" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))' }}>
          {Object.entries(ROOMS).map(([k, r]) => (
            <article className="card reveal" key={k} style={{ padding: 0, overflow: 'hidden' }}>
              <img src={r.img} alt={r.alt} loading="lazy" style={{ width: '100%', aspectRatio: '16/9', objectFit: 'cover' }} />
              <div style={{ padding: 'clamp(1.25rem, 2.5vw, 2rem)', display: 'flex', flexDirection: 'column', flex: 1 }}>
                <p className="label">{k === 'ac' ? 'All hostel rooms are AC' : 'Under the palms'}</p>
                <h3>{r.name}</h3>
                <p>{r.desc}</p>
                <Ticks items={r.feats} icons />
                <p className="price">From {inr(PACKAGE_PRICE[k][3])}<small>/ person · 3 days with surfing</small></p>
                <p className="small muted">Peak ({PEAK.when}): from {inr(PEAK.package[k][3])}</p>
                <a className={`btn ${k === 'ac' ? 'btn-primary' : 'btn-secondary'}`} href={bookHref(`Hi Surf Brothers! I'd like to book a stay in the ${r.short.toLowerCase()}.`)} target="_blank" rel="noopener">Book {r.short.toLowerCase()}</a>
              </div>
            </article>
          ))}
        </div>
        <p className="fineprint">Rooms are booked as Stay &amp; Surf packages. See every package and price <Link href="#packages">below</Link>. Optional daily meals: veg {inr(MEALS.veg.rate)} or non-veg {inr(MEALS.nonveg.rate)} per person per day.</p>
        <PackageIncludes />
      </WaveSection>
      <section className="section" style={{ background: 'var(--sb-white)' }}>
        <div className="wrap two-col">
          <div className="reveal">
            <Wavy as="p" className="label eyebrow">{"House rules"}</Wavy>
            <h2 style={{ fontSize: 'var(--fs-h2)' }}>Three simple ones</h2>
            <div style={{ fontSize: '1.15rem' }}><Ticks icons items={["Respect the ocean.", "Respect each other.", "Leave the place better."]} /></div>
            {/* placeholder: check-in/out times and quiet hours carried over from the draft site */}
            <p className="muted">Check-in from 1:00 PM, check-out by 11:00 AM. Quiet hours after 11 PM, because we're up early for the surf.</p>
            <div className="kit-inline"><WarliPalm size={120} title="" /><Wavy className="hand">Slow down. Stay awhile.</Wavy></div>
          </div>
          <div className="reveal"><img src="/img/morning-tea.jpg" alt="Morning tea on the beach" style={{ borderRadius: 20, transform: 'rotate(2deg)', aspectRatio: '4/5', objectFit: 'cover', width: '100%', height: 'auto' }} loading="lazy" width="1050" height="1400" /></div>
        </div>
      </section>
      <WaveSection bg="--sb-offwhite" n={1} id="packages">
        <div className="section-head" style={{ marginTop: '3rem' }}><div><Wavy as="p" className="label eyebrow">{"Stay & Surf packages"}</Wavy><h2>How many days have you got?</h2><p className="muted">One price per person covers your bed and a surf lesson every day. Ice baths, cycles and bonfire nights come with it.</p></div></div>
        <PackageCards />
        <div className="two-col" style={{ marginTop: '2.5rem' }}>
          <div className="reveal">
            <table className="price-table">
              <thead><tr><th scope="col">Package</th><th scope="col" className="num">Camping</th><th scope="col" className="num">AC hostel</th></tr></thead>
              <tbody>{PACKAGE_DAYS.map((d) => <tr key={d}><td>{d} days / {d - 1} nights</td><td className="num">{inr(PACKAGE_PRICE.camp[d])}</td><td className="num">{inr(PACKAGE_PRICE.ac[d])}</td></tr>)}</tbody>
            </table>
            <p className="fineprint">Per person, accommodation + surfing. Optional daily meals: veg {inr(MEALS.veg.rate)} · non-veg {inr(MEALS.nonveg.rate)} per day.</p>
            <table className="price-table peak-table" id="peak">
              <caption>Peak season · {PEAK.when}</caption>
              <thead><tr><th scope="col">Package</th><th scope="col" className="num">Camping</th><th scope="col" className="num">AC hostel</th></tr></thead>
              <tbody>{PACKAGE_DAYS.map((d) => <tr key={d}><td>{d} days / {d - 1} nights</td><td className="num">{inr(PEAK.package.camp[d])}</td><td className="num">{inr(PEAK.package.ac[d])}</td></tr>)}</tbody>
            </table>
            <p className="fineprint">{PEAK.perks.join('. ')}.</p>
          </div>
          <div className="reveal">
            <div className="offer-box">
              
              <div><h3>Surf into savings</h3><ul>{POLICY.offer.map((x) => <li key={x}>{x}</li>)}</ul></div>
            </div>
            <p className="label" style={{ marginTop: '1.75rem' }}>Booking information</p>
            <ul className="policy">{POLICY.package.map((x) => <li key={x}>{x}</li>)}<li>{POLICY.general}</li></ul>
            <p className="small muted" style={{ marginTop: '1rem' }}>Groups and longer stays: <SocialLink kind="whatsapp" href={wa("Hi! I'd like a custom package for a group / long stay.")}>message us on WhatsApp</SocialLink></p>
          </div>
        </div>
      </WaveSection>
      <section className="section" style={{ background: 'var(--sb-white)' }} aria-labelledby="day-title">
        <div className="wrap two-col day-wrap">
          <div className="reveal day-intro">
            <Wavy as="p" className="label eyebrow">{"A day at Surf Brothers"}</Wavy>
            <h2 id="day-title" style={{ fontSize: 'var(--fs-h2)' }}>How a day usually goes</h2>
            <p className="muted">The ocean sets the timetable, so times move with the tide.</p>
            <Wavy className="hand">The only meeting is with the ocean.</Wavy>
          </div>
          <ol className="day-list">
            {DAY.map(([t, h, p, icon, media]) => (
              <li className="day-item reveal" key={t}>
                <DayMedia src={media} alt={h} icon={icon} />
                <div className="day-text">
                  <div className="day-time"><Wavy>{t}</Wavy></div>
                  <h3>{h}</h3><p>{p}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <BookingBand title={<>Book a bed<br />by the river.</>} href={bookHref()} btn="Plan your stay" figure="palm" />
    </>
  );
}
