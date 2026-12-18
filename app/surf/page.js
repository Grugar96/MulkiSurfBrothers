import Illo from '@/components/Illo';
import Wavy from '@/components/Wavy';
import Link from 'next/link';
import Wave from '@/components/Wave';
import Doodle from '@/components/Doodle';
import { PageHero, WaveSection, Ticks, BookingBand } from '@/components/Sections';
import { wa, SURF_BUNDLES, PRIVATE_SESSION, SURF_INCLUDES, POLICY, PEAK, SURF_REPORT_URL, bookHref } from '@/lib/site';

export const metadata = { alternates: { canonical: '/surf' }, title: 'Beginner surf lessons in Mulki, Karnataka', description: 'Beginner surf lessons in Mulki, Karnataka: 2-hour group sessions from ₹2,000, 3 to 10-day bundles and private 1:1 training.' };

// How a first week usually goes (writer's round 2, 10 Dec 2026)
const GROW = [
  ['Day 1', 'You stand', 'A wobble, a shout, a splash. Most people stand in their first session or two.'],
  ['Day 3', 'You paddle out', 'You start choosing your own waves. Your coach stays close.'],
  ['Day 5', 'Your wave', 'You catch it, stand and ride it to the sand. Nobody pushed.'],
  ['Day 7+', 'Green waves', "Past the break, reading the sea, riding waves that haven't broken yet."],
];

