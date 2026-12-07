import BookRedirect from '@/components/BookRedirect';

// The online booking flow (components/BookingFlow.js) is switched off for now: bookings go through our
// BookingSutra page (lib/site.js BOOKING_URL), or WhatsApp until that page is live.
export const metadata = { title: 'Book your stay', description: 'Book a Stay & Surf package or surf lessons with Mulki Surf Brothers.' };

export default function Book() {
  return (
    <div className="book-page">
      <div className="wrap"><BookRedirect /></div>
    </div>
  );
}
