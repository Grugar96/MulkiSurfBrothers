// The site's public address. On Hostinger (or any host) set NEXT_PUBLIC_SITE_URL, e.g. https://surfbrothers.in
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://surfbrothers.in').replace(/\/$/, '');
// Surf Brothers — site content and prices in one place.
// Items marked `placeholder: true` were carried over from the draft site and still
// need the owner's confirmation before launch. Search "placeholder" to find them all.

// WhatsApp goes to the first number; both are shown for calls.
export const PHONE = '919972158288';
export const PHONE_LABEL = '+91 99721 58288';
export const PHONES = [['919972158288', '+91 99721 58288'], ['919739319902', '+91 97393 19902']];
export const TAGLINE = 'Stay • Surf • Belong';
export const EMAIL = { value: 'surfbrothers567@gmail.com' }; // as listed on BookingSutra
export const INSTAGRAM = 'https://www.instagram.com/surfbrothers_mulki';
export const INSTAGRAM_HANDLE = '@surfbrothers_mulki';
// Our YouTube channel: link for the button, ID for the latest-videos row (public RSS, no key needed).
export const YOUTUBE_URL = 'https://www.youtube.com/@SurfBrothersmulki';
// Surfline's live report for Mulki (we link to it; Surfline has no public API to embed)
export const SURF_REPORT_URL = 'https://www.surfline.com/surf-reports-forecasts-cams/india/karnataka/dakshina-kannada/m-lki/1262546';
export const YOUTUBE_CHANNEL_ID = 'UCBfZWdG3MhDmduQ2u20SDQQ';
// Complaints and privacy contact (owner, 9 Dec 2026): Kiran, on the main number.
export const GRIEVANCE = { name: 'Kiran', role: 'Co-founder & manager', phoneLabel: PHONES[0][1] };
export const MAPS = 'https://maps.app.goo.gl/rz4vBZACQcednSep7';
export const ADDRESS = ['Surf Brothers', 'Bappanadu, Mulki', 'Karnataka 574154'];
export const wa = (text, to = PHONE) => `https://wa.me/${to}${text ? '?text=' + encodeURIComponent(text) : ''}`;

// Bookings go through our BookingSutra page. Paste its link here when it's live and every booking button
// on the site points to it. Until then (empty), each button opens WhatsApp with a message that fits it.
// The home-page hero film: the drone compilation. Put the files in public/video/ and list them here.
// landscape = wide screens (16:9, 1920x1080), portrait = phones (9:16, 1080x1920). Several clips play in turn.
export const HERO_FILM = {
  landscape: [{ src: '/video/waterfall-crew.mp4', poster: '/img/hero-poster.jpg' }],
  portrait: [{ src: '/video/hero-surf.mp4', poster: '/img/hero-poster.jpg' }],
};

// Taken offline 9 Dec 2026 (owner): BookingSutra isn't ready. Put the link back to switch every booking button,
// the payment FAQ and the terms back to BookingSutra.
export const BOOKINGSUTRA_URL = 'https://bookingsutra.com/surfbrothers-mulki';
export const BOOKING_URL = '';
export const BOOKING_ONLINE = !!BOOKING_URL;
export const bookHref = (msg = "Hi Surf Brothers! I'd like to book a stay.") => BOOKING_URL || wa(msg);

export const NAV = [['/stay','Stay'],['/experiences','Experiences'],['/surf','Surf'],['/our-story','Our story'],['/contact','Contact']];

// Proof points from the draft site (placeholders until confirmed)
export const PROOF = [
  { value: '4.9★', label: 'Google rating', placeholder: true },
  { value: '1000+', label: 'Students coached', placeholder: true },
  { value: 'ISA', label: 'Certified head coach' }, // only Manju holds ISA so far (owner, 9 Dec 2026)
  { value: '5:1', label: 'Max student ratio' }, // Kiran, Dec 2026: max 5 students per instructor
];

export const TESTIMONIALS = [
  // Public Google reviews, quoted from the copy deck (Dec 2026). The live Google feed replaces these once
  // GOOGLE_PLACES_API_KEY is set. Scenic photos only: never a stranger's face next to a reviewer's name.
  { quote: 'Initially I had a bit of fear about the waves. At day 5 I was so confident.', name: 'Sush', place: '5-day course · Google review', img: '/img/carry-board.jpg' },
  { quote: "One of the best experiences I've had, and the whole place feels like home.", name: 'Ravisankar S', place: '3 days + stay · Google review', img: '/img/sunset-surfers.jpg' },
  { quote: 'This place feels like home with your fav cousins.', name: 'Gnana Swaroop', place: 'Weekend with friends · Google review', img: '/img/boards-friends.jpg' },
  { quote: 'Had a really lovely experience with the 6-day surfing sessions!', name: 'Manikanta M.', place: '6-day course · Google review', img: '/img/sunset-walk.jpg' },
  /* retired placeholders: { quote: "Best surf hostel vibe I've found in India. The community, the river views, the waves — this place is magic.", name: 'Tom H.', place: 'Berlin, Germany', img: '/img/sunset-surfers.jpg', placeholder: true },
  { quote: 'Came for a weekend, stayed for two weeks. The long-stay package is incredible value. 10/10 would recommend.', name: 'Ananya R.', place: 'Mumbai', img: '/img/boards-friends.jpg', placeholder: true },
  { quote: 'I was terrified of the ocean. The coaches made me feel so safe — I stood up on my first day! Coming back next month.', name: 'Priya S.', place: 'Bengaluru', img: '/img/carry-board.jpg', placeholder: true }, */
];

