// Lightweight client for the Mulki Surf Brothers Booking & Operations API.
// Always runs only in the browser against CORS-enabled /api/booking/* endpoints.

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

export function fetchBookingCatalog(checkInDate) {
  const qs = checkInDate ? `?checkInDate=${encodeURIComponent(checkInDate)}` : '';
  return requestJson(`/api/booking/catalog${qs}`, { method: 'GET' });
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
