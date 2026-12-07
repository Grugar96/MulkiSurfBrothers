// Razorpay gateway wrapper for BookingFlow.
// Opens Razorpay Checkout modal for a persisted backend order, awaits capture or dismissal,
// and polls GET /api/booking/[bookingId]/status so confirmation comes strictly from the webhook.

import {
  fetchPublicBookingStatus,
  loadRazorpayCheckout,
} from '@/lib/bookingApi';

export const PAYMENT_LIVE = true;

export const makeRef = (start) => {
  const d = start || new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < 4; i++) s += abc[Math.floor(Math.random() * abc.length)];
  return `SB-${ymd}-${s}`;
};

async function pollBookingConfirmation(bookingId, onStatusChange) {
  onStatusChange?.('confirming');
  let lastStatus = null;
  for (let attempt = 0; attempt < 10; attempt++) {
    try {
      const st = await fetchPublicBookingStatus(bookingId);
      lastStatus = st;
      if (st.status === 'CONFIRMED' || st.status === 'PAID_NEEDS_RESOLUTION') {
        return st;
      }
    } catch {
      // transient network retry
    }
    await new Promise((r) => setTimeout(r, 1200));
  }
  return lastStatus;
}

export async function startPayment({
  bookingId,
  bookingReference,
  razorpay,
  name,
  email,
  phone,
  onPhaseChange,
}) {
  const rzpReady =
    PAYMENT_LIVE &&
    razorpay?.keyId &&
    razorpay?.orderId &&
    (await loadRazorpayCheckout());

  if (!rzpReady) {
    return { paid: false, pending: true };
  }

  return new Promise((resolve) => {
    let settled = false;
    const finish = (outcome) => {
      if (settled) return;
      settled = true;
      resolve(outcome);
    };

    const rzp = new window.Razorpay({
      key: razorpay.keyId,
      amount: razorpay.amountPaise,
      currency: razorpay.currency || 'INR',
      name: 'Surf Brothers Mulki',
      description: `Booking ${bookingReference}`,
      order_id: razorpay.orderId,
      prefill: { name, email, contact: phone },
      theme: { color: '#1F6F8B' },
      modal: {
        ondismiss: () => {
          finish({ paid: false, cancelled: true });
        },
      },
      handler: async () => {
        const booking = await pollBookingConfirmation(bookingId, onPhaseChange);
        if (booking?.status === 'CONFIRMED') {
          finish({ paid: true, booking });
          return;
        }
        if (booking?.status === 'PAID_NEEDS_RESOLUTION') {
          finish({ paid: false, needsResolution: true, booking });
          return;
        }
        finish({ paid: false, pending: true, booking });
      },
    });

    rzp.on('payment.failed', (resp) => {
      finish({
        paid: false,
        failed: true,
        error:
          resp?.error?.description ||
          'Payment failed. Your beds are released cleanly; please try again.',
      });
    });

    rzp.open();
  });
}