// Team clips cut from the "Meet the team" reel live in public/video/team/<clip>.mp4 (+ .jpg poster).
export const CREW = [
  // Order set by Guru, 10 Dec 2026. Bios from the writer's round-2 copy deck (Roshan and Sachin lines come from Google reviews).
  { name: 'Manju', role: 'Head instructor', from: 'Karnataka', clip: 'manju', bio: 'ISA-certified, and a national bronze medallist in stand-up paddling. Patient, loud, and the reason the sea feels like family.' },
  { name: 'Roshan', role: 'Crew', clip: 'roshan', bio: 'Keeps the house running. By day two, you\'ll be calling him Roshan anna like everyone else.' },
  { name: 'Sachin', role: 'Crew', clip: 'sachin', bio: 'Looks after the hostel and everyone in it. One guest\'s review just says he\'s the best.' },
  { name: 'Vishal', role: 'Instructor', from: 'Tamil Nadu', clip: 'vishal', bio: 'New this season, and somehow always the first one in the water.' },
  { name: 'Sandy', role: 'Instructor', from: 'Andhra Pradesh', clip: 'sandy', bio: 'Beach drills, board safety and one more pop-up. Always one more.' },
  { name: 'Flinu', role: 'Instructor', from: 'Kerala', clip: 'flinu', bio: 'He\'ll get your paddling right before he lets you anywhere near a wave. You\'ll thank him on day three.' },
  { name: 'Gurukoushik', role: 'Guest Relationship Manager', from: 'Tamil Nadu', clip: 'gurukoushik', bio: 'The first face you\'ll see and the last one waving. Sorts your stay, plans your days off, paddles out beside you, and is usually filming when you stand up.' },
  { name: 'Dr. Anu', role: 'Instructor', from: 'Karnataka', clip: 'anu', bio: 'A doctor, and the first to notice if you\'ve skipped water or had too much sun. Also the last to leave the bonfire.' }, // TODO role: Guru to confirm
  { name: 'Chetu', role: 'The boys', clip: 'chetu', bio: 'The youngest on the crew. Already better than most of us.' },
  { name: 'Shivu', role: 'The boys', clip: 'shivu', bio: 'Never far from a board. Rarely far from the water.' },
  { name: 'Yuva', role: 'The boys', clip: 'yuva', bio: 'Turns up to every session, invited or not. Usually not.' },
];
export const OWNERS = [
  { initial: 'K', name: 'Kiran', role: 'Co-founder & manager' },
  { initial: 'S', name: 'Shreyas', role: 'Co-founder & manager' },
];

// ---------------- Prices (from the owner's price list, Nov 2026) ----------------
export const ROOMS = {
  camp: { name: 'Camping under the palms', short: 'Camping', img: '/img/palms-evening.jpg', alt: 'Palm trees by the camping area at sunset', desc: 'A tent inside the property, under the palms. Quiet nights, a sea breeze, and the sunset point a short walk away.', feats: ['Under the palms', 'Shared washrooms', 'Wi-Fi & open kitchen'] },
  ac: { name: 'AC hostel', short: 'AC hostel', img: '/img/board-hostel.jpg', alt: 'The hostel entrance with a painted surfboard', desc: 'Shared, mixed bunk-bed dorms, cool when the afternoon isn\'t. Room 1 is kept for women only. Every room is AC.', feats: ['Bunk beds, AC', 'Women-only dorm (Room 1)', 'Lockers', 'Wi-Fi & open kitchen'] },
};
export const PACKAGE_DAYS = [3, 5, 7, 10]; // nights = days - 1
export const PACKAGE_PRICE = { // per person, accommodation + surfing
  camp: { 3: 8000, 5: 11500, 7: 14500, 10: 18000 },
  ac: { 3: 10000, 5: 15000, 7: 19500, 10: 25000 },
};
export const SURF_BUNDLES = { 1: 2000, 3: 6000, 5: 10000, 7: 13000, 10: 17000 }; // group sessions, per person
export const PRIVATE_SESSION = 3000; // per person per session
export const MEALS = { none: { name: 'No meal plan', rate: 0 }, veg: { name: 'Veg meals', rate: 300 }, nonveg: { name: 'Non-veg meals', rate: 400 } }; // per person per day
export const KAYAK = { day: 600, night: 700, moon: 700 }; // morning ₹600; night, full moon and bioluminescence trips all ₹700
// Bioluminescence on this coast is usually seen October to March, brightest on dark, clear nights. Nature, so never guaranteed.
export const GLOW_MONTHS = [9, 10, 11, 0, 1, 2];
export const isGlowSeason = (d = new Date()) => GLOW_MONTHS.includes(d.getMonth());
export const SKATE_HOUR = 300; // surfskate, per person per hour
export const WEEKDAY_OFFER = 1000; // ₹ off per booking (to confirm with Kiran), Stay & Surf, Mon–Thu check-in, subject to availability
export const ADVANCE_PER_PERSON = 2000; // Stay & Surf, non-refundable, paid on BookingSutra
export const PLATFORM_FEE_PCT = 4; // BookingSutra adds 4% on the advance only (₹80 per ₹2,000), paid by the guest (owner, 9 Dec 2026)
export const PLATFORM_FEE = Math.round(ADVANCE_PER_PERSON * PLATFORM_FEE_PCT / 100);

