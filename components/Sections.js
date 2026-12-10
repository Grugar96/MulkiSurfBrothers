import Wavy from './Wavy';
import Link from 'next/link';
import Wave from './Wave';
import Doodle, { DoodleSvg } from './Doodle';
import WaveAnim from './WaveAnim';
import AutoScroll from './AutoScroll';
import FlowWave from './FlowWave';
import { WarliSurfer, WarliPalm, WarliSkater, WarliKayaker, WarliFrieze, Zigzag } from './kit/Warli';
import TeamClip from './TeamClip';
import { SocialLink } from './Social';
import Illo from './Illo';
import { ILLOS } from '@/lib/illustrations';
import { PACKAGES, PACKAGE_INCLUDES, PROOF, TESTIMONIALS, CREW, OWNERS, PHONES, WEEKDAY_OFFER, PEAK, wa, bookHref } from '@/lib/site';

// Picks a painted icon for a list item from its words; falls back to a painted tick.
const ILLO_RULES = [
  [/surf lesson|surf session|group surf|daily surf/i, 'popup'], [/ice bath/i, 'icebath'], [/cycl/i, 'cycle'],
  [/bonfire/i, 'bonfire'], [/karaoke|music|movie/i, 'dance'], [/kitchen|meal|cook/i, 'cook'], [/kayak/i, 'kayak'],
  [/small-batch|instructor|guidance|coach/i, 'meet'], [/surfboard|board/i, 'ride'], [/camp|tent/i, 'camp'],
  [/each other|friends|community/i, 'fun'], [/ocean|wave/i, 'crash'], [/leave the place|beach|palm/i, 'beach'], [/wi-?fi/i, 'wifi'], [/washroom|shower/i, 'drop'], [/air condition|\bac\b/i, 'snow'], [/locker/i, 'lock'], [/2-hour|hours?\b/i, 'clock'],
  [/sunset/i, 'sunset'], [/chai|tea/i, 'chai'], [/volleyball/i, 'volley'], [/skate/i, 'skate'], [/waterfall/i, 'falls'],
];
export const illoFor = (t) => (ILLO_RULES.find(([re]) => re.test(t)) || [0, null])[1];
const ICON_RULES = [
  [/surf lesson|surf session|group surf/i, 'wave'], [/2-hour|hours?\b/i, 'clock'], [/surfboard|board/i, 'board'],
  [/small-batch|instructor|guidance|coach/i, 'group'], [/ice bath/i, 'snow'], [/cycl/i, 'cycle'],
  [/bonfire|karaoke|music/i, 'fire'], [/wi-?fi/i, 'wifi'], [/kitchen|meal/i, 'pot'], [/palm/i, 'palm'],
  [/washroom|shower/i, 'drop'], [/air condition|\bac\b/i, 'snow'], [/locker/i, 'lock'],
  [/ocean/i, 'wave'], [/each other/i, 'group'], [/leave the place/i, 'palm'],
];
export const iconFor = (t) => (ICON_RULES.find(([re]) => re.test(t)) || [0, 'tick'])[1];

export function Ticks({ items, icons = false }) {
  return (
    <ul className={`ticks${icons ? ' ticks-icons' : ''}`}>
      {items.map((t) => (
        <li key={t}><span className="tick-icon" aria-hidden="true"><DoodleSvg name="tick" /></span><span>{t}</span></li>
      ))}
    </ul>
  );
}

export function Card({ label, title, price, unit = '/ guest', ticks, href, btn, primary = false, tag }) {
  return (
    <article className="card reveal">
      {tag && <span className="tag"><span>{tag}</span></span>}
      <p className="label">{label}</p>
      <h3>{title}</h3>
      <p className="price">{price}<small>{unit}</small></p>
      <Ticks items={ticks} />
      <Link className={`btn ${primary ? 'btn-primary' : 'btn-secondary'}`} href={href}>{btn}</Link>
    </article>
  );
}

