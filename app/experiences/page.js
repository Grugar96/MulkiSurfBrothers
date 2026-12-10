import { SocialIcon } from '@/components/Social';
import Wavy from '@/components/Wavy';
import { PageHero, WaveSection, BookingBand, Ticks } from '@/components/Sections';
import Illo from '@/components/Illo';
import GalleryGrid from '@/components/GalleryGrid';
import RegionMap from '@/components/RegionMap';
import { getPlacePhotos } from '@/lib/feeds';
import { INSTAGRAM, INSTAGRAM_HANDLE, KAYAK, MEALS, bookHref } from '@/lib/site';

export const metadata = { alternates: { canonical: '/experiences' },
  title: 'Things to do in Mulki: kayaking & glowing river',
  description: 'Things to do in Mulki beyond surfing: sunsets, mangrove and glowing-river kayaking, bhoota kola and yakshagana in season, coastal food and day trips from Mangaluru to Udupi.',
};
export const revalidate = 3600;

const inr = (n) => '₹' + n.toLocaleString('en-IN');

// Direction B (picked 9 Dec 2026): a day from morning to night. Each part has one big photo, two small,
// and a short list of what you can do, with a price only where there is one. Photos alternate sides.
const DAY = [
  {
    id: 'morning', when: 'Morning', time: 'about 7 to 11 am',
    title: 'The sea, then the mangroves',
    lead: 'The tide sets the clock. Most mornings begin on the sand and end on the water.',
    photos: [
      { src: '/img/beach-theory.jpg', alt: 'Surf theory on the sand with the coach', cap: 'the sea, drawn in sand' },
      { src: '/img/morning-tea.jpg', alt: 'First light on the beach before the session', cap: 'first light' },
      { src: '/img/kayak-river.jpg', alt: 'Kayaks on the Shambhavi among the mangroves', cap: 'the mangroves' },
    ],
    items: [
      { t: 'First light on the beach', d: 'Before anyone gets wet, while the sky is still deciding on a colour.' },
      { t: 'The surf session', d: 'Two hours with your coach, in every package.' },
      { t: 'The ice bath', d: 'A cold plunge after the surf. Your shoulders will thank you by lunch.' },
      { t: 'Mangrove kayak', d: 'Still water, birds out, right outside our gate.', price: () => `${inr(KAYAK.day)} / person`, book: "Hi Surf Brothers! I'd like to book a morning kayak." },
    ],
  },
  {
    id: 'afternoon', when: 'Afternoon', time: 'slow on purpose',
    title: 'Nowhere you have to be',
    lead: 'Afternoons are yours. Tell us what you’re curious about and we’ll point the way, or come along.',
    photos: [
      { src: '/img/food-fishfry.jpg', alt: 'Masala fish fry and prawns on banana leaves at Illada Vanas', cap: 'food runs' },
      { src: '/img/falls-crew.jpg', alt: 'The crew sitting in a waterfall pool', cap: 'days off' },
      { src: '/img/jeep-crew.jpg', alt: 'Guests in an open jeep among the palms', cap: 'jeep rides' },
    ],
    items: [
      { t: 'Cycle into Mulki', d: 'Temples, the market and quiet village lanes. Ask the crew where to go.' },
      { t: 'Lunch and slow time', d: 'Home-cooked lunch at the hostel, then a hammock, a book or a few calls on the Wi-Fi.', price: () => `Meals ${inr(MEALS.veg.rate)} veg / ${inr(MEALS.nonveg.rate)} non-veg a day` },
      { t: 'Food runs', d: 'Fish thali at Machali, neer dosa with prawns ghee roast, banana-leaf meals. Mangaluru is called India\'s ice cream capital, so there\'s gadbad at Pabbas and a Hangyo mango stick on the way back.' },
      { t: 'Temple runs', d: 'Old temples nearby, and a simple meal served there that\'s become part of every trip.' },
      { t: 'Waterfalls and road trips', d: 'On days off the crew heads inland, and there\'s usually a seat in the jeep. When we can\'t come, we\'ll tell you where to go, how and when.' },
    ],
  },
  {
    id: 'night', when: 'Sunset & night', time: 'every evening',
    title: 'Sunset, then the river lights up',
    lead: 'The sun goes down over the Arabian Sea, the sky runs through every orange it has, and the day turns into dinner, music and stories.',
    photos: [
      { src: '/img/sunset-surfers.jpg', alt: 'Surfers in the water at sunset', cap: 'golden hour' },
      { src: '/img/night-volley.jpg', alt: 'Volleyball under string lights in the evening', cap: 'volleyball o\'clock' },
      { src: '/img/river-dusk.jpg', alt: 'The Shambhavi river at dusk', cap: 'glow season' },
    ],
    items: [
      { t: 'Sunset point', d: 'A short walk from the hostel, where the backwater meets the sea. Best around 6 pm.' },
      { t: 'Sunset games', d: 'Volleyball and football on the sand, till the ball disappears.' },
      { t: 'Bonfire, music and movie nights', d: 'A guitar, a speaker, a big screen. Someone always starts dancing, and the stories get taller as the fire gets lower.' },
      { t: 'Glowing river kayak', d: 'October to March, on dark nights, every stroke lights the water blue. It\'s nature, so it\'s never guaranteed.', price: () => `${inr(KAYAK.night)} / person`, book: "Hi Surf Brothers! I'd like to book a night kayak." },
    ],
  },
];