// Peak season (owner, 8 Dec 2026): 20 Dec – 5 Jan every year, and any public holiday.
// During 20 Dec – 5 Jan the site shows these prices on its own (India time); public holidays
// can't be detected automatically, so the site says so next to the prices.
export const PEAK = {
  when: '20 Dec – 5 Jan and public holidays',
  package: { camp: { 3: 12000, 5: 17000, 7: 22000, 10: 29000 }, ac: { 3: 15000, 5: 21000, 7: 27000, 10: 35000 } },
  surf: { 1: 2500, 3: 7500, 5: 12500, 7: 16000, 10: 20000 },
  private: 4000,
  perks: ['Daily veg brunch included', 'Dinner optional: veg ₹300 · non-veg ₹400 a day'],
};
export function isPeak(d = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', month: 'numeric', day: 'numeric' }).formatToParts(d);
  const m = Number(parts.find((p) => p.type === 'month').value), day = Number(parts.find((p) => p.type === 'day').value);
  return (m === 12 && day >= 20) || (m === 1 && day <= 5);
}

// Cheapest way to buy n group sessions from the bundles above (e.g. 4 = 3-day + 1 session)
export function groupSurfPrice(n) {
  const sizes = Object.keys(SURF_BUNDLES).map(Number);
  const best = [0];
  for (let i = 1; i <= n; i++) best[i] = Math.min(...sizes.filter((k) => k <= i).map((k) => best[i - k] + SURF_BUNDLES[k]));
  return best[n] || 0;
}

export const SURF_INCLUDES = ['Two hours with your coach', 'A surfboard and basic surf equipment', 'Theory and drills before you get wet'];
export const PACKAGE_INCLUDES = ['A surf lesson every day, five of you per coach at most', 'Surfboard and basic surf equipment', 'The ice bath, for shoulders that paddled too hard', 'Cycles and outdoor games', 'Bonfires, music, karaoke and movie nights', 'Wi-Fi for work, and the open kitchen', 'A crew that plans your days off with you'];
export const POLICY = {
  surf: ['Full payment is required to confirm the booking', 'No refund after booking', 'Surf sessions are 2 hours', 'Guests staying elsewhere arrange their own travel to the surf location'],
  package: BOOKING_ONLINE
    ? [`₹${ADVANCE_PER_PERSON.toLocaleString('en-IN')} advance per person to confirm the booking, paid on BookingSutra`, `BookingSutra adds a ${PLATFORM_FEE_PCT}% platform fee on the advance (₹${PLATFORM_FEE} per person)`, 'Remaining payment at check-in', 'Advance payment is non-refundable']
    : [`₹${ADVANCE_PER_PERSON.toLocaleString('en-IN')} advance per person to confirm the booking`, 'Remaining payment at check-in', 'Advance payment is non-refundable'],
  general: 'Surf sessions are subject to ocean and weather conditions.',
  offer: [`₹${WEEKDAY_OFFER.toLocaleString('en-IN')} off Stay & Surf packages: use code WEEKDAY1000 when you book`, 'Valid for Monday to Thursday check-ins', 'Not valid in peak season', 'Subject to availability', 'Not applicable to Surf Only bookings', 'Cannot be combined with other offers'],
};

export const BOOKING_TYPES = {
  package: { name: 'Stay & Surf package', img: '/img/sunset-walk.jpg', alt: 'A surfer walking into the sea at sunset with a board', desc: 'A bed in Mulki and a surf lesson every day, plus bonfires and ice baths.', from: 'From ₹8,000 / person' },
  surf: { name: 'Surf only', img: '/img/beach-theory.jpg', alt: 'Students learning on the sand before a surf session', desc: 'Staying elsewhere? Pick any days you want to surf.', from: 'From ₹2,000 / session' },
};

const inr = (n) => '₹' + n.toLocaleString('en-IN');
export const PACKAGES = PACKAGE_DAYS.map((d) => ({
  days: d,
  label: `${d} days · ${d - 1} nights`,
  title: { 3: 'Long weekend', 5: 'Find your feet', 7: 'A full week', 10: 'Stay a while' }[d],
  camp: inr(PACKAGE_PRICE.camp[d]),
  ac: inr(PACKAGE_PRICE.ac[d]),
  peakCamp: inr(PEAK.package.camp[d]),
  peakAc: inr(PEAK.package.ac[d]),
  tag: d === 5 ? 'Most popular' : undefined,
  // who each package suits (tags, Dec 2026)
  for: { 3: 'Long weekend with friends', 5: 'First-timers', 7: 'Solo travellers', 10: 'Remote work & slow living' }[d],
  // one-line promise per package (writer's round 2, Dec 2026)
  promise: { 3: 'Long enough for a first wave and a story to tell on Monday.', 5: 'Long enough for the sea to start making sense.', 7: 'Long enough to ride green waves and know everyone\'s name.', 10: 'Long enough to forget which day it is.' }[d],
  primary: d === 5,
}));