const PKG_FIG = { 3: 'man', 5: 'woman', 7: 'man', 10: 'woman' };
export function PackageCards() {
  // Regular and peak prices side by side all year: guests book ahead, so a Dec 25 booking made today
  // must see the same peak price here as on BookingSutra.
  return (
    <>
    <p className="peak-note"><b>Peak</b> = {PEAK.when}. Peak stays include a daily veg brunch.</p>
    <div className="cards-4 pkg-cards">
      {PACKAGES.map((p) => (
        <article className={`card pkg${p.primary ? ' pkg-hot' : ''} reveal`} key={p.days}>
          {p.tag && <span className="tag board-tag"><span>{p.tag}</span></span>}
          <div className="pkg-top">
            <span className="pkg-num">{p.days}</span>
            <span className="pkg-unit"><span className="hand">days</span><small>{p.days - 1} nights</small></span>
          </div>
          <svg className="pkg-wave" viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true"><path d="M-50 6 q12.5 -6 25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0" /></svg>
          <h3>{p.title}</h3>
          {p.for && <p className="pkg-for">{p.for}</p>}
          {p.promise && <p className="pkg-promise">{p.promise}</p>}
          <div className="price-pair">
            <div><span>Camping</span><b>{p.camp}</b><em className="peak-price">Peak {p.peakCamp}</em></div>
            <div><span>AC hostel</span><b>{p.ac}</b><em className="peak-price">Peak {p.peakAc}</em></div>
          </div>
          <p className="small pkg-note">Per person · stay + daily surf lessons</p>
          <a className={`btn ${p.primary ? 'btn-primary' : 'btn-secondary'}`} href={bookHref(`Hi Surf Brothers! I'd like to book the ${p.days}-day Stay & Surf package.`)} target="_blank" rel="noopener">Choose {p.days} days</a>
        </article>
      ))}
    </div>
    </>
  );
}

export function PackageIncludes() {
  return (
    <div className="includes">
      <Wavy as="p" className="label eyebrow">{"Every Stay & Surf package includes"}</Wavy>
      <Ticks items={PACKAGE_INCLUDES} icons />
    </div>
  );
}

// placeholder: figures carried over from the draft site
export function ProofStrip() {
  return (
    <section className="proof" aria-label="At a glance">
      <div className="wrap">
        {PROOF.map((p) => <div key={p.label}><b>{p.value}</b><span>{p.label}</span></div>)}
      </div>
    </section>
  );
}

// placeholder: testimonials carried over from the draft site; replace with real Google reviews
// Places, never people: a guest's photo next to another reviewer's name reads as that reviewer (feedback 10 Dec).
const REVIEW_PHOTOS = ['/img/sunset-surfers.jpg', '/img/river-dusk.jpg', '/img/boat-sunset.jpg', '/img/palms-evening.jpg'];
const trim = (q, n = 230) => (q.length > n ? q.slice(0, q.lastIndexOf(' ', n)) + '…' : q);
function Voice({ t, i, hidden }) {
  const stars = Math.round(t.rating || 5);
  return (
    <figure className={`voice v${(i % 3) + 1}`} aria-hidden={hidden || undefined}>
      <div className="voice-photo"><img src={t.img || REVIEW_PHOTOS[i % REVIEW_PHOTOS.length]} alt="" loading="lazy" /></div>
      <blockquote>“{trim(t.quote)}”</blockquote>
      <figcaption>
        {t.photo && <img className="voice-avatar" src={t.photo} alt="" width="28" height="28" loading="lazy" referrerPolicy="no-referrer" />}
        <span className="voice-who"><cite>{t.url ? <a href={t.url} target="_blank" rel="noopener" tabIndex={hidden ? -1 : undefined}>{t.name}</a> : t.name}</cite><span>{t.place || (t.when ? `${t.when} · Google` : '')}</span></span>
      </figcaption>
      <span className="stars" aria-label={hidden ? undefined : `${stars} out of 5 stars`}>{'★'.repeat(stars)}</span>
    </figure>
  );
}

