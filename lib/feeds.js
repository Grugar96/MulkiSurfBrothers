import { YOUTUBE_CHANNEL_ID, YOUTUBE_URL, EXPLORE } from './site';
// Server-side data for the home page: Google reviews, Instagram posts and YouTube videos.
// Each one refreshes on its own (cached for a few hours) and quietly returns null when not set up,
// so the site falls back to what it showed before.
//
// Setup (in the hosting dashboard → Environment variables, never in the code):
//   GOOGLE_PLACES_API_KEY  a Google Cloud key with "Places API (New)" switched on
//   GOOGLE_PLACE_ID        our place id (find it at developers.google.com/maps/documentation/places/web-service/place-id)
//   BEHOLD_FEED_ID         the feed id from behold.so after connecting @surfbrothers_mulki
//   YOUTUBE_CHANNEL_ID     optional override; defaults to our channel in lib/site.js

const HOURS = 3600;

export async function getGoogleReviews() {
  const key = process.env.GOOGLE_PLACES_API_KEY, id = process.env.GOOGLE_PLACE_ID;
  if (!key || !id) return null;
  try {
    const r = await fetch(`https://places.googleapis.com/v1/places/${id}?languageCode=en`, {
      headers: { 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': 'rating,userRatingCount,googleMapsUri,reviews' },
      next: { revalidate: 6 * HOURS },
    });
    if (!r.ok) return null;
    const d = await r.json();
    const reviews = (d.reviews || []).filter((v) => (v.rating || 0) >= 4 && (v.text?.text || v.originalText?.text))
      .map((v) => ({
        quote: (v.text?.text || v.originalText?.text).trim(),
        name: v.authorAttribution?.displayName || 'Google reviewer',
        photo: v.authorAttribution?.photoUri || null,
        url: v.authorAttribution?.uri || d.googleMapsUri,
        when: v.relativePublishTimeDescription || '',
        rating: v.rating || 5,
      }));
    return { rating: d.rating, count: d.userRatingCount, url: d.googleMapsUri, reviews };
  } catch { return null; }
}

export async function getInstagram(limit = 6) {
  const id = process.env.BEHOLD_FEED_ID;
  if (!id) return null;
  try {
    const r = await fetch(`https://feeds.behold.so/${id}`, { next: { revalidate: 3 * HOURS } });
    if (!r.ok) return null;
    const d = await r.json();
    const posts = (d.posts || d || []).slice(0, limit).map((p) => ({
      url: p.permalink,
      img: p.sizes?.medium?.mediaUrl || p.thumbnailUrl || p.mediaUrl,
      caption: (p.prunedCaption || p.caption || '').slice(0, 140),
      video: p.mediaType === 'VIDEO',
    })).filter((p) => p.img);
    return posts.length ? posts : null;
  } catch { return null; }
}

export async function getYouTube(limit = 3) {
  const id = process.env.YOUTUBE_CHANNEL_ID || YOUTUBE_CHANNEL_ID;
  if (!id) return null;
  try {
    const r = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${id}`, { next: { revalidate: 6 * HOURS } });
    if (!r.ok) return null;
    const xml = await r.text();
    const vids = [...xml.matchAll(/<entry>[\s\S]*?<yt:videoId>([^<]+)<\/yt:videoId>[\s\S]*?<title>([^<]*)<\/title>/g)]
      .slice(0, limit).map(([, vid, title]) => ({ id: vid, title: title.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"') }));
    return vids.length ? { channel: YOUTUBE_URL || `https://www.youtube.com/channel/${id}`, videos: vids } : null;
  } catch { return null; }
}

// Photos for the "places to explore" cards, from Google Maps (Places API (New)), using the same
// GOOGLE_PLACES_API_KEY as the reviews. One Text Search + one photo lookup per place, cached 3 days,
// so ~600 calls a month: inside Google's free monthly caps. Returns { [place name]: { src, by, byUrl } }.
// Google asks us to show the photographer's name when it is given (authorAttributions); the card does.
export async function getPlacePhotos() {
  const key = process.env.GOOGLE_PLACES_API_KEY;
  if (!key) return null;
  const one = async (p) => {
    try {
      const r = await fetch('https://places.googleapis.com/v1/places:searchText', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': 'places.photos' },
        body: JSON.stringify({ textQuery: p.q || `${p.name}, Karnataka`, pageSize: 1, locationBias: { circle: { center: { latitude: p.lat, longitude: p.lng }, radius: 5000 } } }),
        next: { revalidate: 3 * 24 * HOURS },
      });
      if (!r.ok) return null;
      const photo = (await r.json()).places?.[0]?.photos?.[0];
      if (!photo) return null;
      const m = await fetch(`https://places.googleapis.com/v1/${photo.name}/media?maxWidthPx=720&skipHttpRedirect=true&key=${key}`, { next: { revalidate: 3 * 24 * HOURS } });
      if (!m.ok) return null;
      const { photoUri } = await m.json();
      const a = photo.authorAttributions?.[0];
      return photoUri ? [p.name, { src: photoUri, by: a?.displayName || '', byUrl: a?.uri || '' }] : null;
    } catch { return null; }
  };
  const got = (await Promise.all(EXPLORE.map(one))).filter(Boolean);
  return got.length ? Object.fromEntries(got) : null;
}
