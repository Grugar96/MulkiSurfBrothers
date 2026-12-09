import { SITE_URL, ADDRESS, EMAIL, PHONES, INSTAGRAM, YOUTUBE_URL, MAPS } from '@/lib/site';

// One business details block for Google and AI search: who we are, where, how to reach us.
// Only facts that are true and visible on the site. No self-written ratings (Google ignores
// self-serving review markup for local businesses).
const data = {
  '@context': 'https://schema.org',
  '@type': ['Hostel', 'SportsActivityLocation'],
  '@id': `${SITE_URL}/#business`,
  name: 'Surf Brothers',
  legalName: 'Whimsical Adventures',
  description: 'A surf stay by the Shambhavi backwater in Mulki, Karnataka: beginner surf lessons, AC hostel dorms and tents, kayaking and community.',
  url: SITE_URL,
  telephone: `+${PHONES[0][0]}`,
  email: EMAIL.value,
  image: `${SITE_URL}/img/sunset-board.jpg`,
  logo: `${SITE_URL}/icon.png`,
  priceRange: '₹2,000–₹35,000',
  currenciesAccepted: 'INR',
  checkinTime: '13:00',
  checkoutTime: '11:00',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Bappanadu',
    addressLocality: 'Mulki',
    addressRegion: 'Karnataka',
    postalCode: '574154',
    addressCountry: 'IN',
  },
  hasMap: MAPS,
  areaServed: ['Mulki', 'Mangaluru', 'Udupi'],
  amenityFeature: [
    { '@type': 'LocationFeatureSpecification', name: 'Air conditioning', value: true },
    { '@type': 'LocationFeatureSpecification', name: 'Wi-Fi', value: true },
    { '@type': 'LocationFeatureSpecification', name: 'Shared kitchen', value: true },
    { '@type': 'LocationFeatureSpecification', name: 'Women-only dorm', value: true },
  ],
  sameAs: [INSTAGRAM, YOUTUBE_URL],
};

export default function JsonLd() {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}
