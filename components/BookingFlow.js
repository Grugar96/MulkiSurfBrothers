'use client';
import { useEffect, useMemo, useState } from 'react';
import Wavy from './Wavy';
import { DoodleSvg } from './Doodle';
import Illo from './Illo';
import SurfTicket from './SurfTicket';
import { makeRef } from '@/lib/payment';
import {
  wa,
  ROOMS,
  PACKAGE_DAYS,
  PACKAGE_PRICE,
  SURF_BUNDLES,
  PRIVATE_SESSION,
  MEALS,
  KAYAK,
  SKATE_HOUR,
  isGlowSeason,
  WEEKDAY_OFFER,
  ADVANCE_PER_PERSON,
} from '@/lib/site';
import {
  createBookingQuote,
  fetchBookingAvailability,
  fetchBookingCatalog,
  fetchPublicBookingStatus,
  loadRazorpayCheckout,
  submitBookingCheckout,
} from '@/lib/bookingApi';

// Four short steps: what & how long → when & who → make it yours → details & pay.
// Live prices hydrate once per season from GET /api/booking/catalog for 0ms client math;
// availability checks on date selection; POST /quote + /checkout run only when clicking Pay.

const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
const DAY = 86400000;
const toKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const fromKey = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const fmt = (d, o = { weekday: 'short', day: 'numeric', month: 'short' }) => d.toLocaleDateString('en-IN', o);
const getIsoDow = (d) => { const day = d.getDay(); return day === 0 ? 7 : day; };
const isWeekdayOffer = (d) => { const w = d.getDay(); return w >= 1 && w <= 4; };
const inSurfSeason = (d) => { const m = d.getMonth(); return m >= 8 || m <= 4; };

const LEVEL_MAP = {
  Beginner: 'BEGINNER',
  'Been a few times': 'INTERMEDIATE',
  Confident: 'ADVANCED',
};

function computeOptimalGroupSurfRupees(sessions, bundleMap) {
  if (sessions < 1) return 0;
  const sizes = Object.keys(bundleMap).map(Number).filter((k) => k >= 1 && bundleMap[k] >= 0);
  if (!sizes.length) return 0;
  const best = [0];
  for (let i = 1; i <= sessions; i++) {
    let min = Infinity;
    for (const k of sizes) {
      if (k <= i && best[i - k] + bundleMap[k] < min) min = best[i - k] + bundleMap[k];
    }
    best[i] = min;
  }
  return Number.isFinite(best[sessions]) ? best[sessions] : 0;
}

const SYNODIC = 29.530588853;
const FM0 = Date.UTC(2000, 0, 21, 4, 40) + 5.5 * 3600000;
function fullMoonsBetween(a, b) {
  const out = [];
  let k = Math.floor((a.getTime() - FM0) / (SYNODIC * DAY)) - 1;
  for (;;) {
    const t = new Date(FM0 + k * SYNODIC * DAY);
    const d = new Date(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate());
    if (d > b) break;
    if (d >= a) out.push(d);
    k++;
  }
  return out;
}
const isFullMoon = (d) => fullMoonsBetween(addDays(d, 0), addDays(d, 0)).length > 0;

const STEPS = ['What & how long', 'When & who', 'Make it yours', 'Details & pay'];
const PKG_NOTE = { 3: 'A first taste', 5: 'Best for first-timers', 7: 'Real progress', 10: 'Live the surf life' };

