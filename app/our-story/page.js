import { PageHero, WaveSection, CrewGrid, Testimonials, BookingBand } from '@/components/Sections';
import { WarliCircle } from '@/components/kit/Warli';
import LifestyleBoard from '@/components/LifestyleBoard';
import Wavy from '@/components/Wavy';
import Link from 'next/link';

export const metadata = { alternates: { canonical: '/our-story' }, title: 'Our story: a surf community in Mulki', description: 'A surf school and a home in Mulki, Karnataka, where the crew lives with you and every guest leaves as family. Why we call each other anna and bro.' };

export default function OurStory() {
  return (
    <>
      <PageHero band="band-charcoal" label="Our story" lines={['Everyone here is', "somebody's anna."]} doodle="fun"
        lead="Surf Brothers is a surf school and a home in Bappanadu, Mulki. The crew lives here, the door stays open, and everyone who stays a few days becomes part of the story."
        hand="Most people come for one lesson. A lot of them end up staying the week."
        img="/img/falls-crew.jpg" alt="The Surf Brothers crew sitting together at a waterfall" />
      <WaveSection bg="--sb-offwhite" n={2}>
        <div className="two-col" style={{ marginTop: '3rem' }}>
          <div className="reveal anna">
            <p className="anna-word" lang="kn">anna</p>
            <p className="anna-key">big brother <span>·</span> akka, big sister <span>·</span> bro, everyone</p>
            <WarliCircle size={200} className="about-circle" title="Friends dancing around the bonfire" />
          </div>
          <div className="reveal">
            <h2 style={{ fontSize: 'var(--fs-h2)' }}>Why we're called Brothers</h2>
            <p className="lead">In Mulki, an older friend is never just a name. He's anna, big brother. She's akka, big sister. On the beach it's mostly bro. Our guests pick it up by day two, and it turns up in their Google reviews. That's where the name comes from.</p>
            <p>You come to learn to surf. You leave with a few more brothers and sisters, and a standing invitation back.</p>
            <p className="lead">We bring together surfers, travellers, explorers and people who like living a little differently. For us, surfing is more than a sport. It's learning something new, respecting the ocean, stepping past your own fear and finding your people on the other side.</p>
            <p>From early morning sessions to slow afternoons, shared meals and nights full of music, we want every guest to go home with more than a holiday. We want them to go home with a story.</p>
            <Wavy as="p" className="hand story-hand">Everybody falls off. That's the fun part.</Wavy>
          </div>
        </div>
      </WaveSection>
      <section className="section life-section" style={{ background: 'var(--sb-offwhite)', paddingTop: 0 }}>
        <div className="wrap two-col life-board">
          <div className="reveal">
            <h2 style={{ fontSize: 'var(--fs-h2)' }}>More than a pop-up</h2>
            <p className="lead">Surfing is how it starts. Then it's sunsets at the point, jeep rides down bumpy roads, bonfires, ice baths, waterfall days, peacocks on the way to the beach and the dogs that crash our beach theory.</p>
            <p className="muted">A small village with more palms than people, sea air and quiet nights. For a few days, Mulki stops being a place you visit and becomes the place you live.</p>
            <p className="hint">Tap any drawing to see what it is.</p>
            <Link className="btn btn-secondary" href="/stay#packages">See what's included</Link>
          </div>
          <LifestyleBoard />
        </div>
      </section>
      <section className="section art-credit" id="art" aria-labelledby="art-title">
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
      <BookingBand surfer="woman" title={<>Come join<br />the crew.</>} lead="Every story here started with one message. Send yours." />
    </>
  );
}