// In season (writer's research, Dec 2026). Hosts welcome guests at kolas (Guru, 10 Dec 2026).
const SEASON = [
  ['Deepavali to May', 'Bhoota kola', 'A painted face, a skirt of palm fronds, a spirit dancing till dawn.', 'temple'],
  ['Roughly Nov to May', 'Yakshagana', 'Giant headdresses, thundering drums and the epics, told all night long. Stay an hour, or stay till sunrise.', 'meet'],
  ['Through the dry season', 'Temple fairs', 'Drums, lights, chariots and food stalls. Bappanadu, a kilometre from us, holds its big festival in April.', 'shine'],
];
const SPIRITS = [
  ['Panjurli', 'The boar spirit who guards the crops, and the daiva at the heart of Kantara.'],
  ['Guliga', 'A fierce guardian, often honoured alongside Panjurli.'],
  ['Koragajja', 'One of the most loved daivas on the coast. People come to him to find lost things and get hard things done.'],
  ['Jumadi', 'The royal spirit of the old landholding families.'],
];
const WATCH = [
  'It’s sacred, not a show. The hosts are friendly and welcome guests, and the crew goes with you whenever we can.',
  'When we can’t come, we’ll tell you where, when and how to go.',
  'Dress modestly and sit at the back.',
  'Ask before you film or take photos.',
];
const DISHES = [
  ['Neer dosa', 'Thin rice crepes, best with chicken or fish curry. You’ll ask for a third.'],
  ['Kori rotti', 'Crisp rice wafers under a coconut chicken curry.'],
  ['Ghee roast', 'Mangaluru’s own: chicken or prawn in a red, buttery masala.'],
  ['Bangude puli munchi', 'Mackerel in a sour, spicy masala.'],
  ['Goli baje', 'Fluffy fried dumplings for the evening.'],
  ['Kotte kadubu', 'Rice batter steamed in jackfruit leaves.'],
  ['Gadbad', 'A tall, layered sundae from Mangaluru, India’s ice cream capital.'],
  ['Udupi breakfast', 'Masala dosa and filter coffee, where the Udupi hotel began.'],
];
const FOOD_PICS = [
  ['/img/food-neer-ghee-roast.jpg', 'Neer dosa with prawns ghee roast at Red Rock Residency', 'neer dosa and ghee roast'],
  ['/img/food-machali-thali.jpg', 'A fish thali at Machali, Mangaluru', 'fish thali at Machali'],
  ['/img/food-sprouts-thali.jpg', 'A home-cooked plate of rice, curry, sprouts and papad at the hostel', 'home-cooked at the hostel'],
  ['/img/food-gadbad.jpg', 'A tall glass of gadbad ice cream at Pabbas, Mangaluru', 'gadbad at Pabbas'],
  ['/img/food-idli-vada-dip.jpg', 'Idli and vada dipped in sambar at the Jain restaurant in Mulki', 'idli vada dip, Mulki'],
];