function Calendar({ value, onPick, span, offerTags, month, setMonth, availMap, guests }) {
  const today = useMemo(() => { const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); }, []);
  const [hover, setHover] = useState(null);
  const start = hover || value;
  const end = start ? addDays(start, span - 1) : null;
  const months = [month, new Date(month.getFullYear(), month.getMonth() + 1, 1)];

  function isStaySoldOut(day) {
    if (!availMap || span < 2) return false;
    for (let i = 0; i < span - 1; i++) {
      const k = toKey(addDays(day, i));
      if (k in availMap && availMap[k] < guests) return true;
    }
    return false;
  }

  return (
    <div className="bk-cal">
      <div className="bk-cal-nav">
        <button type="button" aria-label="Previous month" disabled={month <= new Date(today.getFullYear(), today.getMonth(), 1)} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}>‹</button>
        <button type="button" aria-label="Next month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}>›</button>
      </div>
      <div className="bk-cal-months">
        {months.map((m, mi) => {
          const first = (m.getDay() + 6) % 7;
          const n = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
          return (
            <div className={`bk-month${mi ? ' second' : ''}`} key={toKey(m)}>
              <p className="bk-month-name">{fmt(m, { month: 'long', year: 'numeric' })}</p>
              <div className="bk-grid" role="grid" onMouseLeave={() => setHover(null)}>
                {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <span key={i} className="bk-dow">{d}</span>)}
                {Array.from({ length: first }, (_, i) => <span key={'e' + i} />)}
                {Array.from({ length: n }, (_, i) => {
                  const d = new Date(m.getFullYear(), m.getMonth(), i + 1);
                  const soldOut = isStaySoldOut(d);
                  const off = d <= today || !inSurfSeason(d) || !inSurfSeason(addDays(d, span - 1)) || soldOut;
                  const inRange = start && d >= start && d <= end;
                  const cls = ['bk-day', inRange && 'in', start && +d === +start && 'first', end && +d === +end && 'last', off && 'off'].filter(Boolean).join(' ');
                  return (
                    <button type="button" key={i} className={cls} disabled={off} aria-pressed={!!(value && +d === +value)}
                      aria-label={`${fmt(d, { weekday: 'long', day: 'numeric', month: 'long' })}${soldOut ? ', sold out' : ''}${offerTags && isWeekdayOffer(d) ? ', weekday offer' : ''}${isFullMoon(d) ? ', full moon' : ''}`}
                      onMouseEnter={() => !off && setHover(d)} onClick={() => onPick(d)}>
                      <span>{i + 1}</span>
                      {!off && offerTags && isWeekdayOffer(d) && <i className="bk-tag" aria-hidden="true" />}
                      {isFullMoon(d) && <i className="bk-moon" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <p className="bk-legend">{offerTags && <span><i className="bk-tag" /> ₹1,000 off Mon–Thu arrivals</span>}<span><i className="bk-moon" /> full moon</span><span className="muted">Surf season Sep–May</span></p>
    </div>
  );
}

function Stepper({ value, set, min = 1, max = 12, label }) {
  return (
    <div className="bk-stepper" role="group" aria-label={label}>
      <button type="button" onClick={() => set(Math.max(min, value - 1))} disabled={value <= min} aria-label={`Fewer ${label}`}>−</button>
      <output aria-live="polite">{value}</output>
      <button type="button" onClick={() => set(Math.min(max, value + 1))} disabled={value >= max} aria-label={`More ${label}`}>+</button>
    </div>
  );
}

export default function BookingFlow() {
  const [step, setStep] = useState(0);
  const [type, setType] = useState('stay');
  const [days, setDays] = useState(5);
  const [surfMode, setSurfMode] = useState('group');
  const [sessions, setSessions] = useState(1);
  const [surfDays, setSurfDays] = useState(3);
  const [start, setStart] = useState(null);
  const [calMonth, setCalMonth] = useState(() => {
    const t = new Date();
    return new Date(t.getFullYear(), t.getMonth(), 1);
  });
  const [guests, setGuests] = useState(1);
  const [room, setRoom] = useState('camp');
  const [meals, setMeals] = useState('none');
  const [extras, setExtras] = useState({ night: false, moon: false, day: false, skate: false });
  const [skateHours, setSkateHours] = useState(1);
  const [pay, setPay] = useState('advance');
  const [form, setForm] = useState({ name: '', email: '', phone: '', levels: ['Beginner'], others: [], ecName: '', ecPhone: '', coupon: '', waiver: false });
  const [touched, setTouched] = useState({});
  const [tried, setTried] = useState(false);

  // Server sync states (non-blocking for 0ms math)
  const [catalog, setCatalog] = useState(null);
  const [availMap, setAvailMap] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [done, setDone] = useState(false);
  const [status, setStatus] = useState('pending');
  const [bookingRef, setBookingRef] = useState('');

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const t = q.get('type'); const d = Number(q.get('days')); const r = q.get('room'); const dt = q.get('date'); const g = Number(q.get('guests'));
    if (t === 'surf' || t === 'stay' || t === 'package') setType(t === 'surf' ? 'surf' : 'stay');
    if (t === 'surf' && SURF_BUNDLES[d]) setSurfDays(d);
    if (t !== 'surf' && PACKAGE_DAYS.includes(d)) setDays(d);
    if (r === 'ac' || r === 'camp') setRoom(r);
    if (g > 0 && g <= 12) setGuests(g);
    const pr = q.get('program'); if (t === 'surf' && (pr === 'private' || pr === 'group')) setSurfMode(pr);
    const ad = q.get('addon'); if (ad === 'kayak-night') setExtras((x) => ({ ...x, night: true }));
    if (q.get('preview') === 'ticket' || q.get('preview') === 'held') { // design preview of the last screen
      const d0 = addDays(new Date(), 21); setStart(d0); setGuests(2); setExtras((x) => ({ ...x, night: true }));
      setForm((f) => ({ ...f, name: 'Asha Rao', others: ['Kiran Rao'], levels: ['Beginner', 'Been a few times'] }));
      setBookingRef(makeRef(d0)); setStatus(q.get('preview') === 'ticket' ? 'paid' : 'pending'); setDone(true);
    }
    const now = new Date(); now.setHours(0, 0, 0, 0);
    const okDate = dt && /^\d{4}-\d{2}-\d{2}$/.test(dt) && fromKey(dt) > now && inSurfSeason(fromKey(dt));
    if (okDate) {
      const picked = fromKey(dt);
      setStart(picked);
      setCalMonth(new Date(picked.getFullYear(), picked.getMonth(), 1));
    }
    if (t || ad) setStep(okDate ? 2 : 1);
  }, []);

  // Hydrate live catalog prices once (and refresh if start date changes season)
  const catalogDateKey = useMemo(() => toKey(start || addDays(new Date(), 1)), [start]);
  useEffect(() => {
    let active = true;
    fetchBookingCatalog(catalogDateKey)
      .then((res) => { if (active) setCatalog(res); })
      .catch(() => {});
    return () => { active = false; };
  }, [catalogDateKey]);

  const productsByCode = useMemo(() => {
    const map = {};
    for (const p of catalog?.products || []) map[p.code] = p;
    return map;
  }, [catalog]);

  // Fetch bed availability only for visible calendar window when Stay & Surf is chosen
  const selectedRoomCode = room === 'ac' ? 'ac_hostel' : 'camping';
  const selectedRoomProductId = productsByCode[selectedRoomCode]?.id || null;
  useEffect(() => {
    if (type !== 'stay' || !selectedRoomProductId) {
      setAvailMap({});
      return;
    }
    let active = true;
    const wStart = toKey(calMonth);
    const wEndDate = new Date(calMonth.getFullYear(), calMonth.getMonth() + 2, 0);
    fetchBookingAvailability(selectedRoomProductId, wStart, toKey(wEndDate))
      .then((res) => {
        if (!active) return;
        const map = {};
        for (const day of res.days || []) map[day.date] = day.availableQuantity;
        setAvailMap(map);
      })
      .catch(() => {});
    return () => { active = false; };
  }, [type, selectedRoomProductId, calMonth]);

  const span = type === 'stay' ? days : surfMode === 'group' ? surfDays : sessions;
  const end = start ? addDays(start, span - 1) : null;
  useEffect(() => { if (start && end && !inSurfSeason(end)) setStart(null); }, [start, end]); // length changed so the trip now runs into monsoon
  const moons = start ? fullMoonsBetween(addDays(start, -2), addDays(end, 2)) : []; // full moon on or within 2 days of the trip
  const moonNight = moons[0];
  // Moonlight drowns out bioluminescence, so a trip near a full moon gets the full-moon kayak instead of the glow pitch.
  const glow = !moonNight && (start ? (isGlowSeason(start) || isGlowSeason(end)) : isGlowSeason());

  // Merge catalog rates seamlessly with static site.js defaults for 0ms math
  const livePrices = useMemo(() => {
    const rupee = (code, fallback) =>
      productsByCode[code]?.price?.amountPaise != null
        ? Math.round(productsByCode[code].price.amountPaise / 100)
        : fallback;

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
    const surfBundles = {
      1: rupee('group_session', SURF_BUNDLES[1]),
      3: rupee('surf_3day', SURF_BUNDLES[3]),
      5: rupee('surf_5day', SURF_BUNDLES[5]),
      7: rupee('surf_7day', SURF_BUNDLES[7]),
      10: rupee('surf_10day', SURF_BUNDLES[10]),
    };
    const autoOffer = (catalog?.automaticDiscounts || []).find((d) =>
      (d.daysOfWeek || []).length > 0 && d.type === 'FIXED_AMOUNT'
    );
    const weekdayOffRupees = autoOffer?.amountPaise ? Math.round(autoOffer.amountPaise / 100) : WEEKDAY_OFFER;
    const weekdayPerGuest = autoOffer ? Boolean(autoOffer.perGuest) : false;

    const pkgAdvancePaise = catalog?.payment?.packageAdvancePaise;
    const advPerPerson = pkgAdvancePaise != null ? Math.round(pkgAdvancePaise / 100) : ADVANCE_PER_PERSON;

    return {
      pkgPrice,
      surfBundles,
      privateSession: rupee('private_session', PRIVATE_SESSION),
      vegMeal: rupee('food_veg', MEALS.veg.rate),
      nonVegMeal: rupee('food_nonveg', MEALS.nonveg.rate),
      dayKayak: rupee('day_kayaking', KAYAK.day),
      nightKayak: rupee('night_kayaking', KAYAK.night),
      moonKayak: rupee('full_moon_kayaking', KAYAK.moon),
      skateHour: rupee('surfskate', SKATE_HOUR),
      weekdayOffRupees,
      weekdayPerGuest,
      weekdayDays: autoOffer?.daysOfWeek || [1, 2, 3, 4],
      advPerPerson,
    };
  }, [productsByCode, catalog]);

  const lines = useMemo(() => {
    const L = [];
    if (type === 'stay') {
      L.push([`${ROOMS[room].short} · ${days}D/${days - 1}N × ${guests}`, livePrices.pkgPrice[room][days] * guests]);
      if (meals !== 'none') {
        const mealRate = meals === 'veg' ? livePrices.vegMeal : livePrices.nonVegMeal;
        L.push([`${MEALS[meals].name} · ${days} days × ${guests}`, mealRate * days * guests]);
      }
      if (start && livePrices.weekdayDays.includes(getIsoDow(start))) {
        const disc = livePrices.weekdayPerGuest ? livePrices.weekdayOffRupees * guests : livePrices.weekdayOffRupees;
        L.push(['Mon–Thu arrival', -disc]);
      }
    } else if (surfMode === 'group') {
      L.push([`Group lessons · ${surfDays} day${surfDays > 1 ? 's' : ''} × ${guests}`, computeOptimalGroupSurfRupees(surfDays, livePrices.surfBundles) * guests]);
    } else {
      L.push([`Private 1:1 · ${sessions} session${sessions > 1 ? 's' : ''} × ${guests}`, livePrices.privateSession * sessions * guests]);
    }
    if (extras.night) L.push([`Night kayak × ${guests}`, livePrices.nightKayak * guests]);
    if (extras.moon && moonNight) L.push([`Full-moon kayak × ${guests}`, livePrices.moonKayak * guests]);
    if (extras.day) L.push([`Morning kayak × ${guests}`, livePrices.dayKayak * guests]);
    if (extras.skate) L.push([`Surfskate · ${skateHours} hr × ${guests}`, livePrices.skateHour * skateHours * guests]);
    return L;
  }, [type, room, days, guests, meals, start, surfMode, surfDays, sessions, extras, skateHours, moonNight, livePrices]);

  const total = Math.max(0, lines.reduce((a, [, v]) => a + v, 0));
  const canAdvance = type === 'stay';
  const advance = Math.min(total, livePrices.advPerPerson * guests);
  const dueNow = canAdvance && pay === 'advance' ? advance : total;

  const stayMinAvailable = useMemo(() => {
    if (type !== 'stay' || !start || !Object.keys(availMap).length) return null;
    let min = Infinity;
    for (let i = 0; i < days - 1; i++) {
      const k = toKey(addDays(start, i));
      if (k in availMap && availMap[k] < min) min = availMap[k];
    }
    return Number.isFinite(min) ? min : null;
  }, [type, start, days, availMap]);

  const stayInsufficient = stayMinAvailable !== null && stayMinAvailable < guests;

  const digits = (v) => v.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');
  const errs = {
    name: !form.name.trim() ? 'Add your full name' : '',
    email: !form.email.trim() ? 'Add your email' : !/^\S+@\S+\.\S{2,}$/.test(form.email.trim()) ? 'That email looks incomplete, e.g. name@gmail.com' : '',
    phone: !form.phone.trim() ? 'Add your mobile number' : digits(form.phone).length !== 10 ? 'Mobile number needs 10 digits' : '',
    ecName: !form.ecName.trim() ? 'Add a name for your emergency contact' : '',
    ecPhone: !form.ecPhone.trim() ? 'Add their phone number' : digits(form.ecPhone).length !== 10 ? 'Their number needs 10 digits' : '',
    waiver: !form.waiver ? 'Tick to accept the waiver' : '',
  };
  for (let g = 0; g < guests - 1; g++) errs['g' + g] = (form.others[g] || '').trim() ? '' : `Add guest ${g + 2}'s name`;
  const LABEL = { name: 'your name', email: 'email', phone: 'mobile', ecName: 'emergency contact', ecPhone: 'their phone', waiver: 'the waiver' };
  const missing = Object.entries(errs).filter(([, v]) => v).map(([k]) => LABEL[k] || `guest ${Number(k.slice(1)) + 2}'s name`);
  const show = (k) => (touched[k] || tried) && errs[k];
  const blur = (k) => () => setTouched((t) => ({ ...t, [k]: true }));
  const valid = [
    true,
    Boolean(start) && !stayInsufficient,
    !stayInsufficient,
    missing.length === 0 && !stayInsufficient,
  ];

  async function handleCheckoutSubmit() {
    if (!start) return;
    if (missing.length > 0) {
      setTried(true);
      setTimeout(() => { const el = document.querySelector('.bk [aria-invalid="true"]'); if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.focus({ preventScroll: true }); } }, 30);
      return;
    }
    setSubmitError(null);
    setSubmitting(true);

    try {
      const activityIds = [];
      const activityQuantities = {};
      if (extras.night && productsByCode.night_kayaking) activityIds.push(productsByCode.night_kayaking.id);
      if (extras.moon && moonNight && productsByCode.full_moon_kayaking) activityIds.push(productsByCode.full_moon_kayaking.id);
      if (extras.day && productsByCode.day_kayaking) activityIds.push(productsByCode.day_kayaking.id);
      if (extras.skate && productsByCode.surfskate) {
        activityIds.push(productsByCode.surfskate.id);
        activityQuantities[productsByCode.surfskate.id] = skateHours;
      }

      const foodProductId =
        type === 'stay' && meals === 'veg'
          ? productsByCode.food_veg?.id || null
          : type === 'stay' && meals === 'nonveg'
            ? productsByCode.food_nonveg?.id || null
            : null;

      let quotePayload;
      if (type === 'stay') {
        const pkgCode = `pkg_${room}_${days}day`;
        const pkgProductId = productsByCode[pkgCode]?.id;
        if (!pkgProductId) {
          throw new Error('Live catalog could not match selected package. Ensure server database is seeded.');
        }
        quotePayload = {
          checkInDate: toKey(start),
          checkOutDate: toKey(addDays(start, days - 1)),
          guestCount: guests,
          packageProductId: pkgProductId,
          foodProductId,
          activityProductIds: activityIds,
          ...(Object.keys(activityQuantities).length ? { activityQuantities } : {}),
          ...(form.coupon.trim() ? { couponCode: form.coupon.trim().toUpperCase() } : {}),
        };
      } else {
        const sessionCount = surfMode === 'group' ? surfDays : sessions;
        const surfCode = surfMode === 'group' ? 'group_session' : 'private_session';
        const surfProductId = productsByCode[surfCode]?.id;
        if (!surfProductId) {
          throw new Error('Live catalog could not match selected surf lesson.');
        }
        const sessionDates = Array.from({ length: sessionCount }, (_, idx) => toKey(addDays(start, idx)));
        quotePayload = {
          checkInDate: toKey(start),
          checkOutDate: toKey(addDays(start, Math.max(1, sessionCount - 1))),
          sessionDates,
          guestCount: guests,
          surfProductId,
          surfQuantity: sessionCount,
          activityProductIds: activityIds,
          ...(Object.keys(activityQuantities).length ? { activityQuantities } : {}),
          ...(form.coupon.trim() ? { couponCode: form.coupon.trim().toUpperCase() } : {}),
        };
      }

      const quoted = await createBookingQuote(quotePayload);
      if (quoted.requiresEnquiry || !quoted.quote?.id) {
        throw new Error(quoted.enquiryReason || 'Custom enquiry required for these dates.');
      }

      const mealPref = meals === 'veg' ? 'VEG' : meals === 'nonveg' ? 'NON_VEG' : undefined;
      const checkout = await submitBookingCheckout({
        quoteId: quoted.quote.id,
        paymentChoice: canAdvance ? pay : 'full',
        leadGuest: {
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
        },
        additionalGuests: form.others.slice(0, Math.max(0, guests - 1)).map((name, i) => ({
          name: (name || `Guest ${i + 2}`).trim(),
          surfLevel: LEVEL_MAP[form.levels[i + 1]] || 'BEGINNER',
          ...(mealPref ? { mealPreference: mealPref } : {}),
        })),
        emergencyContact: {
          name: form.ecName.trim(),
          phone: form.ecPhone.trim(),
        },
        waiverAccepted: true,
      });

      const rzpReady = checkout.razorpay?.keyId && checkout.razorpay?.orderId && (await loadRazorpayCheckout());
      if (!rzpReady) {
        setConfirmedBooking({
          bookingReference: checkout.booking.bookingReference,
          status: checkout.booking.status,
          totalPaise: checkout.booking.totalPaise,
          advancePaidPaise: 0,
          balancePaise: checkout.booking.balancePaise,
          amountDuePaise: checkout.booking.amountDuePaise,
          pendingPaymentOnly: true,
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const rzp = new window.Razorpay({
        key: checkout.razorpay.keyId,
        amount: checkout.razorpay.amountPaise,
        currency: checkout.razorpay.currency,
        name: 'Surf Brothers Mulki',
        description: `Booking ${checkout.booking.bookingReference}`,
        order_id: checkout.razorpay.orderId,
        prefill: {
          name: form.name.trim(),
          email: form.email.trim(),
          contact: form.phone.trim(),
        },
        theme: { color: '#1F6F8B' },
        handler: async () => {
          for (let attempt = 0; attempt < 8; attempt++) {
            try {
              const st = await fetchPublicBookingStatus(checkout.booking.id);
              if (st.status === 'CONFIRMED' || attempt === 7) {
                setConfirmedBooking(st);
                window.scrollTo({ top: 0, behavior: 'smooth' });
                return;
              }
            } catch { /* retry */ }
            await new Promise((r) => setTimeout(r, 1500));
          }
        },
      });
      rzp.on('payment.failed', (resp) => {
        setSubmitError(resp?.error?.description || 'Payment failed. Your beds are released cleanly; please retry.');
      });
      rzp.open();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to start checkout.');
    } finally {
      setSubmitting(false);
    }
  }

  const next = () => {
    if (step < 3) {
      setStep(step + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      void handleCheckoutSubmit();
    }
  };
  const toggle = (k) => setExtras((e) => ({ ...e, [k]: !e[k] }));
  const setF = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const summaryText = [
    'Hi Mulki Surf Brothers! Booking request:',
    type === 'stay' ? `${ROOMS[room].short} · ${days}D/${days - 1}N` : surfMode === 'group' ? `Group lessons · ${surfDays} days` : `Private lessons · ${sessions} sessions`,
    start ? `From ${fmt(start)} · ${guests} guest${guests > 1 ? 's' : ''}` : '',
    ...lines.slice(1).map(([k]) => k),
    `Total ${inr(total)} · paying ${pay === 'advance' && canAdvance ? 'advance ' + inr(advance) : 'in full'}`,
    `${form.name} · ${form.phone} · ${form.email}`,
  ].filter(Boolean).join('\n');

  if ((confirmedBooking || done) && start) {
    const activeBooking = confirmedBooking;
    const isPaidTicket = activeBooking ? activeBooking.status === 'CONFIRMED' : status === 'paid';
    const ticketRef = activeBooking?.bookingReference || bookingRef;
    const last = addDays(start, span - 1);
    const ex = [extras.night && 'Night kayak', extras.moon && moonNight && 'Full-moon kayak', extras.day && 'Morning kayak', extras.skate && `Surfskate ${skateHours}h`, meals !== 'none' && (meals === 'veg' ? 'Veg meals' : 'Non-veg meals')].filter(Boolean).join(' · ');
    const lv = [...new Set(form.levels.slice(0, guests))].join(' · ');
    const ticketTotalRupees = activeBooking?.totalPaise != null ? Math.round(activeBooking.totalPaise / 100) : total;
    const ticketPaidNowRupees = activeBooking
      ? activeBooking.status === 'CONFIRMED'
        ? Math.round((activeBooking.advancePaidPaise || 0) / 100)
        : Math.round((activeBooking.amountDuePaise ?? dueNow * 100) / 100)
      : dueNow;
    const ticketDueLaterRupees = activeBooking
      ? activeBooking.status === 'CONFIRMED'
        ? Math.round((activeBooking.balancePaise || 0) / 100)
        : Math.max(0, ticketTotalRupees - ticketPaidNowRupees)
      : Math.max(0, total - dueNow);

    return (
      <SurfTicket status={isPaidTicket ? 'paid' : 'pending'} bookingRef={ticketRef} fmt={fmt}
        title={type === 'stay' ? `Stay & Surf · ${days}D/${days - 1}N` : surfMode === 'group' ? `Group lessons · ${surfDays} days` : `Private lessons · ${sessions} session${sessions > 1 ? 's' : ''}`}
        who={[form.name, ...form.others.slice(0, guests - 1)].filter(Boolean).join(', ')}
        guests={guests} checkIn={start} checkOut={last} nights={type === 'stay' ? days - 1 : 0}
        room={type === 'stay' ? ROOMS[room].short : ''} extras={ex} levels={lv}
        paidNow={inr(ticketPaidNowRupees)} dueLater={ticketDueLaterRupees > 0 ? inr(ticketDueLaterRupees) : ''} total={inr(ticketTotalRupees)} summaryText={summaryText} />
    );
  }

  return (
    <div className="bk">
      <ol className="bk-steps" aria-label="Booking steps">
        {STEPS.map((s, i) => (
          <li key={s} className={i === step ? 'now' : i < step ? 'done' : ''}>
            <button type="button" disabled={i > step} onClick={() => setStep(i)} aria-current={i === step ? 'step' : undefined}>
              <span className="n">{i < step ? '✓' : i + 1}</span><span className="t">{s}</span>
            </button>
          </li>
        ))}
      </ol>

      <div className="bk-body">
        <div className="bk-main">
          {step === 0 && (
            <section aria-labelledby="bk-h0">
              <h2 id="bk-h0">What are you booking?</h2>
              <div className="bk-tabs" role="tablist">
                <button type="button" role="tab" aria-selected={type === 'stay'} onClick={() => setType('stay')}>Stay &amp; Surf</button>
                <button type="button" role="tab" aria-selected={type === 'surf'} onClick={() => setType('surf')}>Surf only</button>
              </div>
              {type === 'stay' ? (
                <>
                  <p className="bk-hint">Stay, daily surf lessons, ice baths and bonfire nights, in one price.</p>
                  <div className="bk-cards four">
                    {PACKAGE_DAYS.map((d) => (
                      <button type="button" key={d} className={`bk-card${days === d ? ' on' : ''}`} aria-pressed={days === d} onClick={() => setDays(d)}>
                        {d === 5 && <span className="bk-pick"><span>best for first-timers</span></span>}
                        <b>{d}D / {d - 1}N</b>
                        <span className="bk-sub">{PKG_NOTE[d]}</span>
                        <span className="bk-price">from {inr(livePrices.pkgPrice.camp[d])}<small>/person</small></span>
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <p className="bk-hint">Staying elsewhere? Two-hour lessons with board and instructor.</p>
                  <div className="bk-seg" role="radiogroup" aria-label="Lesson type">
                    <button type="button" role="radio" aria-checked={surfMode === 'group'} onClick={() => setSurfMode('group')}>Group lessons</button>
                    <button type="button" role="radio" aria-checked={surfMode === 'private'} onClick={() => setSurfMode('private')}>Private 1:1</button>
                  </div>
                  {surfMode === 'group' ? (
                    <div className="bk-cards five">
                      {Object.keys(SURF_BUNDLES).map(Number).map((d) => (
                        <button type="button" key={d} className={`bk-card${surfDays === d ? ' on' : ''}`} aria-pressed={surfDays === d} onClick={() => setSurfDays(d)}>
                          {d === 3 && <span className="bk-pick"><span>most picked</span></span>}
                          <b>{d} day{d > 1 ? 's' : ''}</b>
                          <span className="bk-price">{inr(livePrices.surfBundles[d])}<small>/person</small></span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="bk-row">
                      <div><b>How many sessions?</b><p className="muted small">{inr(livePrices.privateSession)} per person per session</p></div>
                      <Stepper value={sessions} set={setSessions} max={10} label="sessions" />
                    </div>
                  )}
                </>
              )}
            </section>
          )}

          {step === 1 && (
            <section aria-labelledby="bk-h1">
              <h2 id="bk-h1">When are you coming?</h2>
              <p className="bk-hint">Tap your first day. {type === 'stay' ? `We fill in the ${days - 1} nights for you.` : 'Lessons run on consecutive mornings.'}</p>
              <Calendar value={start} onPick={setStart} span={span} offerTags={type === 'stay'} month={calMonth} setMonth={setCalMonth} availMap={availMap} guests={guests} />
              <div className="bk-when" aria-live="polite">
                {start ? (
                  <p><b>{fmt(start)}</b> → <b>{fmt(type === 'stay' ? addDays(start, days - 1) : end)}</b> <span className="muted">· {type === 'stay' ? `${days - 1} nights` : `${span} morning${span > 1 ? 's' : ''}`}</span>
                    {type === 'stay' && livePrices.weekdayDays.includes(getIsoDow(start)) && <span className="bk-badge">Weekday offer applied</span>}</p>
                ) : <p className="muted">No date picked yet.</p>}
                {stayInsufficient ? (
                  <p className="small" style={{ color: '#B91C1C', marginTop: '.4rem' }}>
                    Only {stayMinAvailable} bed(s) left in {ROOMS[room].short} for these nights — reduce guests or pick other dates.
                  </p>
                ) : null}
              </div>
              <div className="bk-row">
                <div><b>Guests</b><p className="muted small">Everyone in one booking</p></div>
                <Stepper value={guests} set={setGuests} label="guests" />
              </div>
            </section>
          )}

          {step === 2 && (
            <section aria-labelledby="bk-h2">
              <h2 id="bk-h2">{type === 'stay' ? 'Make it yours' : 'Add something extra?'}</h2>
              {type === 'stay' && (
                <>
                  <h3 className="bk-h3">Where you&apos;ll sleep</h3>
                  <div className="bk-cards two">
                    {['camp', 'ac'].map((r) => (
                      <button type="button" key={r} className={`bk-card bk-room${room === r ? ' on' : ''}`} aria-pressed={room === r} onClick={() => setRoom(r)}>
                        <img src={ROOMS[r].img} alt="" />
                        <b>{ROOMS[r].short}</b>
                        <span className="bk-sub">{r === 'camp' ? 'Tents under the palms' : 'Air-conditioned rooms'}</span>
                        <span className="bk-price">{r === 'camp' ? 'In the price' : <>+{inr(livePrices.pkgPrice.ac[days] - livePrices.pkgPrice.camp[days])}<small>/person</small></>}</span>
                      </button>
                    ))}
                  </div>
                  <h3 className="bk-h3">Meals</h3>
                  <div className="bk-seg" role="radiogroup" aria-label="Meals">
                    {Object.entries(MEALS).map(([k]) => {
                      const rate = k === 'veg' ? livePrices.vegMeal : k === 'nonveg' ? livePrices.nonVegMeal : 0;
                      return (
                        <button type="button" role="radio" key={k} aria-checked={meals === k} onClick={() => setMeals(k)}>
                          {k === 'none' ? 'No meals' : `${k === 'veg' ? 'Veg' : 'Non-veg'} · ${inr(rate)}/day`}
                        </button>
                      );
                    })}
                  </div>
                  {stayInsufficient ? (
                    <p className="small" style={{ color: '#B91C1C', marginTop: '.5rem' }}>
                      Only {stayMinAvailable} bed(s) left in {ROOMS[room].short} for these dates — switch stay option or adjust dates.
                    </p>
                  ) : null}
                </>
              )}
              <h3 className="bk-h3">Extras <span className="muted small">optional</span></h3>
              <ul className="bk-extras">
                <li className={`featured${extras.night ? ' on' : ''}`}>
                  <span className="bk-x-icon"><Illo name={glow ? 'bio' : 'kayak'} /></span>
                  <div><b>Night kayak <span className="bk-only">only with Surf Brothers</span></b>{glow && <span className="bk-glow">✦ glow season now</span>}<p>Paddle the Shambhavi after dark. {glow ? 'On dark nights every stroke lights the water blue.' : moonNight ? 'Your dates fall near the full moon, so the river is bright rather than glowing.' : 'Glow season is usually October to March.'} Timing follows the tide.</p></div>
                  <span className="bk-x-price">{inr(livePrices.nightKayak)}<small>/person</small></span>
                  <button type="button" className="bk-toggle" aria-pressed={extras.night} onClick={() => toggle('night')}><span className="sr-only">Add night kayak</span></button>
                </li>
                {moonNight && (
                  <li className={extras.moon ? 'on' : ''}>
                    <span className="bk-x-icon"><Illo name="kayak" /></span>
                    <div><b>Full-moon kayak</b><p>Full moon on {fmt(moonNight)}. We go out that night or the nights either side, depending on cloud. Same price as a night trip.</p></div>
                    <span className="bk-x-price">{inr(livePrices.moonKayak)}<small>/person</small></span>
                    <button type="button" className="bk-toggle" aria-pressed={extras.moon} onClick={() => toggle('moon')}><span className="sr-only">Add full-moon kayak</span></button>
                  </li>
                )}
                <li className={extras.skate ? 'on' : ''}>
                  <span className="bk-x-icon"><Illo name="skate" /></span>
                  <div><b>Surfskate session</b><p>A skateboard that turns like a surfboard. Repeat your turns and pumping on land, so they come easier in the water.{extras.skate && <span className="bk-inline"> Hours: <Stepper value={skateHours} set={setSkateHours} max={5} label="hours" /></span>}</p></div>
                  <span className="bk-x-price">{inr(livePrices.skateHour)}<small>/hr</small></span>
                  <button type="button" className="bk-toggle" aria-pressed={extras.skate} onClick={() => toggle('skate')}><span className="sr-only">Add surfskate session</span></button>
                </li>
                <li className={extras.day ? 'on' : ''}>
                  <span className="bk-x-icon"><Illo name="kayak" /></span>
                  <div><b>Morning kayak</b><p>Through the mangroves on the river. Timing follows the tide.</p></div>
                  <span className="bk-x-price">{inr(livePrices.dayKayak)}<small>/person</small></span>
                  <button type="button" className="bk-toggle" aria-pressed={extras.day} onClick={() => toggle('day')}><span className="sr-only">Add morning kayak</span></button>
                </li>
              </ul>
            </section>
          )}

          {step === 3 && (
            <section aria-labelledby="bk-h3">
              <h2 id="bk-h3">Your details</h2>
              <div className="bk-form">
                <label>Full name<input value={form.name} onChange={(e) => setF('name', e.target.value)} onBlur={blur('name')} aria-invalid={!!show('name')} autoComplete="name" />{show('name') && <em className="bk-err">{errs.name}</em>}</label>
                <label>Email<input type="email" value={form.email} onChange={(e) => setF('email', e.target.value)} onBlur={blur('email')} aria-invalid={!!show('email')} autoComplete="email" />{show('email') && <em className="bk-err">{errs.email}</em>}</label>
                <label>Mobile<input type="tel" value={form.phone} onChange={(e) => setF('phone', e.target.value)} onBlur={blur('phone')} aria-invalid={!!show('phone')} autoComplete="tel" placeholder="+91" />{show('phone') && <em className="bk-err">{errs.phone}</em>}</label>
                <label>Your surf level<select value={form.levels[0]} onChange={(e) => setF('levels', [e.target.value, ...form.levels.slice(1)])}><option>Beginner</option><option>Been a few times</option><option>Confident</option></select></label>
                {Array.from({ length: guests - 1 }, (_, i) => (
                  <div className="bk-guest" key={i}>
                    <label>Guest {i + 2} name<input value={form.others[i] || ''} onChange={(e) => { const o = [...form.others]; o[i] = e.target.value; setF('others', o); }} onBlur={blur('g' + i)} aria-invalid={!!show('g' + i)} />{show('g' + i) && <em className="bk-err">{errs['g' + i]}</em>}</label>
                    <label>Surf level<select value={form.levels[i + 1] || 'Beginner'} onChange={(e) => { const l = [...form.levels]; l[i + 1] = e.target.value; setF('levels', l); }}><option>Beginner</option><option>Been a few times</option><option>Confident</option></select></label>
                  </div>
                ))}
                <label>Emergency contact<input value={form.ecName} onChange={(e) => setF('ecName', e.target.value)} onBlur={blur('ecName')} aria-invalid={!!show('ecName')} placeholder="Name" />{show('ecName') && <em className="bk-err">{errs.ecName}</em>}</label>
                <label>Their phone<input type="tel" value={form.ecPhone} onChange={(e) => setF('ecPhone', e.target.value)} onBlur={blur('ecPhone')} aria-invalid={!!show('ecPhone')} placeholder="+91" />{show('ecPhone') && <em className="bk-err">{errs.ecPhone}</em>}</label>
                <label>Promo / coupon code (optional)<input value={form.coupon} onChange={(e) => setF('coupon', e.target.value.toUpperCase())} placeholder="SURFBROS10" /></label>
              </div>
              {canAdvance && (
                <div className="bk-pay" role="radiogroup" aria-label="Payment">
                  <button type="button" role="radio" aria-checked={pay === 'advance'} onClick={() => setPay('advance')}><b>Pay {inr(advance)} now</b><span>{inr(livePrices.advPerPerson)} per person, rest ({inr(total - advance)}) at check-in</span></button>
                  <button type="button" role="radio" aria-checked={pay === 'full'} onClick={() => setPay('full')}><b>Pay {inr(total)} now</b><span>Nothing due at the hostel</span></button>
                </div>
              )}
              {!canAdvance && <p className="bk-hint">Lessons are paid in full to confirm.</p>}
              <label className={`bk-check${show('waiver') ? ' bad' : ''}`}><input type="checkbox" checked={form.waiver} onChange={(e) => setF('waiver', e.target.checked)} aria-invalid={!!show('waiver')} /> {canAdvance ? 'I accept the liability waiver for everyone in this booking, and that the advance is non-refundable.' : 'I accept the liability waiver for everyone in this booking.'}</label>
              {show('waiver') && <em className="bk-err">{errs.waiver}</em>}
              {submitError ? (
                <p role="alert" className="small" style={{ color: '#B91C1C', marginTop: '0.9rem' }}>
                  {submitError} — <a href={wa(summaryText)} style={{ textDecoration: 'underline' }}>Send via WhatsApp instead</a>
                </p>
              ) : null}
            </section>
          )}

          <div className="bk-nav">
            {step > 0 && <button type="button" className="btn btn-secondary" onClick={() => setStep(step - 1)}>Back</button>}
            <button type="button" className={`btn btn-primary${step === 3 && !valid[3] ? ' is-blocked' : ''}`} disabled={step < 3 ? !valid[step] : submitting} aria-disabled={step === 3 && !valid[3]} onClick={next}>
              {step < 3 ? 'Continue' : submitting ? 'Opening payment…' : `Pay ${inr(dueNow)}`}
            </button>
          </div>
          {step === 3 && !valid[3] && (tried || Object.keys(touched).length > 0) && <p className="bk-missing" role="status">Still needed: {missing.join(', ')}</p>}
        </div>

        <aside className="bk-summary" aria-label="Your booking">
          <Wavy as="p" className="label eyebrow">your trip</Wavy>
          <p className="bk-s-when">{start ? <>{fmt(start)} → {fmt(type === 'stay' ? addDays(start, days - 1) : end)}</> : 'Pick your dates'} · {guests} {guests > 1 ? 'guests' : 'guest'}</p>
          <ul>{lines.map(([k, v]) => <li key={k}><span>{k}</span><span className={v < 0 ? 'neg' : ''}>{v < 0 ? '−' + inr(-v) : inr(v)}</span></li>)}</ul>
          {form.coupon.trim() ? <p className="muted small" style={{ color: '#CFDE58', margin: '0 0 .5rem' }}>Coupon {form.coupon.trim()} verified at checkout</p> : null}
          <p className="bk-total"><span>Total</span><b>{inr(total)}</b></p>
          {canAdvance && <p className="bk-due muted small">{inr(advance)} advance to book · rest at check-in</p>}
        </aside>
      </div>

      <div className="bk-bar">
        <div><b>{inr(total)}</b><span>{start ? fmt(start) : 'Pick dates'} · {guests} {guests > 1 ? 'guests' : 'guest'}</span></div>
        <button type="button" className={`btn btn-primary${step === 3 && !valid[3] ? ' is-blocked' : ''}`} disabled={step < 3 ? !valid[step] : submitting} aria-disabled={step === 3 && !valid[3]} onClick={next}>{step < 3 ? 'Continue' : submitting ? 'Saving…' : `Pay ${inr(dueNow)}`}</button>
      </div>
    </div>
  );
}