// Positions are real (from Guru's pins, Nov 2026), projected onto a 400x520 map:
// x = (lon - 74.7745) / 0.012 * 400, y = (13.0782 - lat) / 0.0169 * 520.
// Surf point 13.06399,74.77857 · Surf Brothers 13.06994,74.78243 · Sunset point 13.07542,74.77960.
export const MAP_SPOTS = [
  { name: 'Surf spot', x: 137, y: 437, icon: 'board', lx: 160, ly: 482, img: '/img/carry-board.jpg', alt: 'A guest carrying a surfboard into the sea', text: "Our spot on Sasihitlu beach. The boards live here, the jeep drops you off and picks you up, and there's a freshwater well to rinse off after the session." },
  { name: 'Surf Brothers', x: 280, y: 254, icon: 'house', lx: 300, ly: 222, anchor: 'middle', img: '/img/board-hostel.jpg', alt: 'Hand-painted surfboard at the Surf Brothers hostel', text: 'Home base: the AC hostel and the camping area, tucked inside the property under the palms.' },
  { name: 'Kayaks', x: 236, y: 300, icon: 'kayak', lx: 262, ly: 330, img: '/img/kayak-river.jpg', alt: 'Kayaks on the Shambhavi river lined with mangroves', text: 'Right opposite the property, on the river. Morning paddles through the mangroves, night trips in glow season. Timings follow the tide.' },
  { name: 'Glowing river', x: 214, y: 175, icon: 'sparkle', lx: 244, ly: 168, img: '/img/river-dusk.jpg', alt: 'The Shambhavi river at dusk', text: 'In bioluminescence season the backwater glows at night. Book a night kayak to see it.' },
  { name: 'Sunset point', x: 170, y: 86, icon: 'sun', lx: 196, ly: 60, img: '/img/palms-evening.jpg', alt: 'Palm trees at sunset by the beach', text: 'Where the backwater meets the sea. A short walk from the hostel, best around 6 pm.' },
  { name: 'Mulki town', x: 362, y: 46, icon: 'pin', lx: 392, ly: 96, anchor: 'end', img: '/img/mulki-road.jpg', alt: 'A palm-lined road in Mulki', text: 'About 2 km up the road: Mulki railway station and the NH66 bus stand. Mangaluru airport (IXE) is about 25–45 minutes by road.' },
];

