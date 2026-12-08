import { SocialIcon } from '@/components/Social';
import Wavy from '@/components/Wavy';
import Illo from '@/components/Illo';
import { PageHero, WaveSection, BookingBand, FriezeBand } from '@/components/Sections';
import GalleryGrid from '@/components/GalleryGrid';
import RegionMap from '@/components/RegionMap';
import { getPlacePhotos } from '@/lib/feeds';
import { INSTAGRAM, INSTAGRAM_HANDLE, KAYAK, bookHref } from '@/lib/site';

export const metadata = {
  title: 'Experiences',
  description: 'Beyond surfing in Mulki: mangrove and bioluminescence kayaking, ice baths, cycling, beaches, sunsets and day trips from Mangaluru to Udupi.',
};
export const revalidate = 3600;

const inr = (n) => '₹' + n.toLocaleString('en-IN');

// Kiran's experiences list (Dec 2026), with what each one actually is here.
const EXPERIENCES = [
  { id: 'kayak', illo: 'kayak', img: '/img/kayak-river.jpg', alt: 'Kayaking through the mangroves on the Shambhavi', label: 'right outside our gate', title: 'Backwater kayaking',
    text: 'Paddle the Shambhavi through the mangroves in the morning, when the water is still and the birds are out.', price: `${inr(KAYAK.day)} / person`, book: "Hi Surf Brothers! I'd like to book a morning kayak." },
  { id: 'glow', illo: 'bio', img: '/img/river-dusk.jpg', alt: 'The river at dusk', label: 'October to March', title: 'Bioluminescence kayaking',
    text: 'On dark, clear nights in glow season, every paddle stroke lights the water blue. It’s nature, so it’s never guaranteed, but when it happens you won’t forget it.', price: `${inr(KAYAK.night)} / person`, book: "Hi Surf Brothers! I'd like to book a night kayak." },
  { id: 'icebath', illo: 'icebath', img: null, label: 'after the surf', title: 'Ice bath recovery',
    text: 'A cold plunge after the morning session. Sore shoulders say thank you, and it’s the best wake-up in Mulki.', price: 'With every Stay & Surf package' },
  { id: 'cycle', illo: 'cycle', img: '/img/mulki-road.jpg', alt: 'The road into Mulki', label: 'at your own pace', title: 'Cycling & local exploration',
    text: 'Take a cycle into town for chai, temples and the market, or ask us where to go. We’ll set you up.', price: 'With every Stay & Surf package' },
  { id: 'beach', illo: 'beach', img: '/img/boards-friends.jpg', alt: 'Friends with their boards on the beach', label: 'up and down the coast', title: 'Beach visits',
    text: 'Sasihitlu next door, Padubidri, Kaup lighthouse, Malpe and St Mary’s Island: thirty places on the map below.' },
  { id: 'sunset', illo: 'sunset', img: '/img/night-volley.jpg', alt: 'Volleyball under the lights in the evening', label: 'every evening', title: 'Sunset sessions',
    text: 'Volleyball, football and the sun going down over the Arabian Sea, then bonfires, movies, dinner and stories.' },
];

export default async function Experiences() {
  const photos = await getPlacePhotos();
  return (
    <>
      <PageHero band="band-ocean" label="Experiences" lines={['Beyond', 'the waves.']} doodle="kayak"
        lead="There's more to Mulki than waves. Some of the best memories happen outside the water, whether you're after adventure or a slower day."
        img="/img/river-dusk.jpg" alt="The Shambhavi river at dusk" />
      <WaveSection bg="--sb-offwhite" n={0}>
        <div className="section-head" style={{ marginTop: '3rem' }}>
          <div><Wavy as="p" className="label eyebrow">{"beyond surfing"}</Wavy><h2>Something to discover every day</h2></div>
        </div>
        <div className="xp-grid">
          {EXPERIENCES.map((x) => (
            <article className="xp-card reveal" id={x.id} key={x.id}>
              {x.img ? <img src={x.img} alt={x.alt} loading="lazy" /> : <div className="xp-illo"><Illo name={x.illo} size={120} /></div>}
              <div className="xp-body">
                <p className="xp-label">{x.label}</p>
                <h3>{x.title}</h3>
                <p>{x.text}</p>
                {x.price && <p className="xp-price">{x.price}</p>}
                {x.book && <a className="link-arrow" href={bookHref(x.book)} target="_blank" rel="noopener">Book it</a>}
              </div>
            </article>
          ))}
        </div>
      </WaveSection>
      <FriezeBand edgeBottom="var(--sb-white)" />
      <section className="section map-section" id="mulki" style={{ background: 'var(--sb-white)' }}>
        <div className="wrap section-head"><div><Wavy as="p" className="label eyebrow">{"discover mulki"}</Wavy><h2>A coastal town with its own rhythm</h2>
          <p className="muted">Quiet backwaters, long beaches, temples, Udupi food and coastal traditions. Take the road less travelled and meet the locals.</p></div></div>
        <RegionMap photos={photos} />
      </section>
      <WaveSection bg="--sb-offwhite" n={2} id="photos">
        <div className="section-head" style={{ marginTop: '3rem' }}><div><Wavy as="p" className="label eyebrow">{"real days here"}</Wavy><h2>Life between river &amp; ocean</h2>
          <p className="muted">No stock photos, no filters beyond a little sunset.</p></div></div>
        <GalleryGrid />
        <a className="insta-cta" href={INSTAGRAM} aria-label="More on Instagram"><SocialIcon kind="instagram" size={52} /><span><Wavy>more every week on</Wavy><b>{INSTAGRAM_HANDLE}</b></span></a>
      </WaveSection>
      <BookingBand figure="skater" title={<>Want to be<br />in the next one?</>} btn="Come find your wave" />
    </>
  );
}
