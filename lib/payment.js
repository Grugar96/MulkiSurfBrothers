// Payment hook for the booking flow.
//
// Harsha's booking engine (availability hold + Razorpay) plugs in here. When it's ready:
//   1. set PAYMENT_LIVE to true
//   2. make startPayment() open the gateway and resolve with { paid: true, ref } on success,
//      or { paid: false, cancelled: true } if the guest closes it.
// The booking screen then shows the PAID surf ticket. Until then the ticket shows
// "Reserved · awaiting payment" and the guest gets the payment link on WhatsApp.

export const PAYMENT_LIVE = false;

export async function startPayment(/* { amount, ref, name, email, phone, summary } */) {
  if (!PAYMENT_LIVE) return { paid: false, pending: true };
  // e.g. const r = await openRazorpay({...}); return { paid: r.ok, ref: r.ref };
  return { paid: false, pending: true };
}

export const makeRef = (start) => {
  const d = start || new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = ''; for (let i = 0; i < 4; i++) s += abc[Math.floor(Math.random() * abc.length)];
  return `SB-${ymd}-${s}`;
};