// Places worth a trip from Surf Brothers. Coordinates are approximate: check each pin once in Google My Maps.
// km/d = rough road distance and drive time from the hostel (straight line x 1.35, ~38 km/h); i = illustration.
// cat = filter chip; dir = north (Udupi side), south (Mangaluru side) or inland.
export const EXPLORE_CATS = [['all', 'Everything'], ['beach', 'Beaches'], ['temple', 'Temples'], ['heritage', 'Heritage'], ['nature', 'Nature & treks'], ['food', 'Food']];
export const EXPLORE = [
  { name: 'Bappanadu Durgaparameshwari temple', cat: 'temple', dir: 'here', km: 1, d: '5 min', i: 'temple', lat: 13.0905, lng: 74.7935, text: 'The old temple by the river, famous for its drum festival.' },
  { name: 'Sasihitlu beach', cat: 'beach', dir: 'here', km: 4, d: '10 min', i: 'ride', lat: 13.0660, lng: 74.7760, text: 'Our surf spot: a long, quiet beach where the Shambhavi meets the sea.' },
  { name: 'Jain restaurant', q: 'Jain restaurant Pandit Haribhat Road Mulki', url: 'https://maps.app.goo.gl/JaAj58vc4ETNMsLHA', cat: 'food', dir: 'here', km: 2, d: '5 min', i: 'chai', lat: 13.0928, lng: 74.7962, text: 'Our crew favourite for breakfast: poori, vada, and idli dunked in sambar.' },
  { name: 'Illada Vanas', q: 'Illada Vanas Mulki Kolachikambla Road', url: 'https://maps.app.goo.gl/RJQHBWLmgT8soYE77', cat: 'food', dir: 'here', km: 2, d: '5 min', i: 'fish', lat: 13.0960, lng: 74.7905, text: 'Banana-leaf meals with red rice, plus masala fish fry and prawns.' },
  { name: 'Hejamadi beach', q: 'Hejamadi Kodi beach', cat: 'beach', dir: 'here', km: 4, d: '10 min', i: 'shells', lat: 13.1000, lng: 74.7730, text: 'Just across the river mouth. The mural artists who inspired our illustrations are from here.' },
  { name: 'Padubidri beach', cat: 'beach', dir: 'north', km: 9, d: '20 min', i: 'beach', lat: 13.1405, lng: 74.7655, text: 'A clean Blue Flag beach, good for an evening walk.' },
  { name: 'Red Rock Residency', q: 'Red Rock Residency NITK beach Surathkal', cat: 'food', dir: 'south', km: 13, d: '25 min', i: 'fish', lat: 13.0105, lng: 74.7900, text: 'Neer dosa with prawns ghee roast, a short walk from NITK beach.' },
  { name: 'Surathkal lighthouse beach', cat: 'beach', dir: 'south', km: 15, d: '30 min', i: 'crash', lat: 12.9880, lng: 74.7830, text: 'Rocks, a lighthouse and big waves in the evening light.' },
  { name: 'Kateel Durgaparameshwari temple', cat: 'temple', dir: 'south', km: 17, d: '30 min', i: 'temple', lat: 12.9955, lng: 74.8600, text: 'A temple on a rock island in the Nandini river.' },
  { name: 'Kaup beach & lighthouse', cat: 'beach', dir: 'north', km: 22, d: '40 min', i: 'sunset', lat: 13.2240, lng: 74.7425, text: 'Climb the old lighthouse for the best sunset on this coast.' },
  { name: 'Panambur beach', cat: 'beach', dir: 'south', km: 22, d: '40 min', i: 'icecream', lat: 12.9370, lng: 74.8050, text: "Mangaluru's lively beach, with snacks and sunsets." },
  { name: 'Mattu beach', cat: 'beach', dir: 'north', km: 28, d: '50 min', i: 'starfish', lat: 13.2650, lng: 74.7300, text: 'A quiet stretch between river and sea, in the village of the famous Mattu brinjal.' },
  { name: 'Pilikula Nisargadhama', cat: 'nature', dir: 'south', km: 28, d: '50 min', i: 'peacock', lat: 12.9290, lng: 74.8970, text: 'Lake, gardens and a biological park: a good rest day.' },
  { name: 'Tannirbhavi beach', cat: 'beach', dir: 'south', km: 29, d: '50 min', i: 'beach', lat: 12.8930, lng: 74.8170, text: 'A cleaner, quieter Mangaluru beach. Take the little ferry from Sultan Battery.' },
  { name: 'Moodbidri Thousand Pillar Basadi', cat: 'heritage', dir: 'inland', km: 30, d: '50 min', i: 'temple', lat: 13.0720, lng: 74.9960, text: 'A 15th-century Jain temple where no two carved pillars are the same.' },
  { name: 'Sultan Battery', cat: 'heritage', dir: 'south', km: 30, d: '50 min', i: 'lock', lat: 12.8890, lng: 74.8260, text: 'An 18th-century black-stone watchtower on the Gurupura river.' },
  { name: 'Kadri Manjunatha temple', cat: 'temple', dir: 'south', km: 31, d: '55 min', i: 'temple', lat: 12.8870, lng: 74.8560, text: "One of Mangaluru's oldest temples, with caves and spring-fed ponds above it." },
  { name: 'Kudroli Gokarnanatha temple', cat: 'temple', dir: 'south', km: 32, d: '55 min', i: 'temple', lat: 12.8790, lng: 74.8320, text: 'A bright, colourful temple, lit up spectacularly at Dasara.' },
  { name: 'St Aloysius Chapel', cat: 'heritage', dir: 'south', km: 33, d: '55 min', i: 'shine', lat: 12.8730, lng: 74.8470, text: 'Every wall and ceiling covered in 19th-century paintings.' },
  { name: 'Pabbas', q: 'Pabbas Ideal Ice Cream Lalbagh Mangaluru', cat: 'food', dir: 'south', km: 32, d: '55 min', i: 'icecream', lat: 12.8868, lng: 74.8398, text: "Ideal's parlour in Lalbagh. Mangaluru is called India's ice cream capital: order a gadbad." },
  { name: 'Machali', q: 'Machali restaurant Kodialbail Mangaluru', cat: 'food', dir: 'south', km: 33, d: '55 min', i: 'fish', lat: 12.8795, lng: 74.8425, text: 'Seafood from a Konkani family. Get the big fish thali, and go early on weekends.' },
  { name: 'Karkala Gommateshwara', cat: 'heritage', dir: 'inland', km: 35, d: '1 hr', i: 'temple', lat: 13.2135, lng: 74.9930, text: 'A 13-metre stone statue on a rock hill, with views over the town.' },
  { name: 'Udupi Sri Krishna Matha', cat: 'temple', dir: 'north', km: 39, d: '1 hr 5 min', i: 'temple', lat: 13.3409, lng: 74.7525, text: 'The famous Krishna temple. Look through the Kanakana Kindi window.' },
  { name: 'Udupi breakfast', q: 'Mitra Samaj Udupi', cat: 'food', dir: 'north', km: 39, d: '1 hr 5 min', i: 'chai', lat: 13.3400, lng: 74.7515, text: 'Masala dosa, goli baje and filter coffee in the town that gave India the Udupi hotel.' },
  { name: 'Manipal End Point', cat: 'nature', dir: 'north', km: 40, d: '1 hr 10 min', i: 'sunset', lat: 13.3527, lng: 74.7745, text: 'A green viewpoint over the Swarna river valley. Go for sunset.' },
  { name: 'Hasta Shilpa Heritage Village', cat: 'heritage', dir: 'north', km: 41, d: '1 hr 10 min', i: 'house', lat: 13.3605, lng: 74.7935, text: 'Old Karnataka homes rebuilt piece by piece in Manipal. Book the tour ahead.' },
  { name: 'Malpe beach', cat: 'beach', dir: 'north', km: 42, d: '1 hr 10 min', i: 'beach', lat: 13.3510, lng: 74.7020, text: "Udupi's big beach and fishing harbour, lively in the evening." },
  { name: 'Someshwar beach', cat: 'beach', dir: 'south', km: 45, d: '1 hr 15 min', i: 'crash', lat: 12.7900, lng: 74.8540, text: 'Big black rocks, a seaside temple and crashing waves at the southern end.' },
  { name: "St Mary's Island", cat: 'nature', dir: 'north', km: 47, d: '1 hr 20 min', i: 'shells', lat: 13.3780, lng: 74.6730, text: 'Boat out from Malpe to an island of basalt columns. Boats run outside the monsoon.' },
  { name: 'Delta beach, Kodi Bengre', q: 'Delta Beach Kodi Bengre Udupi', cat: 'beach', dir: 'north', km: 47, d: '1 hr 20 min', i: 'kayak', lat: 13.3870, lng: 74.6940, text: 'A sandspit where the Swarna river meets the sea. Quiet and wide.' },
  { name: 'Varanga lake temple', cat: 'heritage', dir: 'inland', km: 49, d: '1 hr 20 min', i: 'kayak', lat: 13.3030, lng: 75.0410, text: 'A Jain temple in the middle of a lake, reached by a short boat ride.' },
  { name: 'Jamalabad fort trek', cat: 'nature', dir: 'inland', km: 74, d: '2 hr', i: 'falls', lat: 13.0340, lng: 75.2950, text: 'A steep climb up a granite peak to an old fort. Start early, carry water.' },
  { name: 'Maravanthe beach', cat: 'beach', dir: 'north', km: 95, d: '2 hr 35 min', i: 'car', lat: 13.7050, lng: 74.6440, text: 'The highway runs between the sea and a river here. The longest ride on this list.' },
];
// Our shared Google My Maps link for guests. Paste it here once the map is made and shared (see brand/maps/).
export const GUEST_MAP_URL = '';

