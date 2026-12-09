import Illo from '@/components/Illo';
import Wavy from '@/components/Wavy';
import Link from 'next/link';
import Wave from '@/components/Wave';
import Doodle from '@/components/Doodle';
import { PageHero, WaveSection, Ticks, BookingBand } from '@/components/Sections';
import { wa, SURF_BUNDLES, PRIVATE_SESSION, SURF_INCLUDES, POLICY, PEAK, SURF_REPORT_URL, bookHref } from '@/lib/site';

export const metadata = { alternates: { canonical: '/surf' }, title: 'Surf lessons', description: 'Beginner surf lessons in Mulki, Karnataka: 2-hour group sessions from ₹2,000, 3 to 10-day bundles and private 1:1 training.' };

export default function SurfLessons() {
  return (
    <>
      <PageHero band="band-ocean" label="Surf lessons" lines={['First wave,', 'sorted.']} doodle="popup"
        lead="Two hours on a gentle, sandy beach with an instructor next to you. We bring the board."
        img="/img/beach-theory.jpg" alt="Students learning surf theory on the sand" />
      <WaveSection bg="--sb-offwhite" n={0}>
        <Wavy as="p" className="label eyebrow" style={{ marginTop: '3rem' }}>{"How a lesson works"}</Wavy>
        <h2 style={{ fontSize: 'var(--fs-h2)' }}>From the sand to standing up</h2>
        <ol className="steps" style={{ marginTop: '2rem' }}>
          <li className="reveal"><h3>Theory on the sand</h3><p>Waves, safety and where to sit, drawn right there in the sand.</p></li>
          <li className="reveal"><h3>Beach drills</h3><p>Paddling and the pop-up, practised on the board before you get wet.</p></li>
          <li className="reveal"><h3>Into the whitewash</h3><p>Your coach helps you into broken waves until you're standing.</p></li>
          <li className="reveal"><h3>Green waves</h3><p>On longer programs you paddle out and learn to read and ride unbroken waves.</p></li>
        </ol>
        <p className="muted" style={{ marginTop: '1.5rem' }}>Sessions run in the morning, roughly between 8 and 11 AM. Exact times follow the tide, so we confirm them the evening before.</p>
      </WaveSection>

      {/* placeholder: safety figures carried over from the draft site */}
      <section className="section" style={{ background: 'var(--sb-white)' }} aria-labelledby="safe-title">
        <div className="wrap">
          <Wavy as="p" className="label eyebrow">{"Safety"}</Wavy>
          <h2 id="safe-title" style={{ fontSize: 'var(--fs-h2)' }}>One of the safest places in India to learn</h2>
          <p className="lead">Mulki has gentle, sandy-bottom breaks. Our coaches are trained in surf rescue and CPR, and we keep groups small so you're always watched.</p>
          <div className="safety">
            <div className="reveal"><b>5:1</b>Max students per coach</div>
            <div className="reveal"><b>ISA</b>Certified head coach</div>
            <div className="reveal"><b>CPR</b>Rescue &amp; first-aid trained</div>
          </div>
          <p className="how-decide"><b>How we decide each morning:</b> we read the <a href={SURF_REPORT_URL} target="_blank" rel="noopener">Surfline forecast for Mulki</a> the evening before, then walk down to the beach and look at the water ourselves before anyone goes in. If it isn’t safe, we don’t go in.</p>
        </div>
      </section>

      <section className="section" aria-labelledby="sl-courses">
        <div className="wrap">
          <div className="section-head"><div><Wavy as="p" className="label eyebrow">{"Surf only · per person"}</Wavy><h2 id="sl-courses">Pick your number of sessions</h2></div></div>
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
          <p className="fineprint">Want a bed by the backwaters with daily lessons, bonfires and ice baths? <Link href="/stay#packages">See Stay &amp; Surf packages</Link>.</p>
        </div>
      </section>

      <section className="band band-ocean has-wave-top flip" aria-labelledby="sl-extra">
        <Wave color="var(--sb-ocean)" n={2} />
        <div className="wrap band-grid">
          <div className="reveal">
            <div className="band-head"><Wavy as="p" className="label eyebrow" style={{ margin: 0 }}>{"Beyond the lesson"}</Wavy></div>
            <h2 id="sl-extra">More time<br />on the water.</h2>
            <p className="lead">Already surfing? Rent a soft-top or epoxy board. Want a break from the waves? Paddle the mangroves in the morning, go out on a full-moon night, or in glow season watch the river light up blue with every stroke. Or work on your turns on a surfskate.</p>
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
      <BookingBand href={bookHref("Hi Surf Brothers! I'd like to book surf lessons.")} btn="Pick your surf days" />
    </>
  );
}
