import Wavy from '@/components/Wavy';
import Link from 'next/link';
import Wave from '@/components/Wave';
import { DoodleSvg } from '@/components/Doodle';
import AutoVideo from '@/components/AutoVideo';
import HeroFilm from '@/components/HeroFilm';
import SocialFeed from '@/components/SocialFeed';
import { getGoogleReviews, getInstagram, getYouTube, getPlacePhotos } from '@/lib/feeds';
import StatCards from '@/components/StatCards';
import Happenings from '@/components/Happenings';
import MulkiMap from '@/components/MulkiMap';
import HandLine from '@/components/HandLine';
import WaveAnim from '@/components/WaveAnim';
import { PackageCards, Testimonials, CrewGrid, Faq, BookingBand } from '@/components/Sections';
import AutoScroll from '@/components/AutoScroll';
import Illo from '@/components/Illo';
import { WarliSurfer, WarliPalm, WarliKayaker, WarliSkater } from '@/components/kit/Warli';
import { HOME_FAQ, wa, bookHref } from "@/lib/site";
import { HERO_TRACK } from "@/lib/heroTrack";



const TILES = [
  { tone: 'lime', icon: 'camp', label: 'stay', title: 'Sleep under the palms', text: 'A tent under the palms or a bed in the AC hostel, in a quiet village near the sea. A surf lesson comes with every day.', price: '₹8,000', unit: 'for 3 days', peak: '₹12,000', href: '/stay', cta: 'See the rooms', img: '/img/board-hostel.jpg', alt: 'A hand-painted surfboard leaning in the hostel doorway', sticker: 'home base', figure: 'palm' },
  { tone: 'charcoal', icon: 'sunset', label: 'life here', title: 'The only meeting is with the ocean', text: 'Tell the crew what you love, and by evening you’re at a temple, a waterfall or the best sunset on the coast.', price: '₹300', unit: 'an hour of surfskate', href: '/experiences', cta: 'See more of Mulki', img: '/img/jeep-crew.jpg', alt: 'The crew heading out in the jeep through the coconut groves', sticker: 'golden hour', figure: 'skater' },
  { tone: 'deep', icon: 'bio', label: 'right outside our gate', title: 'Kayak a glowing river', text: 'On dark nights the Shambhavi wakes up, and every stroke of your paddle turns the water blue. Mangrove trips by day too.', price: '₹600', unit: 'morning · ₹700 at night', href: bookHref("Hi Surf Brothers! I'd like to book a kayak trip."), cta: 'Book a kayak', img: '/img/kayak-river.jpg', alt: 'Guests kayaking on the Shambhavi river', sticker: 'bioluminescence', figure: 'kayaker' },
  { tone: 'ocean', icon: 'popup', label: 'surf lessons', title: 'First wave, sorted', text: 'Your coach draws the sea in the sand, then walks you into it, one wobbly wave at a time.', price: '₹2,000', unit: 'a session', peak: '₹2,500', href: '/surf', cta: 'How lessons work', video: '/video/beach-drill.mp4', poster: '/img/drill-poster.jpg', alt: 'An instructor teaching the pop-up on the sand', sticker: 'pop up!', figure: 'surfer' },
];
const FIG = { surfer: WarliSurfer, palm: WarliPalm, kayaker: WarliKayaker, skater: WarliSkater };
const HOME_FAQ_SHORT = [...HOME_FAQ.slice(0, 5), HOME_FAQ.find(([q]) => q.startsWith('What is your refund'))];

export const metadata = { alternates: { canonical: '/' }, description: 'Surf lessons, a stay under the palms and a crew that plans your days in Mulki, Karnataka. Beginners welcome, no swimming needed, max 5 students per coach.' };
export const revalidate = 3600; // peak-season prices switch on by date