// Desktop: a slow, endless sideways drift (pauses on hover). Phones: a plain vertical stack.
export function Testimonials({ tone = 'ocean', google = null }) {
  const list = google?.reviews?.length ? google.reviews : TESTIMONIALS;
  return (
    <section className={`voices has-wave-top voices-${tone}`} aria-labelledby="rev-title">
      <Wave color={tone === 'charcoal' ? 'var(--sb-charcoal)' : 'var(--sb-ocean-deep)'} n={2} />
      <div className="wrap voices-head">
        <svg className="hand-arrow" viewBox="0 0 130 30" aria-hidden="true"><path d="M3 17c30-4 70-6 118-3M106 4c7 4 12 7 16 10-5 3-10 7-15 12" /></svg>
        <h2 id="rev-title" className="hand" aria-label="What our guests are saying"><Wavy>What our guests</Wavy><br /><Wavy>are saying</Wavy></h2>
        {google?.rating && <a className="g-badge" href={google.url} target="_blank" rel="noopener"><b>{google.rating.toFixed(1)}</b><span className="stars" aria-hidden="true">★★★★★</span><span>{google.count} reviews on Google</span></a>}
      </div>
      <div className="voices-rail">
        <div className="voices-track">
          {list.map((t, i) => <Voice key={t.name + i} t={t} i={i} />)}
          {list.map((t, i) => <Voice key={t.name + i + '-2'} t={t} i={i} hidden />)}
        </div>
      </div>
    </section>
  );
}

// Face slot: add a square photo per person at public/img/crew/<clip>.jpg and set face: true in CREW (lib/site.js).
function Face({ c, size = 'md' }) {
  return (
    <span className={`crew-face ${size}`} aria-hidden="true">
      {c.face ? <img src={`/img/crew/${c.clip || c.name.toLowerCase()}.jpg`} alt="" loading="lazy" /> : <b>{c.name.replace(/^Dr\.\s*/, '')[0]}</b>}
    </span>
  );
}

function CrewCard({ c }) {
  return (
    <article className="crew" key={c.name}>
      <div className="crew-clip"><TeamClip clip={c.clip} label={`${c.name} at Surf Brothers`} /></div>
      <div className="crew-body">
        <div className="crew-id"><Face c={c} /><div><h3>{c.name}</h3><p className="role">{c.role}</p></div></div>
        {c.bio && <p>{c.bio}</p>}
      </div>
    </article>
  );
}

export function Founders() {
  return (
    <div className="founders">
      {OWNERS.map((o) => (
        <article className="founder" key={o.name}>
          <span className="founder-photo">{o.photo ? <img src={o.photo} alt={o.name} loading="lazy" /> : <><b>{o.initial}</b><small>photo coming</small></>}</span>
          <div><p className="role">founder</p><h3>{o.name}</h3><p>{o.role}</p></div>
        </article>
      ))}
    </div>
  );
}

