// Client helpers for the Mulki Surf Brothers Booking & Operations API.
// Runs in the browser against CORS-enabled /api/booking/* endpoints and on SSR with revalidate.

export const BOOKING_API_BASE = (
  process.env.NEXT_PUBLIC_BOOKING_API_URL ||
  'https://surf-brothers-admin-demo.vercel.app'
).replace(/\/+$/, '');

async function requestJson(path, init = {}) {
  const res = await fetch(`${BOOKING_API_BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    const issueMsg = Array.isArray(data?.issues) && data.issues[0]?.message;
    const msg = issueMsg || data?.error || `Request failed (${res.status})`;
    const err = new Error(msg);
    err.status = res.status;
    err.code = data?.code || null;
    throw err;
  }
  return data;
}

export function fetchBookingCatalog(checkInDate, init = {}) {
  const qs = checkInDate ? `?checkInDate=${encodeURIComponent(checkInDate)}` : '';
  return requestJson(`/api/booking/catalog${qs}`, { method: 'GET', ...init });
}

export function fetchBookingAvailability(productId, startDate, endDate) {
  const params = new URLSearchParams({ productId, startDate, endDate });
  return requestJson(`/api/booking/availability?${params.toString()}`, {
    method: 'GET',
  });
}

export function createBookingQuote(payload) {
  return requestJson('/api/booking/quote', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function submitBookingCheckout(payload) {
  return requestJson('/api/booking/checkout', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function fetchPendingBookingPayment(bookingId) {
  return requestJson(`/api/booking/${encodeURIComponent(bookingId)}/payment`, {
    method: 'GET',
  });
}

export function fetchPublicBookingStatus(bookingId) {
  return requestJson(`/api/booking/${encodeURIComponent(bookingId)}/status`, {
    method: 'GET',
  });
}

let razorpayLoadPromise = null;
export function loadRazorpayCheckout() {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  if (razorpayLoadPromise) return razorpayLoadPromise;

  razorpayLoadPromise = new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
  return razorpayLoadPromise;
}

// ── Shared pure helpers mirroring backend season.ts & pricing.ts ──────────

function parseYmdParts(ymd) {
  const [y, m, d] = String(ymd).slice(0, 10).split('-').map(Number);
  return { year: y || 2026, month: m || 1, day: d || 1 };
}

function toParts(input) {
  if (typeof input === 'string') return parseYmdParts(input);
  return {
    year: input.getFullYear(),
    month: input.getMonth() + 1,
    day: input.getDate(),
  };
}

function monthDayKey(month, day) {
  return month * 100 + day;
}

function normalizeSeasonKey(name) {
  return String(name || '').trim().toLowerCase().replace(/[\s_-]+/g, '_');
}

export function isDateInCatalogWindow(dateInput, window) {
  const check = toParts(dateInput);
  const start = parseYmdParts(window.startDate);
  const end = parseYmdParts(window.endDate);

  if (!window.isRecurring) {
    const checkKey = check.year * 10000 + monthDayKey(check.month, check.day);
    const startKey = start.year * 10000 + monthDayKey(start.month, start.day);
    const endKey = end.year * 10000 + monthDayKey(end.month, end.day);
    return checkKey >= startKey && checkKey <= endKey;
  }

  const checkMd = monthDayKey(check.month, check.day);
  const startMd = monthDayKey(start.month, start.day);
  const endMd = monthDayKey(end.month, end.day);
  if (startMd <= endMd) return checkMd >= startMd && checkMd <= endMd;
  return checkMd >= startMd || checkMd <= endMd;
}

export function resolveSeasonForDay(dateInput, catalog) {
  const windows = catalog?.seasonWindows;
  if (Array.isArray(windows) && windows.length > 0) {
    const matches = windows
      .filter((w) => w?.policy && isDateInCatalogWindow(dateInput, w))
      .sort((a, b) => {
        if ((b.priority || 0) !== (a.priority || 0)) {
          return (b.priority || 0) - (a.priority || 0);
        }
        const aCustom = normalizeSeasonKey(a.name) === 'custom' ? 1 : 0;
        const bCustom = normalizeSeasonKey(b.name) === 'custom' ? 1 : 0;
        return bCustom - aCustom;
      });
    return matches[0] || null;
  }

  // Fallback before live catalog hydrates (Sep–May surf season, Jun–Aug off-season)
  const parts = toParts(dateInput);
  const inSurf = parts.month >= 9 || parts.month <= 5;
  return inSurf
    ? {
        id: 'fallback-surf',
        name: 'surf_season',
        displayName: 'Surf Season',
        isRecurring: true,
        priority: 1,
        policy: {
          allowStayOnly: false,
          allowSurfSessions: true,
          allowSurfPrograms: true,
          allowStaySurfPackages: true,
          allowFood: true,
          allowDayKayaking: true,
          allowNightKayaking: true,
        },
      }
    : {
        id: 'fallback-off',
        name: 'off_season',
        displayName: 'Off Season',
        isRecurring: true,
        priority: 1,
        policy: {
          allowStayOnly: true,
          allowSurfSessions: false,
          allowSurfPrograms: false,
          allowStaySurfPackages: false,
          allowFood: true,
          allowDayKayaking: false,
          allowNightKayaking: false,
        },
      };
}

export function calculateCatalogGstRupees(afterDiscountRupees, gst) {
  if (!gst?.isEnabled || !gst.percentage || afterDiscountRupees <= 0) return 0;
  if (gst.isInclusive) {
    return Math.floor((afterDiscountRupees * gst.percentage) / (100 + gst.percentage));
  }
  return Math.floor((afterDiscountRupees * gst.percentage) / 100);
}

export function calculateCatalogAdvance(totalRupees, payment, context = {}) {
  if (totalRupees <= 0) return { canAdvance: false, advanceRupees: 0 };

  if (context.isSurfOnly && (payment?.surfOnlyFullPayment ?? true)) {
    return { canAdvance: false, advanceRupees: totalRupees };
  }

  if (context.isStaySurfPackage) {
    const pkgType = payment?.packageAdvanceType || 'FIXED_AMOUNT';
    if (pkgType === 'FIXED_AMOUNT') {
      const perUnitPaise = payment?.packageAdvancePaise ?? 200000;
      const units = payment?.packageAdvancePerGuest !== false ? Math.max(1, context.guestCount || 1) : 1;
      const adv = Math.min(Math.round((perUnitPaise * units) / 100), totalRupees);
      return { canAdvance: adv > 0 && adv < totalRupees, advanceRupees: adv };
    }
    const pct = payment?.packageAdvancePct ?? payment?.advancePercentage ?? 0;
    const adv = Math.min(Math.floor((totalRupees * pct) / 100), totalRupees);
    return { canAdvance: adv > 0 && adv < totalRupees, advanceRupees: adv };
  }

  const advType = payment?.advanceType || 'FIXED_AMOUNT';
  if (advType === 'FIXED_AMOUNT') {
    const fixed = Math.round((payment?.advanceAmountPaise ?? 0) / 100);
    const adv = Math.min(Math.max(fixed, 0), totalRupees);
    return { canAdvance: adv > 0 && adv < totalRupees, advanceRupees: adv };
  }
  const pct = payment?.advancePercentage ?? 0;
  const adv = Math.min(Math.floor((totalRupees * pct) / 100), totalRupees);
  return { canAdvance: adv > 0 && adv < totalRupees, advanceRupees: adv };
}
