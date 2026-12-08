import Wavy from '@/components/Wavy';
import Link from 'next/link';
import { WarliPalm } from '@/components/kit/Warli';
import StayScene from '@/components/StayScene';
import { WaveSection, BookingBand, Ticks, PackageIncludes } from '@/components/Sections';
import { ROOMS, PACKAGE_DAYS, PACKAGE_PRICE, MEALS, PEAK, bookHref } from '@/lib/site';

export const metadata = { title: 'Stay', description: 'Camping and AC hostel rooms by the backwaters in Mulki, booked as Stay & Surf packages from ₹8,000 per person.' };

const inr = (n) => '₹' + n.toLocaleString('en-IN');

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
        <p className="fineprint">Rooms are booked as Stay &amp; Surf packages. See every price on the <Link href="/packages">packages page</Link>. Optional daily meals: veg {inr(MEALS.veg.rate)} or non-veg {inr(MEALS.nonveg.rate)} per person per day.</p>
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
      <BookingBand title={<>Book a bed<br />by the river.</>} href={bookHref()} btn="Plan your stay" figure="palm" />
    </>
  );
}
