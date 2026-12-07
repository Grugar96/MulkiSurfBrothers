import { PageHero, WaveSection, CrewGrid, Testimonials, BookingBand } from '@/components/Sections';
import HandLine from '@/components/HandLine';
import { WarliCircle } from '@/components/kit/Warli';
import LifestyleBoard from '@/components/LifestyleBoard';
import Wavy from '@/components/Wavy';
import Link from 'next/link';
import { getLiveSitePricing } from '@/lib/liveCatalog';

export const revalidate = 60;
export const metadata = { title: 'About', description: 'Mulki Surf Brothers is a surf school and riverside hostel in Mulki, Karnataka, run by a crew that feels like family.' };

export default async function About() {
  const pricing = await getLiveSitePricing();
  return (
    <>
      <PageHero band="band-charcoal" label="About us" lines={['A community,', 'not a holiday ad.']} doodle="fun"
        lead="We're a surf school and a riverside hostel in Mulki, on the strip of sand between the Shambhavi river and the sea."
        img="/img/falls-crew.jpg" alt="The Surf Brothers crew sitting together at a waterfall" />
      <WaveSection bg="--sb-offwhite" n={2}>
        <div className="two-col" style={{ marginTop: '3rem' }}>
          <div className="reveal"><p className="intro-big">Most people come for one lesson. A lot of them end up staying the week.</p><WarliCircle size={220} className="about-circle" title="Friends dancing around the bonfire" /></div>
          <div className="reveal">
            <p className="lead">It started in 2023 with a couple of foam boards and a rack on the sand. Today it's a riverside home where beginners learn without fear and nobody gets shouted at for falling off.</p>
            <p className="muted">Everybody falls off. That's the fun part.</p>
            <HandLine text="Find your flow" />
          </div>
        </div>
      </WaveSection>
      <section className="section life-section" style={{ background: 'var(--sb-offwhite)', paddingTop: 0 }}>
        <div className="wrap two-col life-board">
          <div className="reveal">
            <Wavy as="p" className="label eyebrow">life at mulki</Wavy>
            <h2 style={{ fontSize: 'var(--fs-h2)' }}>More than a pop-up</h2>
            <p className="lead">Surfing is how it starts. Then it's chai at sunrise, jeep rides down bumpy roads, bonfires, ice baths, waterfall days, peacocks on the way to the beach and the dogs that crash our beach theory.</p>
            <p className="muted">Coming to Mulki is a way of life for a few days, not just a lesson.</p>
            <p className="hint">Tap any drawing to see what it is.</p>
            <Link className="btn btn-secondary" href="/packages">See what's included</Link>
          </div>
          <LifestyleBoard />
        </div>
      </section>
      <section className="section art-credit" aria-labelledby="art-title">
        <div className="wrap two-col">
          <div className="art-photos reveal">
            <img className="art-main" src="/img/art/varahi-dancers.jpg" alt="White dancers painted on a laterite-red wall by Shree Varahi Art, Hejamadi" width="1400" height="1050" loading="lazy" />
            <img className="art-sign" src="/img/art/varahi-signature.jpg" alt="The artist's signature on a pillar: Shree Varahi Art, Hejamadi" width="559" height="1400" loading="lazy" />
          </div>
          <div className="reveal">
            <Wavy as="p" className="label eyebrow">the art behind our drawings</Wavy>
            <h2 id="art-title" style={{ fontSize: 'var(--fs-h2)' }}>Painted by local talent</h2>
            <p className="lead">Every drawing on this site takes its style from the wall paintings of <strong>Shree Varahi Art</strong>, from Hejamadi, right next to Mulki.</p>
            <p>We found their dancers on a wall nearby and couldn't stop looking: big painted dhotis, ringed necks, pointed feet and little flicks of movement, in white on laterite red. Our surfers, kayakers and bonfire crew are drawn in that spirit, as our way of saying thank you and of putting local talent in front of everyone who visits.</p>
            <p className="art-contact">Want a wall painted? Call Shree Varahi Art on <a href="tel:+918951287492">89512 87492</a>.</p>
          </div>
        </div>
      </section>
      <CrewGrid link={false} />
      <Testimonials tone="charcoal" />
      <BookingBand surfer="woman" title={<>Come join<br />the crew.</>} weekdayOffer={pricing.weekdayOffer} weekdayWindow={pricing.weekdayWindowLabel} />
    </>
  );
}