export default async function Experiences() {
  const photos = await getPlacePhotos();
  return (
    <>
      <PageHero band="band-ocean" label="Experiences" lines={['A day', 'in Mulki.']} doodle="kayak"
        lead="There's more to Mulki than waves. Tell the crew what you love and they'll plan your days around it, from the morning session to a river that glows at night."
        hand="Sunsets, kayaks, temples, waterfalls."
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
      <section className="section season" id="season" aria-labelledby="season-title" style={{ background: 'var(--sb-white)' }}>
        <div className="wrap">
          <div className="section-head"><div><h2 id="season-title">The season of all-night stories</h2>
            <p className="muted">From November to May, this coast tells its oldest stories out loud. Yakshagana actors play the epics till sunrise. At a bhoota kola, a village's guardian spirit is danced back to life. These are the nights from Kantara, and they happen around us.</p></div></div>
          <div className="season-cards">
            {SEASON.map(([when, t, d, icon]) => (
              <article className="season-card reveal" key={t}><Illo name={icon} size={64} /><p className="season-when">{when}</p><h3>{t}</h3><p>{d}</p></article>
            ))}
          </div>
          <p className="fineprint">Dates move every year. Ask us what's on when you book.</p>
          <div className="two-col kola">
            <div className="reveal">
              <h2 id="kola-title" style={{ fontSize: 'var(--fs-h2)' }}>The night the spirits come</h2>
              <p className="lead">Long after dark, under oil lamps and drums, a performer with a painted face and a skirt of young coconut fronds becomes the daiva, the guardian spirit of a village or a family. The spirit dances, speaks, listens to people's troubles and blesses them. It goes on till dawn. This is bhoota kola, the oldest story on this coast, and the one Kantara carried to the rest of the world.</p>
              <ul className="kola-spirits">{SPIRITS.map(([n, d]) => <li key={n}><b>{n}</b><span>{d}</span></li>)}</ul>
            </div>
            <div className="reveal">
              <figure className="kola-fig"><img src="/img/art/varahi-dancers.jpg" alt="White dancers painted on a laterite-red wall by Shree Varahi Art, Hejamadi" loading="lazy" width="1400" height="1050" /><figcaption>the painted dancers of Hejamadi, across the river</figcaption></figure>
              <div className="includes"><p className="label">How to watch</p><Ticks items={WATCH} icons /></div>
              <p className="fineprint">Kolas happen on fixed dates between Deepavali and May. We can't promise one, but in season there's often one nearby. Ask us when you book.</p>
            </div>
          </div>
        </div>
      </section>
      <section className="section eat" id="food" aria-labelledby="food-title" style={{ background: 'var(--sb-offwhite)' }}>
        <div className="wrap two-col">
          <div className="reveal">
            <h2 id="food-title" style={{ fontSize: 'var(--fs-h2)' }}>What Mulki eats</h2>
            <p className="lead">This is Tulu Nadu, and every good day here ends at a table. At the hostel it's home-cooked food on steel plates. In town it's fish thali at Machali, neer dosa with prawns ghee roast, and gadbad at Pabbas. On temple runs, a simple meal that's become part of every trip.</p>
            <dl className="dishes">{DISHES.map(([n, d]) => <div key={n}><dt>{n}</dt><dd>{d}</dd></div>)}</dl>
          </div>
          <div className="food-mosaic">
            {FOOD_PICS.map(([src, alt, cap]) => <figure key={src}><img src={src} alt={alt} loading="lazy" /><figcaption>{cap}</figcaption></figure>)}
          </div>
        </div>
      </section>
      <section className="section map-section" id="mulki" style={{ background: 'var(--sb-white)' }}>
        <div className="wrap section-head"><div><h2>Days off: a coast to explore</h2>
          <p className="muted">Temples older than the roads, an island made of basalt, long beaches with hardly anyone on them. Tell us what you're curious about and we'll draw you a map, or come along.</p></div></div>
        <RegionMap photos={photos} />
      </section>
      <WaveSection bg="--sb-offwhite" n={2} id="photos">
        <div className="section-head" style={{ marginTop: '3rem' }}><div><h2>Life between river &amp; ocean</h2>
          <p className="muted">No stock photos, no filters beyond a little sunset.</p></div></div>
        <GalleryGrid exclude={['/img/palms-evening.jpg', ...DAY.flatMap((p) => p.photos.map((ph) => ph.src)), ...FOOD_PICS.map(([src]) => src)]} limit={6} />
        <a className="insta-cta" href={INSTAGRAM} aria-label="More on Instagram"><SocialIcon kind="instagram" size={52} /><span><Wavy>more every week on</Wavy><b>{INSTAGRAM_HANDLE}</b></span></a>
      </WaveSection>
      <BookingBand figure="skater" title={<>Want to be<br />in the next one?</>} lead="Tell us your dates and what you love. We'll plan the rest." btn="Come find your wave" />
    </>
  );
}
