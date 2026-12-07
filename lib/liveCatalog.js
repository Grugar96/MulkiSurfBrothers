// Server/ISR helper that hydrates storefront prices and offers from the Booking API catalog,
// falling back cleanly to static defaults in lib/site.js if the API is unreachable at build time.
import { fetchBookingCatalog } from '@/lib/bookingApi';
import {
  ADVANCE_PER_PERSON,
  KAYAK,
  MEALS,
  PACKAGES,
  PACKAGE_DAYS,
  PACKAGE_PRICE,
  POLICY,
  PRIVATE_SESSION,
  SKATE_HOUR,
  SURF_BUNDLES,
  WEEKDAY_OFFER,
} from '@/lib/site';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const PACKAGE_TITLES = Object.fromEntries(PACKAGES.map((p) => [p.days, p.title]));

export const inr = (n) => '₹' + Math.round(Number(n) || 0).toLocaleString('en-IN');

function formatDaysWindow(daysOfWeek) {
  if (!Array.isArray(daysOfWeek) || daysOfWeek.length === 0) return 'Monday to Thursday';
  const sorted = [...daysOfWeek].sort((a, b) => a - b);
  if (sorted.length === 4 && sorted.join(',') === '1,2,3,4') return 'Monday to Thursday';
  const isContiguous = sorted.every((d, idx) => idx === 0 || d === sorted[idx - 1] + 1);
  if (isContiguous && sorted.length >= 2) {
    return `${DAY_NAMES[sorted[0]]} to ${DAY_NAMES[sorted[sorted.length - 1]]}`;
  }
  return sorted.map((d) => DAY_NAMES[d]).filter(Boolean).join(', ');
}

export function buildSitePricingFromCatalog(catalog) {
  const products = catalog?.allProducts?.length
    ? catalog.allProducts
    : catalog?.products?.length
      ? catalog.products
      : [];

  const byCode = new Map(products.map((p) => [p.code, p]));
  const rupee = (code, fallback) => {
    const p = byCode.get(code);
    return p?.price?.amountPaise != null ? Math.round(p.price.amountPaise / 100) : fallback;
  };

  const pkgPrice = {
    camp: {
      3: rupee('pkg_camp_3day', PACKAGE_PRICE.camp[3]),
      5: rupee('pkg_camp_5day', PACKAGE_PRICE.camp[5]),
      7: rupee('pkg_camp_7day', PACKAGE_PRICE.camp[7]),
      10: rupee('pkg_camp_10day', PACKAGE_PRICE.camp[10]),
    },
    ac: {
      3: rupee('pkg_ac_3day', PACKAGE_PRICE.ac[3]),
      5: rupee('pkg_ac_5day', PACKAGE_PRICE.ac[5]),
      7: rupee('pkg_ac_7day', PACKAGE_PRICE.ac[7]),
      10: rupee('pkg_ac_10day', PACKAGE_PRICE.ac[10]),
    },
  };

  const stayNightly = {
    camp: rupee('camping', 1000),
    ac: rupee('ac_hostel', 1500),
  };

  const surfBundles = {
    1: rupee('group_session', SURF_BUNDLES[1]),
    3: rupee('surf_3day', SURF_BUNDLES[3]),
    5: rupee('surf_5day', SURF_BUNDLES[5]),
    7: rupee('surf_7day', SURF_BUNDLES[7]),
    10: rupee('surf_10day', SURF_BUNDLES[10]),
  };

  const privateSession = rupee('private_session', PRIVATE_SESSION);

  const meals = {
    none: MEALS.none,
    veg: { ...MEALS.veg, rate: rupee('food_veg', MEALS.veg.rate) },
    nonveg: { ...MEALS.nonveg, rate: rupee('food_nonveg', MEALS.nonveg.rate) },
  };

  const kayak = {
    day: rupee('day_kayaking', KAYAK.day),
    night: rupee('night_kayaking', KAYAK.night),
    moon: rupee('full_moon_kayaking', KAYAK.moon),
  };

  const skateHour = rupee('surfskate', SKATE_HOUR);

  const autoDiscount = (catalog?.automaticDiscounts || []).find(
    (d) =>
      d.type === 'FIXED_AMOUNT' &&
      d.amountPaise != null &&
      (!d.appliesTo?.length ||
        d.appliesTo.some((c) => c === 'PACKAGE' || c === 'STAY_SURF_PACKAGE' || c.startsWith('pkg_'))),
  );

  const weekdayOffer =
    autoDiscount?.amountPaise != null ? Math.round(autoDiscount.amountPaise / 100) : WEEKDAY_OFFER;
  const weekdayWindowLabel = formatDaysWindow(autoDiscount?.daysOfWeek);

  const payCfg = catalog?.payment || {};
  const advancePerPerson =
    payCfg.packageAdvanceType === 'FIXED_AMOUNT' && payCfg.packageAdvancePaise != null
      ? Math.round(payCfg.packageAdvancePaise / 100)
      : ADVANCE_PER_PERSON;

  const packages = PACKAGE_DAYS.map((d) => ({
    days: d,
    label: `${d} days · ${d - 1} nights`,
    title: PACKAGE_TITLES[d] || `${d} days`,
    camp: inr(pkgPrice.camp[d]),
    ac: inr(pkgPrice.ac[d]),
    tag: d === 5 ? 'Most popular' : undefined,
    primary: d === 5,
  }));

  const policy = {
    ...POLICY,
    package: [
      `${inr(advancePerPerson)} advance per person to confirm the booking`,
      ...POLICY.package.slice(1),
    ],
    offer: [
      `${inr(weekdayOffer)} off Stay & Surf packages`,
      `Valid for ${weekdayWindowLabel} check-ins`,
      ...POLICY.offer.slice(2),
    ],
  };

  return {
    isLive: products.length > 0,
    pkgPrice,
    stayNightly,
    packages,
    surfBundles,
    privateSession,
    meals,
    kayak,
    skateHour,
    weekdayOffer,
    weekdayWindowLabel,
    advancePerPerson,
    policy,
  };
}

export function hydrateFaqPricing(items, pricing) {
  const adv = inr(pricing.advancePerPerson);
  const night = inr(pricing.kayak.night);
  return items.map(([q, a]) => [
    q,
    a
      .replace(/night kayak \(₹[\d,]+\)/g, `night kayak (${night})`)
      .replace(/₹[\d,]+ advance per person/g, `${adv} advance per person`)
      .replace(/₹[\d,]+-per-person advance/g, `${adv}-per-person advance`),
  ]);
}

export async function getLiveSitePricing() {
  let catalog = null;
  try {
    catalog = await fetchBookingCatalog(undefined, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(3000),
    });
  } catch {
    catalog = null;
  }
  return buildSitePricingFromCatalog(catalog);
}
