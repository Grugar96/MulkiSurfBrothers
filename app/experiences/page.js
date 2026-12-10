import { SocialIcon } from '@/components/Social';
import Wavy from '@/components/Wavy';
import { PageHero, WaveSection, BookingBand } from '@/components/Sections';
import GalleryGrid from '@/components/GalleryGrid';
import RegionMap from '@/components/RegionMap';
import { getPlacePhotos } from '@/lib/feeds';
import { INSTAGRAM, INSTAGRAM_HANDLE, KAYAK, MEALS, bookHref } from '@/lib/site';

export const metadata = { alternates: { canonical: '/experiences' },
  title: 'Things to do in Mulki: kayaking & glowing river',
  description: 'Things to do in Mulki beyond surfing: mangrove and bioluminescence kayaking on the Shambhavi, ice baths, cycling, bonfires, beaches and day trips from Mangaluru to Udupi.',
};
export const revalidate = 3600;

const inr = (n) => '₹' + n.toLocaleString('en-IN');

// Direction B (picked 9 Dec 2026): a day from morning to night. Each part has one big photo, two small,
// and a short list of what you can do, with a price only where there is one. Photos alternate sides.
const DAY = [
  {
    id: 'morning', when: 'Morning', time: 'about 7 to 11 am',
    title: 'Chai, the sea, then the river',
    lead: 'The tide sets the clock. Most mornings start on the beach and end on the water.',
    photos: [
      { src: '/img/morning-tea.jpg', alt: 'Chai being poured into steel cups on the beach', cap: 'chai first' },
      { src: '/img/beach-theory.jpg', alt: 'Surf theory on the sand with the coach', cap: 'theory in the sand' },
      { src: '/img/kayak-river.jpg', alt: 'Kayaks on the Shambhavi among the mangroves', cap: 'the mangroves' },
    ],
    items: [
      { t: 'Chai on the beach', d: 'Before anyone gets wet.' },
      { t: 'Surf session', d: 'Two hours with your coach, in every package.' },
      { t: 'Ice bath', d: 'A cold plunge after the surf. Sore shoulders say thank you.' },
      { t: 'Mangrove kayak', d: 'Still water, birds out, right outside our gate.', price: () => `${inr(KAYAK.day)} / person`, book: "Hi Surf Brothers! I'd like to book a morning kayak." },
    ],
  },
  {
    id: 'afternoon', when: 'Afternoon', time: 'slow on purpose',
    title: 'Nowhere you have to be',
    lead: 'Afternoons are yours. Some people sleep, some explore, most do a bit of both.',
    photos: [
      { src: '/img/food-fishfry.jpg', alt: 'Masala fish fry and prawns on banana leaves at Illada Vanas', cap: 'food runs' },
      { src: '/img/falls-crew.jpg', alt: 'The crew sitting in a waterfall pool', cap: 'days off' },
      { src: '/img/jeep-crew.jpg', alt: 'Guests in an open jeep among the palms', cap: 'jeep rides' },
    ],
    items: [
      { t: 'Cycle into Mulki', d: 'Chai, temples and the market. Ask us where to go.' },
      { t: 'Lunch and slow time', d: 'Home-cooked lunch at the hostel, then hammocks, a book or some work on the Wi-Fi.', price: () => `Meals ${inr(MEALS.veg.rate)} veg / ${inr(MEALS.nonveg.rate)} non-veg a day` },
      { t: 'Food runs', d: 'Fish thali at Machali, neer dosa with prawns ghee roast, banana-leaf meals. Mangaluru is called India\'s ice cream capital, so there\'s gadbad at Pabbas and a Hangyo mango stick on the way back.' },
      { t: 'Temple runs', d: 'Old temples nearby, and a simple meal served there that\'s become part of every trip.' },
      { t: 'Waterfalls and road trips', d: 'On days off the crew heads inland. Come along.' },
    ],
  },
  {
    id: 'night', when: 'Sunset & night', time: 'every evening',
    title: 'Then the river lights up',
    lead: 'The sun goes down over the Arabian Sea and the day turns into dinner, music and stories.',
    photos: [
      { src: '/img/night-volley.jpg', alt: 'Volleyball under string lights in the evening', cap: 'volleyball o\'clock' },
      { src: '/img/celebration.jpg', alt: 'Guests and crew around a birthday cake', cap: 'any excuse for cake' },
      { src: '/img/river-dusk.jpg', alt: 'The Shambhavi river at dusk', cap: 'glow season' },
    ],
    items: [
      { t: 'Sunset games', d: 'Volleyball and football on the sand.' },
      { t: 'Bonfire, music and movie nights', d: 'Karaoke, a guitar, a big screen. Whatever the group feels like.' },
      { t: 'Glowing river kayak', d: 'October to March, on dark nights every stroke lights the water blue. It\'s nature, so it\'s never guaranteed.', price: () => `${inr(KAYAK.night)} / person`, book: "Hi Surf Brothers! I'd like to book a night kayak." },
    ],
  },
];