export const GALLERY = [
  ['surf', 'sunset-board.jpg', 'A surfer holding a board at sunset', 'golden hour'],
  ['surf', 'carry-board.jpg', 'A guest carrying a blue surfboard into the sea', 'first steps in'],
  ['river', 'boat-sunset.jpg', 'Sunset seen from a boat', 'out on the water'],
  ['life', 'falls-crew-2.jpg', 'The crew sitting on the rocks at a waterfall', 'crew day out'],
  ['stay', 'board-art.jpg', 'Mandala art painted on a surfboard', 'board art'],
  ['food', 'food-gadbad.jpg', "A tall glass of gadbad ice cream at Pabbas, Mangaluru", "gadbad at Pabbas"],
  ['surf', 'beach-theory.jpg', 'Students learning theory on the sand', 'theory first'],
  ['river', 'kayak-river.jpg', 'Kayaking on the Shambhavi river', 'mangrove paddle'],
  ['life', 'night-volley.jpg', 'Night volleyball under string lights', "volleyball o'clock"],
  ['surf', 'sunset-surfers.jpg', 'Surfers in the water at sunset', 'last waves'],
  ['stay', 'board-hostel.jpg', 'A painted board at the hostel door', 'home base'],
  ['river', 'river-dusk.jpg', 'The river at dusk with birds', 'river at dusk'],
  ['life', 'celebration.jpg', 'The team celebrating with cake', 'any excuse for cake'],
  ['surf', 'boards-friends.jpg', 'Two guests with their surfboards', 'day one smiles'],
  ['life', 'sunset-dog.jpg', 'A beach dog against the sunset', 'beach security'],
  ['surf', 'green-board.jpg', 'A guest with a green surfboard on the beach', 'new board day'],
  ['life', 'falls-fun.jpg', 'Friends pulling faces at a waterfall', 'no filter needed'],
  ['life', 'jeep-crew.jpg', 'The crew in the jeep among coconut palms', 'road trip'],
  ['food', 'food-sprouts-thali.jpg', "A home-cooked plate of rice, vegetable curry, sprouts and papad", "home-cooked at the hostel"],
  ['food', 'food-neer-dosa.jpg', "Neer dosa, string hoppers, chicken curry and fish fry, home-cooked", "home-cooked coastal plate"],
  ['food', 'food-hostel-sprouts-curd.jpg', "Rice, sprouts, curd and beans palya in the afternoon sun", "hostel lunch"],
  ['food', 'food-hostel-curry.jpg', "Rice with potato curry, sprouts and curd", "hostel lunch"],
  ['food', 'food-hostel-clams.jpg', "Rice with rasam and a clam dry fry", "clams and rasam at the hostel"],
  ['food', 'food-tomato-rice.jpg', "Tomato rice with egg curry and a meat fry, home-cooked", "tomato rice and egg curry"],
  ['food', 'food-meals.jpg', "Rice with sambar and palya on a steel plate", "simple meals"],
  ['food', 'food-maggi-kulhad.jpg', "Maggi served in clay cups at the hostel", "midnight maggi at the hostel"],
  ['food', 'food-maggi-chai.jpg', "Maggi and chai at the hostel", "hostel snack"],
  ['food', 'food-temple-meal.jpg', "Rice, sambar and pickle served at a temple", "temple run meal"],
  ['food', 'food-machali-thali.jpg', "A fish thali with prawns fry and pomfret masala fry at Machali, Mangaluru", "fish thali at Machali"],
  ['food', 'food-fishfry.jpg', "Masala fish fry and prawns on banana leaves at Illada Vanas", "fish fry at Illada Vanas"],
  ['food', 'food-leaf-redrice.jpg', "Red boiled rice with sambar, palya and pickle on a banana leaf at Illada Vanas", "banana leaf meal"],
  ['food', 'food-neer-ghee-roast.jpg', "Neer dosa with prawns ghee roast at Red Rock Residency", "neer dosa and prawns ghee roast"],
  ['food', 'food-ghee-roast.jpg', "Prawns ghee roast on a banana leaf", "prawns ghee roast"],
  ['food', 'food-rava-fry.jpg', "A whole fish rava fry with onion salad", "fish rava fry"],
  ['food', 'food-poori-vada.jpg', "Poori, vada and sagu at the Jain restaurant in Mulki", "poori and vada"],
  ['food', 'food-idli-vada-dip.jpg', "Idli and vada dipped in sambar at the Jain restaurant in Mulki", "idli vada sambar dip"],
  ['food', 'food-idli-dip.jpg', "Idli soaked in sambar", "idli sambar dip"],
  ['food', 'food-idli-vada.jpg', "Idli, vada and kesari bath with juice", "breakfast in town"],
  ['food', 'food-kesari.jpg', "Kesari bath in a steel bowl", "kesari bath"],
  ['food', 'food-leaf-meal.jpg', "A rice meal with palya and pickle on an areca leaf plate", "lunch on a leaf"],
  ['food', 'food-chilli.jpg', "Mushroom basil chilli at Indica Cafe", "mushroom basil chilli at Indica Cafe"],
  ['food', 'food-biryani.jpg', "Biryani with a lime soda", "biryani day"],
  ['food', 'food-dessert.jpg', "A strawberry ice cream sundae at Pabbas", "Pabbas sundae"],
  ['food', 'food-hangyo-mango.jpg', "A Hangyo mango stick on a palm-lined road", "Hangyo mango stick"],
  ['food', 'food-mango-icecream.jpg', "Mango jelly ice cream in a can", "mango ice cream"],
  ['stay', 'morning-tea.jpg', 'Morning tea on the beach', 'chai first'],
  ['food', 'food-chai-kulhad.jpg', "Chai in clay cups in the hostel kitchen", "chai at the hostel"],
].map(([cat, file, alt, caption]) => ({ cat, src: `/img/${file}`, alt, caption }));