// row: one sideways row that drifts on its own (homepage). Otherwise the full grid with the founders (About page).
export function CrewGrid({ link = true, row = false, lead = null }) {
  return (
    <section className="section" style={{ background: 'var(--sb-white)' }} aria-labelledby="crew-title">
      <div className="wrap">
        <div className="section-head">
          <div><h2 id="crew-title">Who'll be there with you</h2>{lead && <p className="muted">{lead}</p>}</div>
          {link && <Link className="link-arrow" href="/our-story">Meet everyone</Link>}
        </div>
        {!row && <><h3 className="founders-title">The founders</h3><Founders /><h3 className="founders-title">The crew</h3></>}
      </div>
      {row ? (
        <AutoScroll className="crew-row">{CREW.map((c) => <CrewCard c={c} key={c.name} />)}</AutoScroll>
      ) : (
        <div className="wrap"><div className="crew-grid">{CREW.map((c) => <CrewCard c={c} key={c.name} />)}</div></div>
      )}
      {row && <div className="wrap"><p className="owners">{OWNERS.map((o, i) => <span key={o.name}>{i > 0 && ' and '}<b>{o.name}</b></span>)} started all this. They run the place: the bookings, the plans, and most of the arguments about what's for dinner.</p></div>}
    </section>
  );
}

export function Faq({ items, title = 'Questions people ask by the bonfire', label = null, bg = 'var(--sb-offwhite)', more = false }) {
  return (
    <section className="section" id="faq" style={{ background: bg }} aria-labelledby="faq-title">
      <div className="wrap two-col">
        <div>
          {label && <Wavy as="p" className="label eyebrow">{label}</Wavy>}
          <h2 id="faq-title" style={{ fontSize: 'var(--fs-h2)' }}>{title}</h2>
          <p className="muted faq-ask">Anything else? <SocialLink kind="whatsapp" href={wa('Hi! I have a question before booking.')}>Ask us on WhatsApp</SocialLink></p>
          {more && <Link className="link-arrow" href="/contact#faq">All questions</Link>}
        </div>
        <div className="faq">
          {items.map(([q, a]) => <details key={q}><summary>{q}</summary><div><p>{a}</p></div></details>)}
        </div>
      </div>
    </section>
  );
}

export function BookingBand({ title = <>Ready for your<br />first wave?</>, lead = 'Tell us your dates and how many of you are coming, and we’ll sort the rest.', href = bookHref(), btn = 'Plan your stay', surfer = 'man', figure }) {
  const f = figure || surfer;
  return (
    <section className="booking-band has-wave-top" aria-labelledby="bb-title">
      <Wave color="var(--sb-ocean-deep)" n={1} />
      <div className="wrap">
        <h2 id="bb-title">{title}</h2>
        <p className="lead">{lead}</p>
        <div className="btn-row">
          <a className="btn btn-primary" href={href} target="_blank" rel="noopener">{btn}</a>
          <a className="btn btn-ghost" href={wa("Hi Surf Brothers! I have a question before booking.")}>Ask us a question</a>
        </div>
        <p className="small" style={{ marginTop: '1rem', marginBottom: '2rem', opacity: 0.85 }}>Check in Monday to Thursday: ₹{WEEKDAY_OFFER.toLocaleString('en-IN')} off your Stay &amp; Surf booking</p>
      </div>
      <FlowWave variant={f === 'man' ? 'man' : 'woman'} />
    </section>
  );
}

export function PageHero({ band, label, lines, lead, img, alt, doodle, hand }) {
  return (
    <section className={`page-hero ${band}`}>
      <div className="wrap page-hero-grid">
        <div>
          <div className="band-head"><Wavy as="p" className="label eyebrow" style={{ margin: 0 }}>{label}</Wavy></div>
          <h1 className="poster">{lines.map((l) => <span key={l}><i>{l}</i></span>)}</h1>
          <p className="lead">{lead}</p>
          {hand && <Wavy className="hand page-hero-hand">{hand}</Wavy>}
        </div>
        <img src={img} alt={alt} width="1050" height="1400" />
      </div>
    </section>
  );
}

export function WaveSection({ bg, n = 0, children, ...rest }) {
  return (
    <section className="section has-wave-top" style={{ background: `var(${bg})` }} {...rest}>
      <Wave color={`var(${bg})`} n={n} />
      <div className="wrap">{children}</div>
    </section>
  );
}

// Painted Warli frieze of everyday Mulki life, framed by zigzag borders like a village wall.
export function FriezeBand({ edge = 'var(--sb-offwhite)', edgeBottom }) {
  return (
    <section className="frieze-band" aria-label="Life at Surf Brothers, painted Warli style">
      <Zigzag color={edge} />
      <AutoScroll className="frieze-scroll" speed={0.3}><WarliFrieze tone="dark" /></AutoScroll>
      <p className="frieze-credit">Our drawings follow the wall art of Shree Varahi Art, Hejamadi. <Link href="/our-story#art">Their story</Link></p>
      <Zigzag color={edgeBottom || edge} flip />
    </section>
  );
}