export default async function Experiences() {
  const photos = await getPlacePhotos();
  return (
    <>
      <PageHero band="band-ocean" label="Experiences" lines={['A day by', 'the river.']} doodle="kayak"
        lead="There's more to Mulki than waves. Here's how a day here usually goes, from chai on the beach to a river that glows at night."
        img="/img/palms-evening.jpg" alt="Palm trees over the property at sunset" />
      {DAY.map((p, i) => (
        <section className={`section xpd ${i % 2 ? 'xpd-flip' : ''}`} id={p.id} key={p.id} aria-labelledby={`${p.id}-title`} style={{ background: i % 2 ? 'var(--sb-white)' : 'var(--sb-offwhite)' }}>
          <div className="wrap xpd-grid">
            <div className="xpd-text reveal">
              <p className="xpd-when"><span className="hand">{p.when}</span><small>{p.time}</small></p>
              <h2 id={`${p.id}-title`}>{p.title}</h2>
              <p className="lead">{p.lead}</p>
              <ul className="xpd-list">
                {p.items.map((it) => (
                  <li key={it.t}>
                    <b>{it.t}</b>
                    <span>{it.d}</span>
                    {(it.price || it.book) && <span className="xpd-meta">{it.price && <em>{it.price()}</em>}{it.book && <a className="link-arrow" href={bookHref(it.book)} target="_blank" rel="noopener">Book it</a>}</span>}
                  </li>
                ))}
              </ul>
            </div>
            <div className="xpd-photos">
              {p.photos.map((ph, j) => (
                <figure className={`xpd-ph xpd-ph${j}`} key={ph.src}>
                  <img src={ph.src} alt={ph.alt} loading={i === 0 && j === 0 ? 'eager' : 'lazy'} />
                  <figcaption>{ph.cap}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      ))}
      <section className="section map-section" id="mulki" style={{ background: 'var(--sb-white)' }}>
        <div className="wrap section-head"><div><h2>Days off: a coast to explore</h2>
          <p className="muted">Quiet backwaters, long beaches, temples, Udupi food and coastal traditions, from Mangaluru to Udupi. Take the road less travelled and meet the locals.</p></div></div>
        <RegionMap photos={photos} />
      </section>
      <WaveSection bg="--sb-offwhite" n={2} id="photos">
        <div className="section-head" style={{ marginTop: '3rem' }}><div><h2>Life between river &amp; ocean</h2>
          <p className="muted">No stock photos, no filters beyond a little sunset.</p></div></div>
        <GalleryGrid exclude={['/img/palms-evening.jpg', ...DAY.flatMap((p) => p.photos.map((ph) => ph.src))]} limit={6} />
        <a className="insta-cta" href={INSTAGRAM} aria-label="More on Instagram"><SocialIcon kind="instagram" size={52} /><span><Wavy>more every week on</Wavy><b>{INSTAGRAM_HANDLE}</b></span></a>
      </WaveSection>
      <BookingBand figure="skater" title={<>Want to be<br />in the next one?</>} btn="Come find your wave" />
    </>
  );
}