// FAQ answers in the crew's voice (writer's round 2, 10 Dec 2026), checked against the fact sheet.
export const HOME_FAQ = [
  ['Can complete beginners join?', 'Yes. Most of our guests had never stood on a board. Every session starts with the sea drawn in the sand and pop-up drills on land. Then you go into waist-deep whitewash on a big, soft board, with your coach beside you.'],
  ['Do I need to know how to swim?', 'No. Beginners stay in shallow, waist-deep water, with the board (which floats) leashed to your ankle and an instructor beside you. Tell us when you book and we’ll keep you closer in.'],
  ["I'm coming alone. Will I fit in?", 'Yes. Nobody here asks what you do for a living, and the crew lives on site, so there’s always someone to eat with, paddle with or sit by the fire with. By the second evening you’ll have a group, and probably a group chat.'],
  ["I'm over 40. Am I too old for this?", 'Not at all. If you can lie on a board and get up off the floor, you can learn. The boards are big and soft, you start in waist-deep whitewash, and you set the pace. Want a coach to yourself? Book a private 1:1 session.'],
  ["We're a group of women. Will we be comfortable?", 'Yes. The hostel has shared, mixed bunk-bed dorms, and Room 1 is a women-only dorm. Tell us when you book and we’ll keep it for you. Every room has AC and lockers, and the house goes quiet at 11 PM.'],
  ['Can I work remotely from here?', 'Yes. The Wi-Fi handles calls and everyday work. Mornings belong to the sea, and afternoons are quiet. Check in Monday to Thursday for ₹1,000 off (not in peak season).'],
  ['What if the sea is too rough?', 'Every evening we read the Surfline forecast for Mulki, and every morning we look at the sea ourselves. If it isn’t safe, we don’t go in. So far, the sea hasn’t made us cancel a single session.'],
  ['What do I need to bring for surfing?', 'Swimwear or board shorts that stay put, a rash guard or fitted quick-dry T-shirt, water-resistant sunscreen (SPF 50, reef-safe if you can), a towel, a water bottle and a change of clothes. We have the board and leash. The water is warm, so no wetsuit.'],
  ['What should I avoid before a session?', 'A heavy meal (eat something light an hour before), a late night, jewellery, watches and sunglasses (the sea keeps them), loose cotton clothes that drag, and contact lenses without a spare pair. And never paddle out alone outside a session until a coach says you’re ready.'],
  ['Will I stand up on my first day?', 'Most people do, even if it’s only for a few seconds, in their first session or two. Paddling and timing take longer. That’s why a few days make such a difference.'],
  ['When are sessions?', 'In the morning, roughly between 8 and 11. The tide picks the exact time for surfing and kayaking, so we tell you the evening before.'],
  ['Do I need to be fit?', 'No. Everyday fitness is enough, and you get stronger as you go. Expect tired shoulders for the first couple of days. The ice bath helps.'],
  ['What if I don’t want to surf every day?', 'Then don’t. Tell us what you like and we’ll plan around it: a mangrove paddle, a temple, a waterfall, a kola night in season, a long lunch in Udupi or the best sunset on the coast. Or a hammock. That counts too.'],
  ['When is the best time to surf in Mulki?', 'The surf season runs from September to May. June to August is monsoon, when the sea is too rough for lessons. Every session still depends on the ocean and the weather.'],
  ['When can I see the river glow?', 'Bioluminescence usually comes between October and March, brightest on dark, clear nights. Book a night kayak (₹700) and we’ll take you out when it’s glowing. It’s nature, so it’s never guaranteed.'],
  ["What's included in a surf lesson?", 'A 2-hour group session, with no more than 5 students per coach, led by our team under Manju, our ISA-certified head coach. You get a surfboard and leash. Theory and drills come first, then the water.'],
  ["What's the food like?", 'Home-cooked and local. At the hostel it’s simple home-style food, and the open kitchen is yours too. On days out it’s fish thali, neer dosa with prawns ghee roast and banana-leaf meals, and Mangaluru, India’s ice cream capital, is down the coast. Meals are ₹300 veg or ₹400 non-veg a day.'],
  ['Can I see a bhoota kola?', 'Often, yes, between Deepavali and May. It’s a sacred night-long ritual where a village’s guardian spirit, like Panjurli from Kantara, is danced to life, and the hosts are friendly and welcome guests. Whenever we can, the crew goes with you. When we can’t, we’ll tell you where, when and how to watch: modest clothes, a seat at the back, and ask before you film.'],
  ['Can I bring kids?', 'Yes, families are welcome. Under-18s stay with a parent or guardian, who also gives consent before they surf or kayak. Tell us their ages when you book and we’ll plan what suits them.'],
  ['How do I pay?', BOOKING_ONLINE
    ? 'Book online through our BookingSutra page, or message us on WhatsApp and we’ll help. Stay & Surf needs a ₹2,000 advance per person to confirm, plus BookingSutra’s 4% platform fee on the advance (₹80 per person). The rest is paid to us at check-in. Surf Only is paid in full to confirm the booking.'
    : 'Message us on WhatsApp with your dates and we’ll confirm your place and send the payment details. Stay & Surf needs a ₹2,000 advance per person to confirm, and the rest is paid when you arrive. Surf Only is paid in full to confirm.'],
  ['What is your refund policy?', 'Surf Only bookings are paid in full and can’t be refunded after booking. For Stay & Surf, the ₹2,000-per-person advance is non-refundable, and nothing else is charged until check-in. Sessions depend on the ocean and the weather. Plans changed? Message us as early as you can.'],
];