export default function SurfLessons() {
  return (
    <>
      <PageHero band="band-ocean" label="Surf lessons" lines={['Fall off.', 'Get up.', 'Go again.']} doodle="popup"
        lead="Every surfer's story starts the same way: face first in the whitewash. Two hours on a gentle, sandy beach with a coach next to you. We bring the board."
        hand="The sea here is patient. So are we."
        img="/img/beach-theory.jpg" alt="Students learning surf theory on the sand" />
      <WaveSection bg="--sb-offwhite" n={0}>
        <Wavy as="p" className="label eyebrow" style={{ marginTop: '3rem' }}>{"How a lesson works"}</Wavy>
        <h2 style={{ fontSize: 'var(--fs-h2)' }}>From the sand to standing up</h2>
        <ol className="steps" style={{ marginTop: '2rem' }}>
          <li className="reveal"><h3>On the sand</h3><p>Your coach draws the waves, the rules and where to sit, right there in the sand.</p></li>
          <li className="reveal"><h3>On land</h3><p>Paddling and the pop-up, practised on the board until your body remembers. You're still dry.</p></li>
          <li className="reveal"><h3>In the whitewash</h3><p>Waist-deep, broken waves. Your coach steadies the board until, suddenly, you're standing.</p></li>
          <li className="reveal"><h3>Out back</h3><p>On longer stays you paddle past the break and learn to read the green waves.</p></li>
        </ol>
        <p className="muted" style={{ marginTop: '1.5rem' }}>Lessons are in the morning, roughly 8 to 11. The tide picks the exact time, so we tell you the evening before.</p>
        <h2 style={{ fontSize: 'var(--fs-h2)', marginTop: '4rem' }}>How you'll grow here</h2>
        <p className="muted">Nobody is rushed. This is roughly how a week goes for most first-timers.</p>
        <ol className="grow" style={{ marginTop: '1.5rem' }}>
          {GROW.map(([day, t, d]) => <li className="reveal" key={day}><Wavy className="hand">{day}</Wavy><h3>{t}</h3><p>{d}</p></li>)}
        </ol>
      </WaveSection>

      {/* safety figures from the fact sheet: 5:1, ISA-certified instructor (Manju), no session cancelled for the sea so far */}
      <section className="section" style={{ background: 'var(--sb-white)' }} aria-labelledby="safe-title">
        <div className="wrap">
          <h2 id="safe-title" style={{ fontSize: 'var(--fs-h2)' }}>Learn in gentle, shallow water</h2>
          <p className="lead">Mulki's breaks are gentle and the bottom is soft sand. Beginners stay in waist-deep water, and there are never more than five of you per coach, so somebody is always watching.</p>
          <div className="safety">
            <div className="reveal"><b>5:1</b>Max students per coach</div>
            <div className="reveal"><b>ISA</b>Certified instructor</div>
            <div className="reveal"><b>0</b>Sessions cancelled for the sea so far</div>
          </div>
          <p className="how-decide"><b>How we decide:</b> every evening we read the <a href={SURF_REPORT_URL} target="_blank" rel="noopener">Surfline forecast for Mulki</a>. Every morning we walk down and look at the sea ourselves. If it isn’t safe, we don’t go in.</p>
        </div>
      </section>

      <section className="section" aria-labelledby="sl-courses">
        <div className="wrap">
          <div className="section-head"><div><Wavy as="p" className="label eyebrow">{"Surf only · per person"}</Wavy><h2 id="sl-courses">Pick your number of mornings</h2></div></div>
          <div className="two-col">
            <div className="reveal">
              <table className="price-table">
                <thead><tr><th scope="col">Group sessions</th><th scope="col" className="num">Regular</th><th scope="col" className="num">Peak*</th></tr></thead>
                <tbody>
                  {Object.entries(SURF_BUNDLES).map(([n, price]) => (
                    <tr key={n}><td>{n === '1' ? '1 day / 1 session' : `${n} days / ${n} sessions`}</td><td className="num">₹{price.toLocaleString('en-IN')}</td><td className="num">₹{PEAK.surf[n].toLocaleString('en-IN')}</td></tr>
                  ))}
                  <tr><td>Private 1:1 training, per session</td><td className="num">₹{PRIVATE_SESSION.toLocaleString('en-IN')}</td><td className="num">₹{PEAK.private.toLocaleString('en-IN')}</td></tr>
                </tbody>
              </table>
              <p className="fineprint">*Peak season: {PEAK.when}.</p>
              <div className="band-actions" style={{ marginTop: '1.5rem' }}>
                <a className="btn btn-primary" href={bookHref("Hi Surf Brothers! I'd like to book group surf lessons.")} target="_blank" rel="noopener">Pick your surf days</a>
                <a className="btn btn-secondary" href={bookHref("Hi Surf Brothers! I'd like to book a private 1:1 surf lesson.")} target="_blank" rel="noopener">Book private 1:1</a>
              </div>
            </div>
            <div className="reveal">
              <div className="includes" style={{ marginTop: 0 }}>
                <p className="label">Surf only includes</p>
                <Ticks items={SURF_INCLUDES} icons />
              </div>
              <p className="label" style={{ marginTop: '1.75rem' }}>Good to know</p>
              <ul className="policy">{POLICY.surf.map((x) => <li key={x}>{x}</li>)}<li>{POLICY.general}</li></ul>
            </div>
          </div>
          <p className="fineprint">Want a bed in Mulki, a lesson every morning, bonfires and ice baths? <Link href="/stay#packages">See Stay &amp; Surf packages</Link>.</p>
        </div>
      </section>

      <section className="band band-ocean has-wave-top flip" aria-labelledby="sl-extra">
        <Wave color="var(--sb-ocean)" n={2} />
        <div className="wrap band-grid">
          <div className="reveal">
            <div className="band-head"><Wavy as="p" className="label eyebrow" style={{ margin: 0 }}>{"Beyond the lesson"}</Wavy></div>
            <h2 id="sl-extra">More time<br />on the water.</h2>
            <p className="lead">Already surfing? Rent a soft-top or epoxy board. Need a break from the waves? Paddle the mangroves in the morning, go out on a full-moon night, or, in glow season, watch the river light up with every stroke. Or carve turns on dry land with a surfskate.</p>
            <ul className="water-prices">
              <li><span>Morning kayak<small>through the mangroves</small></span><b>₹600<small>/person</small></b></li>
              <li className="glow"><span>Night kayak<small>✦ glows Oct–Mar</small></span><b>₹700<small>/person</small></b></li>
              <li><span>Surfskate<small>turns on land</small></span><b>₹300<small>/hour</small></b></li>
            </ul>
            <div className="band-actions"><a className="btn btn-primary" href={bookHref("Hi Surf Brothers! I'd like to book a night kayak.")} target="_blank" rel="noopener">Book a night kayak</a><span className="band-bio" aria-hidden="true"><Illo name="bio" size={120} /><i /><i /><i /></span></div>
          </div>
          <div className="band-media reveal"><img className="wide tilt-l" src="/img/sunset-surfers.jpg" alt="Surfers waiting for waves at sunset" loading="lazy" width="1050" height="1400" /></div>
        </div>
      </section>
      <BookingBand lead="Tell us your dates and how many of you are coming. The sea will wait. So will we." href={bookHref("Hi Surf Brothers! I'd like to book surf lessons.")} btn="Pick your surf days" />
    </>
  );
}