export default async function Home() {
  const [google, ig, yt, photos] = await Promise.all([getGoogleReviews(), getInstagram(), getYouTube(), getPlacePhotos()]);
  return (
    <>
      {/* 1 HERO + quick booking */}
      <section className="hero hero-immersive" aria-labelledby="hero-title">
        <HeroFilm />
        <div className="hero-shade" aria-hidden="true" />
        <div className="wrap hero-over">
          <p className="label">Mulki, Karnataka · Surf stay &amp; community</p>
          <h1 className="poster" id="hero-title"><span><i>Stay.</i></span><span><i>Surf.</i></span><span className="out"><i>Belong.<svg className="hero-brush" viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M4 16C60 6 140 4 200 9S280 17 296 10" /></svg></i></span></h1>
          <span className="hero-stamp" aria-hidden="true">since 2025 · Mulki</span>
          <p className="lead">You don't need to know how to swim, have a travel plan or even know anyone here. Just bring yourself. We'll take care of your stay and your plans, and help you experience the best of Mulki. The rest happens naturally.</p>
          <div className="hero-book"><a className="btn btn-primary" href={bookHref()} target="_blank" rel="noopener">Come find your wave</a><a className="btn btn-ghost" href={wa("Hi Surf Brothers! I have a question.")} target="_blank" rel="noopener">Ask us anything</a></div>
        </div>
        <a className="hero-scroll" href="#after-hero" aria-label="Scroll down"><span /></a>
        <WaveAnim back="var(--sb-ocean-deep)" mid="var(--sb-lime)" front="var(--sb-offwhite)" />
      </section>
      <span id="after-hero" />

      {/* 2 PROOF right under the hero */}
      <StatCards />

      {/* 3 WHY YOU'RE HERE (Kiran's words, 9 Dec 2026) */}
      <section className="section intro-story" aria-label="Why people come">
        <div className="wrap intro-grid">
          <p className="intro-big reveal">Maybe you came for your first wave. Maybe for a few days away from the same Monday, or a stop on a longer trip. Maybe you just needed somewhere to feel at{' '}
            <u>home.<svg className="draw" viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M3 14c30-8 70-10 110-6s60 4 84-2" /></svg></u></p>
          <div className="reveal">
            <p className="lead">Here’s what happens. People arrive as job titles, or as strangers with a backpack. By day three nobody remembers which. They’re the one who stood up first, the one who sings, the one who never misses a sunset. Tell us what you love, and we’ll plan your days around it.</p>
          </div>
        </div>
      </section>

      {/* 3 WHAT YOU CAN DO */}
      <section className="section tiles-section" aria-labelledby="do-title">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="intro-big">There's more to Mulki than{' '}
                <u>waves.<svg className="draw" viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M3 14c30-8 70-10 110-6s60 4 84-2" /></svg></u></p>
              <h2 id="do-title" className="sr-only">What you can do here</h2>
            </div>
            <HandLine text="Find your flow" />
          </div>
          <AutoScroll className="tiles" speed={0.4}>
            {TILES.map((t, i) => {
              const Fig = FIG[t.figure];
              const dark = t.tone === 'deep' || t.tone === 'charcoal';
              return (
                <article className={`tile tile-${t.tone}`} key={t.title}>
                  {t.tone === 'charcoal' && <span className="gold-sun" aria-hidden="true" />}
                  <Link href={t.href} className={`tile-media ${i % 2 ? 'tilt-r' : 'tilt-l'}`} tabIndex={-1} aria-hidden="true">
                    {t.video ? <AutoVideo src={t.video} poster={t.poster} label={t.alt} /> : <img src={t.img} alt="" loading="lazy" />}
                    <Wavy className="tile-sticker">{t.sticker}</Wavy>
                  </Link>
                  <div className="tile-body">
                    <div className="tile-head"><span className="badge-icon"><Illo name={t.icon} /></span><p className="tile-label">{t.label}</p></div>
                    <h3>{t.title}</h3>
                    <p>{t.text}</p>
                    <div className="tile-foot">
                      <p className="tile-price">{t.price} <small>{t.unit}</small>{t.peak && <small className="tile-peak">{t.peak} in peak season</small>}</p>
                      <Link className="tile-cta" href={t.href}>{t.cta} <span aria-hidden="true">→</span></Link>
                    </div>
                  </div>
                  <Fig tone={dark ? 'dark' : 'light'} size={120} className="tile-fig" title="" />
                </article>
              );
            })}
          </AutoScroll>
        </div>
      </section>

      {/* 6 EVERYTHING THAT HAPPENS */}
      <Happenings title="Come as strangers. Leave as Surf Brothers." lead="The crew doesn’t go home after the lesson. This is home. They sit with you in the ice bath, bring out the guitar after dinner and pull you up when the dancing starts. On days out they come along whenever they can, and when they can’t, they tell you where to go, how and when. Some arrive alone. Some come with friends. Everyone leaves with a few more." />

      {/* REVIEWS, right before prices */}
      <Testimonials google={google} />

      {/* 4 PACKAGES */}
      <section className="section" id="packages" aria-labelledby="pk-title" style={{ background: 'var(--sb-white)' }}>
        <div className="wrap">
          <div className="section-head">
            <div><Wavy as="p" className="label eyebrow">{"Stay & Surf"}</Wavy><h2 id="pk-title">How many days have you got?</h2></div>
            <Link className="link-arrow" href="/stay#packages">Compare all options</Link>
          </div>
          <PackageCards />
          <p className="fineprint"><b>Working remotely?</b> Check in Monday to Thursday and get ₹1,000 off with code WEEKDAY1000 (not in peak season, subject to availability). Surf in the morning, open the laptop by noon. Add daily meals (veg ₹300 / non-veg ₹400) when you book.</p>
        </div>
      </section>

      {/* 5 VIDEO BREAK */}
      <section className="video-break" style={{ background: 'var(--sb-white)' }} aria-label="Video: a day out with the crew">
        <div className="vb-clip">
        <AutoVideo src="/video/waterfall-crew.mp4" poster="/img/waterfall-poster.jpg" label="The crew at a waterfall on a team day out">
          <p className="caption">Come for the waves.<br />Stay for the people.</p>
        </AutoVideo>
        </div>
      </section>

      {/* WHO LOOKS AFTER YOU, LIFE ON INSTAGRAM */}
      <CrewGrid row lead="Every story needs its people. These are yours." />
      <SocialFeed ig={ig} yt={yt} />

      {/* 7 MAP */}
      <section className="section map-section" id="mulki">
        <MulkiMap photos={photos} />
      </section>

      {/* 10 FAQ + BOOK */}
      <Faq items={HOME_FAQ_SHORT} bg="var(--sb-offwhite)" more />
      <BookingBand surfer="woman" title={<>Your next story<br />starts here.</>} lead="Pack light. Bring your curiosity. We’ll take care of the waves, and save you a spot for sunset." btn="Come find your wave" />
    </>
  );
}