// A day (and the days off) at Surf Brothers, in order. Swap in your own photos/clips as they come.
export const HAPPENINGS = [
  ['7:30 am', 'before the world wakes', 'morning-tea.jpg', 'Morning tea being poured on the beach', 'chai'],
  ['8 am', 'the sea, drawn in sand', 'beach-theory.jpg', 'Students learning surf theory drawn in the sand', 'warmup'],
  ['9 am', 'into the water', 'carry-board.jpg', 'A guest carrying a surfboard into the sea', 'ride'],
  ['11 am', 'day one smiles', 'boards-friends.jpg', 'Two guests posing with their surfboards', 'fun'],
  ['afternoon', 'the mangroves, slowly', 'kayak-river.jpg', 'Kayaking on the Shambhavi river', 'kayak'],
  ['sunset', 'the sky does its thing', 'sunset-board.jpg', 'A surfer holding a board at sunset', 'sunset'],
  ['evening', "volleyball o'clock", 'night-volley.jpg', 'Night volleyball under string lights', 'volley'],
  ['any night', 'any excuse for cake', 'celebration.jpg', 'The team celebrating with a cake', 'icecream'],
  ['days off', 'the waterfall run', 'falls-crew.jpg', 'The crew sitting together at a waterfall', 'falls'],
  ['days off', 'roads with no plan', 'jeep-crew.jpg', 'The crew in the jeep among coconut palms', 'jeep'],
];
