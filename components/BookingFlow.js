'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Wavy from './Wavy';
import Illo from './Illo';
import SurfTicket from './SurfTicket';
import { makeRef, startPayment } from '@/lib/payment';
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
  calculateCatalogAdvance,
  calculateCatalogGstRupees,
  createBookingQuote,
  fetchBookingAvailability,
  fetchBookingCatalog,
  fetchPendingBookingPayment,
  fetchPublicBookingStatus,
  resolveSeasonForDay,
  submitBookingCheckout,
} from '@/lib/bookingApi';

// Four short steps: what & how long → when & who → make it yours → details & pay.
// Seasonal rules, prices, GST, and advance policies hydrate from GET /api/booking/catalog;
// room availability checks per visible calendar window; quotes & Razorpay orders run server-side.

const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
const DAY = 86400000;
const toKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const fromKey = (k) => { const [y, m, d] = String(k).slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const fmt = (d, o = { weekday: 'short', day: 'numeric', month: 'short' }) => d.toLocaleDateString('en-IN', o);
const getIsoDow = (d) => { const day = d.getDay(); return day === 0 ? 7 : day; };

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
// Defer Stay-only booking tab in Step 0 until UX alignment with the designer
const ENABLE_STAY_ONLY = false;

function fmtShortDay(d) {
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

function fmtRunSpan(start, end) {
  if (+start === +end) return fmtShortDay(start);
  if (start.getFullYear() === end.getFullYear() && start.getMonth() === end.getMonth()) {
    return `${start.getDate()}–${end.getDate()} ${start.toLocaleDateString('en-IN', { month: 'short' })}`;
  }
  return `${fmtShortDay(start)} – ${fmtShortDay(end)}`;
}

function isPriorityOverrideSeason(season, seasonWindows) {
  if (!season) return false;
  const norm = String(season.name || '').trim().toLowerCase().replace(/[\s_-]+/g, '_');
  const isBaseName = norm === 'surf_season' || norm === 'off_season' || norm === 'monsoon';
  if (!isBaseName) return true;
  const windows = Array.isArray(seasonWindows) ? seasonWindows : [];
  const basePriorities = windows
    .filter((w) => {
      const n = String(w.name || '').trim().toLowerCase().replace(/[\s_-]+/g, '_');
      return n === 'surf_season' || n === 'off_season' || n === 'monsoon';
    })
    .map((w) => w.priority || 0);
  const maxBaseP = basePriorities.length ? Math.max(...basePriorities) : 1;
  return (season.priority || 0) > maxBaseP;
}

function analyzeVisibleCalendar({ months, today, catalog, guests, isDayAllowed, isStaySoldOut }) {
  const runs = [];
  const closedNames = new Set();
  const specialLabels = new Set();
  let anySoldOut = false;

  for (const m of months) {
    const n = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
    for (let i = 1; i <= n; i++) {
      const d = new Date(m.getFullYear(), m.getMonth(), i);
      if (d <= today) continue;
      const season = resolveSeasonForDay(d, catalog);
      const allowed = isDayAllowed(d);
      const soldOut = allowed && isStaySoldOut(d);
      if (soldOut) anySoldOut = true;

      const label = season?.displayName || 'Season rules';
      const isSpecial = isPriorityOverrideSeason(season, catalog?.seasonWindows);
      if (!allowed) closedNames.add(label);
      if (isSpecial) specialLabels.add(label);

      const key = `${season?.id || label}:${allowed ? 'open' : 'closed'}:${isSpecial ? '1' : '0'}`;
      const prev = runs[runs.length - 1];
      if (prev && prev.key === key) {
        prev.end = d;
        prev.count += 1;
      } else {
        runs.push({ key, label, allowed, isSpecial, start: d, end: d, count: 1 });
      }
    }
  }

  let summaryText = '';
  if (runs.length === 0) {
    summaryText = 'Live season rules';
  } else if (runs.length === 1) {
    summaryText = runs[0].allowed
      ? `${runs[0].label} · All dates open`
      : `${runs[0].label} · Closed for this trip type`;
  } else if (runs.length === 2 && !runs[0].isSpecial && !runs[1].isSpecial) {
    const [a, b] = runs;
    if (a.allowed && !b.allowed) {
      summaryText = `Open till ${fmtShortDay(a.end)} (${a.label}) · Closed from ${fmtShortDay(b.start)} (${b.label})`;
    } else if (!a.allowed && b.allowed) {
      summaryText = `Closed till ${fmtShortDay(a.end)} (${a.label}) · Open from ${fmtShortDay(b.start)} (${b.label})`;
    } else {
      summaryText = runs.map((r) => `${r.label} (${fmtRunSpan(r.start, r.end)})`).join(' · ');
    }
  } else {
    const specials = runs.filter((r) => r.isSpecial);
    const closedExtras = runs.filter((r) => !r.allowed && !r.isSpecial);
    const highlights = [...specials, ...closedExtras];
    const baseOpen = runs.find((r) => r.allowed && !r.isSpecial);
    if (highlights.length > 0 && baseOpen) {
      const parts = highlights.map((r) => `${fmtRunSpan(r.start, r.end)}: ${r.label} (${r.allowed ? 'open' : 'closed'})`);
      parts.push(`Other dates open (${baseOpen.label})`);
      summaryText = parts.join(' · ');
    } else {
      summaryText = runs
        .map((r) => `${fmtRunSpan(r.start, r.end)}: ${r.label} (${r.allowed ? 'open' : 'closed'})`)
        .join(' · ');
    }
  }

  return {
    anySoldOut,
    noDatesOpen: runs.every((r) => !r.allowed),
    closedNames: [...closedNames],
    specialLabels: [...specialLabels],
    summaryText,
    guests,
  };
}

function Calendar({
  value,
  onPick,
  span,
  offerTags,
  weekdayDays,
  weekdayLabel,
  month,
  setMonth,
  availByRoom,
  guests,
  catalog,
  isDayAllowed,
}) {
  const today = useMemo(() => { const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); }, []);
  const [hover, setHover] = useState(null);
  const start = hover || value;
  const end = start ? addDays(start, span - 1) : null;
  const months = useMemo(() => [month, new Date(month.getFullYear(), month.getMonth() + 1, 1)], [month]);

  const isStaySoldOut = useCallback((day) => {
    if (!availByRoom || span < 2) return false;
    const loadedRooms = ['camp', 'ac'].filter(
      (r) => availByRoom[r] && Object.keys(availByRoom[r]).length > 0
    );
    if (loadedRooms.length === 0) return false;
    // Stay check-in date is only sold out when EVERY loaded room pool is below guest count on some night
    return loadedRooms.every((r) => {
      const map = availByRoom[r];
      for (let i = 0; i < span - 1; i++) {
        const k = toKey(addDays(day, i));
        if (k in map && map[k] < guests) return true;
      }
      return false;
    });
  }, [availByRoom, span, guests]);

  const calScan = useMemo(
    () => analyzeVisibleCalendar({ months, today, catalog, guests, isDayAllowed, isStaySoldOut }),
    [months, today, catalog, guests, isDayAllowed, isStaySoldOut]
  );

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
                  const isPast = d <= today;
                  const season = resolveSeasonForDay(d, catalog);
                  const isSpecial = !isPast && isPriorityOverrideSeason(season, catalog?.seasonWindows);
                  const allowed = isDayAllowed(d);
                  const soldOut = !isPast && allowed && isStaySoldOut(d);
                  const off = isPast || !allowed || soldOut;
                  const inRange = start && d >= start && d <= end;
                  const isPromoDay = offerTags && weekdayDays.includes(getIsoDow(d));
                  const cls = [
                    'bk-day',
                    inRange && 'in',
                    start && +d === +start && 'first',
                    end && +d === +end && 'last',
                    off && 'off',
                    soldOut && 'sold',
                    isSpecial && 'special',
                  ].filter(Boolean).join(' ');
                  const tooltip = isPast
                    ? 'Past date'
                    : !allowed
                      ? `Closed · ${season?.displayName || 'Seasonal closure'}`
                      : soldOut
                        ? `Sold out for ${guests} guest${guests > 1 ? 's' : ''}`
                        : [
                            isSpecial ? season?.displayName : null,
                            isPromoDay ? weekdayLabel : null,
                            isFullMoon(d) ? 'Full moon' : null,
                          ]
                            .filter(Boolean)
                            .join(' · ') || season?.displayName || undefined;
                  return (
                    <button type="button" key={i} className={cls} disabled={off} title={tooltip} aria-pressed={!!(value && +d === +value)}
                      aria-label={`${fmt(d, { weekday: 'long', day: 'numeric', month: 'long' })}${soldOut ? ', sold out' : !allowed ? `, closed (${season?.displayName || 'seasonal rule'})` : isSpecial ? `, ${season?.displayName}` : ''}${!off && isPromoDay ? `, ${weekdayLabel}` : ''}${isFullMoon(d) ? ', full moon' : ''}`}
                      onMouseEnter={() => !off && setHover(d)} onClick={() => onPick(d)}>
                      <span>{i + 1}</span>
                      {!off && isPromoDay && <i className="bk-tag" aria-hidden="true" />}
                      {isFullMoon(d) && <i className="bk-moon" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <p className="bk-legend">
        {offerTags && weekdayDays.length > 0 && <span><i className="bk-tag" /> {weekdayLabel}</span>}
        <span><i className="bk-moon" /> full moon</span>
        {calScan.anySoldOut && <span><i className="bk-sold-key" aria-hidden="true">12</i> sold out</span>}
        {calScan.specialLabels.length > 0 && <span><i className="bk-special-dot" aria-hidden="true" /> {calScan.specialLabels.join(', ')}</span>}
        <span className="muted">{calScan.summaryText}</span>
      </p>
    </div>
  );
}

function Stepper({ value, set, min = 1, max = 12, label }) {
  return (
    <span className="bk-stepper" role="group" aria-label={label}>
      <button type="button" onClick={() => set(Math.max(min, value - 1))} disabled={value <= min} aria-label={`Fewer ${label}`}>−</button>
      <output aria-live="polite">{value}</output>
      <button type="button" onClick={() => set(Math.min(max, value + 1))} disabled={value >= max} aria-label={`More ${label}`}>+</button>
    </span>
  );
}

export default function BookingFlow() {
  const [step, setStep] = useState(0);
  const [type, setType] = useState('stay'); // stay | stayonly | surf
  const [days, setDays] = useState(5);
  const [stayOnlyNights, setStayOnlyNights] = useState(3);
  const [surfMode, setSurfMode] = useState('group'); // group | private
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
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [couponFeedback, setCouponFeedback] = useState(null);
  const [couponChecking, setCouponChecking] = useState(false);
  const [touched, setTouched] = useState({});
  const [tried, setTried] = useState(false);

  // Server sync states
  const [catalog, setCatalog] = useState(null);
  const [availByRoom, setAvailByRoom] = useState({ camp: {}, ac: {} });
  const [serverQuoteState, setServerQuoteState] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [paymentPhase, setPaymentPhase] = useState(''); // '' | 'locking' | 'gateway' | 'confirming'
  const [submitError, setSubmitError] = useState(null);
  const [submitNotice, setSubmitNotice] = useState(null);
  const [pendingCheckout, setPendingCheckout] = useState(null);
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [done, setDone] = useState(false);
  const [status, setStatus] = useState('pending');
  const [bookingRef, setBookingRef] = useState('');
  const [loadingLookup, setLoadingLookup] = useState(false);

  const explicitTypeRef = useRef(false);

  // Pre-fill from URL params or restore persisted ticket via ?bookingId=...
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const bid = q.get('bookingId');
    if (bid) {
      setLoadingLookup(true);
      fetchPublicBookingStatus(bid)
        .then((st) => {
          setConfirmedBooking({
            ...st,
            restoredTitle: st.lines?.[0]?.description || 'Surf Brothers Booking',
          });
        })
        .catch((err) => {
          setSubmitError(err instanceof Error ? err.message : 'Booking not found.');
        })
        .finally(() => setLoadingLookup(false));
      return;
    }

    const t = q.get('type'); const d = Number(q.get('days')); const n = Number(q.get('nights')); const r = q.get('room'); const dt = q.get('date'); const g = Number(q.get('guests'));
    if (t === 'surf' || t === 'stay' || t === 'package' || (ENABLE_STAY_ONLY && t === 'stayonly')) {
      explicitTypeRef.current = true;
      setType(t === 'surf' ? 'surf' : t === 'stayonly' ? 'stayonly' : 'stay');
    }
    if (t === 'surf' && SURF_BUNDLES[d]) setSurfDays(d);
    if (t !== 'surf' && PACKAGE_DAYS.includes(d)) setDays(d);
    if (n >= 1 && n <= 30) setStayOnlyNights(n);
    if (r === 'ac' || r === 'camp') setRoom(r);
    if (g > 0 && g <= 12) setGuests(g);
    const pr = q.get('program'); if (t === 'surf' && (pr === 'private' || pr === 'group')) setSurfMode(pr);
    const ad = q.get('addon'); if (ad === 'kayak-night') setExtras((x) => ({ ...x, night: true }));
    if (q.get('preview') === 'ticket' || q.get('preview') === 'held') {
      const d0 = addDays(new Date(), 21); setStart(d0); setGuests(2); setExtras((x) => ({ ...x, night: true }));
      setForm((f) => ({ ...f, name: 'Asha Rao', others: ['Kiran Rao'], levels: ['Beginner', 'Been a few times'] }));
      setBookingRef(makeRef(d0)); setStatus(q.get('preview') === 'ticket' ? 'paid' : 'pending'); setDone(true);
    }
    const now = new Date(); now.setHours(0, 0, 0, 0);
    const okDate = dt && /^\d{4}-\d{2}-\d{2}$/.test(dt) && fromKey(dt) > now;
    if (okDate) {
      const picked = fromKey(dt);
      setStart(picked);
      setCalMonth(new Date(picked.getFullYear(), picked.getMonth(), 1));
    }
    if (t || ad) setStep(okDate ? 2 : 1);
  }, []);

  // Hydrate catalog (and re-fetch when start date shifts season window / price effective date)
  const catalogDateKey = useMemo(() => toKey(start || addDays(new Date(), 1)), [start]);
  useEffect(() => {
    let active = true;
    fetchBookingCatalog(catalogDateKey)
      .then((res) => {
        if (!active) return;
        setCatalog(res);
        // If landing fresh during a Stay-Only season (e.g., Monsoon) without URL override, default to Stay only
        if (
          ENABLE_STAY_ONLY &&
          !explicitTypeRef.current &&
          res?.season?.policy &&
          !res.season.policy.allowStaySurfPackages &&
          res.season.policy.allowStayOnly
        ) {
          setType('stayonly');
        }
      })
      .catch(() => {});
    return () => { active = false; };
  }, [catalogDateKey]);

  const productsByCode = useMemo(() => {
    const map = {};
    const list = catalog?.allProducts?.length ? catalog.allProducts : (catalog?.products || []);
    for (const p of list) map[p.code] = p;
    return map;
  }, [catalog]);

  const hasStayOnlyOption = useMemo(() => {
    if (!ENABLE_STAY_ONLY) return false;
    if (catalog?.seasonWindows?.length) {
      return catalog.seasonWindows.some((w) => w.policy?.allowStayOnly);
    }
    return true;
  }, [catalog]);

  const isDayAllowed = useCallback((d) => {
    const season = resolveSeasonForDay(d, catalog);
    if (!season?.policy) return false;
    const p = season.policy;
    if (type === 'stay') return Boolean(p.allowStaySurfPackages);
    if (type === 'stayonly') return Boolean(p.allowStayOnly);
    return surfMode === 'group' ? Boolean(p.allowSurfSessions) : Boolean(p.allowSurfSessions || p.allowSurfPrograms);
  }, [catalog, type, surfMode]);

  // Ensure invalid start date clears cleanly if user switches booking type or catalog loads stricter season
  useEffect(() => {
    if (start && !isDayAllowed(start)) {
      setStart(null);
    }
  }, [start, isDayAllowed]);

  const hasStay = type === 'stay' || type === 'stayonly';
  const stayNights = type === 'stay' ? days - 1 : stayOnlyNights;
  const span = hasStay ? stayNights + 1 : surfMode === 'group' ? surfDays : sessions;
  const end = start ? addDays(start, span - 1) : null;

  const activeSeason = useMemo(
    () => resolveSeasonForDay(start || addDays(new Date(), 1), catalog),
    [start, catalog]
  );
  const activePolicy = activeSeason?.policy || catalog?.season?.policy || {
    allowStayOnly: false,
    allowSurfSessions: true,
    allowSurfPrograms: true,
    allowStaySurfPackages: true,
    allowFood: true,
    allowDayKayaking: true,
    allowNightKayaking: true,
  };

  // Clear seasonal disallowed extras / meals automatically when switching into a season like Off Season
  useEffect(() => {
    if (!start) return;
    if (!activePolicy.allowFood && meals !== 'none') setMeals('none');
    if (!activePolicy.allowDayKayaking && extras.day) setExtras((e) => ({ ...e, day: false }));
    if (!activePolicy.allowNightKayaking && extras.night) setExtras((e) => ({ ...e, night: false }));
  }, [start, activePolicy, meals, extras.day, extras.night]);

  // Fetch bed availability for BOTH Camping and AC hostel across visible calendar months
  const selectedRoomCode = room === 'ac' ? 'ac_hostel' : 'camping';
  const campProductId = productsByCode.camping?.id || null;
  const acProductId = productsByCode.ac_hostel?.id || null;
  useEffect(() => {
    if (!hasStay || (!campProductId && !acProductId)) {
      setAvailByRoom({ camp: {}, ac: {} });
      return;
    }
    let active = true;
    const wStart = toKey(calMonth);
    const wEndDate = new Date(calMonth.getFullYear(), calMonth.getMonth() + 2, 0);
    const wEnd = toKey(wEndDate);
    const loadMap = (pid) =>
      pid
        ? fetchBookingAvailability(pid, wStart, wEnd)
            .then((res) => {
              const map = {};
              for (const day of res.days || []) map[day.date] = day.availableQuantity;
              return map;
            })
            .catch(() => ({}))
        : Promise.resolve({});

    const timer = setTimeout(() => {
      Promise.all([loadMap(campProductId), loadMap(acProductId)]).then(([camp, ac]) => {
        if (!active) return;
        setAvailByRoom({ camp, ac });
      });
    }, 120);
    return () => { active = false; clearTimeout(timer); };
  }, [hasStay, campProductId, acProductId, calMonth]);

  const moons = start ? fullMoonsBetween(addDays(start, -2), addDays(end, 2)) : [];
  const moonNight = moons[0];
  const glow = !moonNight && (start ? (isGlowSeason(start) || isGlowSeason(end)) : isGlowSeason());

  const closedViewInfo = useMemo(() => {
    const months = [calMonth, new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, 1)];
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const closedSeasons = new Set();
    let anyOpen = false;
    for (const m of months) {
      const n = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
      for (let i = 1; i <= n; i++) {
        const d = new Date(m.getFullYear(), m.getMonth(), i);
        if (d <= today) continue;
        if (isDayAllowed(d)) {
          anyOpen = true;
          break;
        }
        const s = resolveSeasonForDay(d, catalog);
        if (s?.displayName) closedSeasons.add(s.displayName);
      }
      if (anyOpen) break;
    }
    if (anyOpen) return null;

    // Look ahead from the month right after the visible 2-month view (up to 365 days) for the next open date
    const afterViewStart = new Date(calMonth.getFullYear(), calMonth.getMonth() + 2, 1);
    const minFuture = addDays(today, 1);
    const scanStart = afterViewStart > minFuture ? afterViewStart : minFuture;
    let nextOpen = null;
    for (let offset = 0; offset < 365; offset++) {
      const candidate = addDays(scanStart, offset);
      if (isDayAllowed(candidate)) {
        nextOpen = candidate;
        break;
      }
    }
    const monthNames = months.map((m) => fmt(m, { month: 'long' })).join('–');
    return {
      monthNames,
      closedLabels: [...closedSeasons],
      nextOpen,
    };
  }, [calMonth, isDayAllowed, catalog]);

  const seasonRestrictionNote = useMemo(() => {
    if (!start) return null;
    const blocked = [];
    if (hasStay && !activePolicy.allowFood) blocked.push('meal plans');
    if (!activePolicy.allowDayKayaking) blocked.push('morning kayak');
    if (!activePolicy.allowNightKayaking) blocked.push('night kayak');
    if (blocked.length === 0) return null;
    const prefix = activeSeason?.displayName ? `${activeSeason.displayName}: ` : '';
    return `${prefix}${blocked.join(', ')} unavailable on these dates.`;
  }, [start, hasStay, activePolicy, activeSeason]);

  // Merge catalog rates cleanly with fallback site.js rates for instant 0ms preview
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
    const stayNightly = {
      camp: rupee('camping', 800),
      ac: rupee('ac_hostel', 1200),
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
    const weekdayDays = autoOffer?.daysOfWeek || [1, 2, 3, 4];

    const pkgAdvancePaise = catalog?.payment?.packageAdvancePaise;
    const advPerPerson = pkgAdvancePaise != null ? Math.round(pkgAdvancePaise / 100) : ADVANCE_PER_PERSON;

    return {
      pkgPrice,
      stayNightly,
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
      weekdayDays,
      weekdayLabel: `${inr(weekdayOffRupees)} off Mon–Thu arrivals`,
      advPerPerson,
    };
  }, [productsByCode, catalog]);

  // Build exact quote payload & fingerprint matching src/lib/validators/booking.ts
  const buildQuoteRequest = useCallback((couponOverride) => {
    if (!start) return null;
    const activityIds = [];
    const activityQuantities = {};
    if (extras.night && activePolicy.allowNightKayaking && productsByCode.night_kayaking) {
      activityIds.push(productsByCode.night_kayaking.id);
    }
    if (extras.moon && moonNight && productsByCode.full_moon_kayaking) {
      activityIds.push(productsByCode.full_moon_kayaking.id);
    }
    if (extras.day && activePolicy.allowDayKayaking && productsByCode.day_kayaking) {
      activityIds.push(productsByCode.day_kayaking.id);
    }
    if (extras.skate && productsByCode.surfskate) {
      activityIds.push(productsByCode.surfskate.id);
      activityQuantities[productsByCode.surfskate.id] = skateHours;
    }

    const foodProductId =
      hasStay && activePolicy.allowFood && meals === 'veg'
        ? productsByCode.food_veg?.id || null
        : hasStay && activePolicy.allowFood && meals === 'nonveg'
          ? productsByCode.food_nonveg?.id || null
          : null;

    const effectiveCoupon = (couponOverride !== undefined ? couponOverride : appliedCoupon).trim().toUpperCase();

    if (type === 'stay') {
      const pkgCode = `pkg_${room}_${days}day`;
      const pkgProductId = productsByCode[pkgCode]?.id;
      if (!pkgProductId) return { missingProduct: 'package' };
      return {
        checkInDate: toKey(start),
        checkOutDate: toKey(addDays(start, days - 1)),
        guestCount: guests,
        packageProductId: pkgProductId,
        foodProductId,
        activityProductIds: activityIds,
        ...(Object.keys(activityQuantities).length ? { activityQuantities } : {}),
        ...(effectiveCoupon ? { couponCode: effectiveCoupon } : {}),
      };
    }

    if (type === 'stayonly') {
      const accProductId = productsByCode[selectedRoomCode]?.id;
      if (!accProductId) return { missingProduct: 'accommodation' };
      return {
        checkInDate: toKey(start),
        checkOutDate: toKey(addDays(start, stayOnlyNights)),
        guestCount: guests,
        accommodationProductId: accProductId,
        foodProductId,
        activityProductIds: activityIds,
        ...(Object.keys(activityQuantities).length ? { activityQuantities } : {}),
        ...(effectiveCoupon ? { couponCode: effectiveCoupon } : {}),
      };
    }

    const sessionCount = surfMode === 'group' ? surfDays : sessions;
    const surfCode = surfMode === 'group' ? 'group_session' : 'private_session';
    const surfProductId = productsByCode[surfCode]?.id;
    if (!surfProductId) return { missingProduct: 'surf lesson' };
    const sessionDates = Array.from({ length: sessionCount }, (_, idx) => toKey(addDays(start, idx)));
    return {
      checkInDate: toKey(start),
      checkOutDate: toKey(addDays(start, Math.max(1, sessionCount - 1))),
      sessionDates,
      guestCount: guests,
      surfProductId,
      surfQuantity: sessionCount,
      activityProductIds: activityIds,
      ...(Object.keys(activityQuantities).length ? { activityQuantities } : {}),
      ...(effectiveCoupon ? { couponCode: effectiveCoupon } : {}),
    };
  }, [
    start,
    extras,
    activePolicy,
    productsByCode,
    moonNight,
    skateHours,
    hasStay,
    meals,
    appliedCoupon,
    type,
    room,
    days,
    guests,
    selectedRoomCode,
    stayOnlyNights,
    surfMode,
    surfDays,
    sessions,
  ]);

  const quotePayload = useMemo(() => buildQuoteRequest(), [buildQuoteRequest]);
  const selectionFingerprint = useMemo(
    () => (quotePayload && !quotePayload.missingProduct ? JSON.stringify(quotePayload) : ''),
    [quotePayload]
  );

  // Drop stale pending hold if the user modifies dates/guests/rooms/extras/coupon
  useEffect(() => {
    if (pendingCheckout && pendingCheckout.fingerprint !== selectionFingerprint) {
      setPendingCheckout(null);
      setSubmitNotice(null);
    }
  }, [selectionFingerprint, pendingCheckout]);

  // Clear invalid/stale server quote if selection changes
  const matchedServerQuote =
    serverQuoteState && serverQuoteState.fingerprint === selectionFingerprint
      ? serverQuoteState
      : null;

  // Refresh server quote cleanly on Step 3 (and whenever selection changes while on Step 3)
  useEffect(() => {
    if (step !== 3 || !selectionFingerprint || !quotePayload || quotePayload.missingProduct) return;
    if (matchedServerQuote) return;
    let active = true;
    const t = setTimeout(() => {
      createBookingQuote(quotePayload)
        .then((res) => {
          if (!active) return;
          setServerQuoteState({
            fingerprint: selectionFingerprint,
            requiresEnquiry: Boolean(res.requiresEnquiry),
            enquiryReason: res.enquiryReason || null,
            quote: res.quote || null,
          });
        })
        .catch((err) => {
          if (!active) return;
          setServerQuoteState({
            fingerprint: selectionFingerprint,
            error: err instanceof Error ? err.message : 'Unable to quote selection',
            quote: null,
          });
        });
    }, 180);
    return () => { active = false; clearTimeout(t); };
  }, [step, selectionFingerprint, quotePayload, matchedServerQuote]);

  const localPricing = useMemo(() => {
    const L = [];
    let autoDisc = 0;
    let autoDiscLabel = null;
    const mealUnits = type === 'stay' ? days : stayOnlyNights;

    if (type === 'stay') {
      L.push([`${ROOMS[room].short} · ${days}D/${days - 1}N × ${guests}`, livePrices.pkgPrice[room][days] * guests]);
      if (meals !== 'none' && activePolicy.allowFood) {
        const mealRate = meals === 'veg' ? livePrices.vegMeal : livePrices.nonVegMeal;
        L.push([`${MEALS[meals].name} · ${mealUnits} days × ${guests}`, mealRate * mealUnits * guests]);
      }
      if (start && livePrices.weekdayDays.includes(getIsoDow(start))) {
        autoDisc = livePrices.weekdayPerGuest ? livePrices.weekdayOffRupees * guests : livePrices.weekdayOffRupees;
        autoDiscLabel = 'Mon–Thu arrival';
        L.push([autoDiscLabel, -autoDisc]);
      }
    } else if (type === 'stayonly') {
      L.push([`${ROOMS[room].short} · ${stayOnlyNights} night${stayOnlyNights > 1 ? 's' : ''} × ${guests}`, livePrices.stayNightly[room] * stayOnlyNights * guests]);
      if (meals !== 'none' && activePolicy.allowFood) {
        const mealRate = meals === 'veg' ? livePrices.vegMeal : livePrices.nonVegMeal;
        L.push([`${MEALS[meals].name} · ${mealUnits} night${mealUnits > 1 ? 's' : ''} × ${guests}`, mealRate * mealUnits * guests]);
      }
    } else if (surfMode === 'group') {
      L.push([`Group lessons · ${surfDays} day${surfDays > 1 ? 's' : ''} × ${guests}`, computeOptimalGroupSurfRupees(surfDays, livePrices.surfBundles) * guests]);
    } else {
      L.push([`Private 1:1 · ${sessions} session${sessions > 1 ? 's' : ''} × ${guests}`, livePrices.privateSession * sessions * guests]);
    }

    if (extras.night && activePolicy.allowNightKayaking) L.push([`Night kayak × ${guests}`, livePrices.nightKayak * guests]);
    if (extras.moon && moonNight) L.push([`Full-moon kayak × ${guests}`, livePrices.moonKayak * guests]);
    if (extras.day && activePolicy.allowDayKayaking) L.push([`Morning kayak × ${guests}`, livePrices.dayKayak * guests]);
    if (extras.skate) L.push([`Surfskate · ${skateHours} hr × ${guests}`, livePrices.skateHour * skateHours * guests]);

    const afterDiscount = Math.max(0, L.reduce((a, [, v]) => a + v, 0));
    const gstRupees = calculateCatalogGstRupees(afterDiscount, catalog?.gst);
    if (catalog?.gst?.isEnabled && gstRupees > 0) {
      L.push([
        catalog.gst.isInclusive
          ? `Includes ${catalog.gst.percentage}% GST`
          : `GST (${catalog.gst.percentage}%)`,
        catalog.gst.isInclusive ? 0 : gstRupees,
      ]);
    }
    const totalRupees = catalog?.gst?.isEnabled && catalog.gst.isInclusive ? afterDiscount : afterDiscount + gstRupees;
    const advInfo = calculateCatalogAdvance(totalRupees, catalog?.payment, {
      isStaySurfPackage: type === 'stay',
      isSurfOnly: type === 'surf',
      guestCount: guests,
    });

    return {
      lines: L,
      total: totalRupees,
      canAdvance: advInfo.canAdvance,
      advance: advInfo.advanceRupees,
    };
  }, [type, room, days, stayOnlyNights, guests, meals, start, surfMode, surfDays, sessions, extras, skateHours, moonNight, livePrices, activePolicy, catalog]);

  // Prefer server-verified quote amounts when synced on Step 3
  const lines = useMemo(() => {
    const q = matchedServerQuote?.quote;
    if (!q) return localPricing.lines;
    const serverLines = (q.lines || []).map((l) => [l.description, Math.round(l.totalPaise / 100)]);
    if (q.discountPaise > 0) {
      serverLines.push([q.discountName || 'Discount applied', -Math.round(q.discountPaise / 100)]);
    }
    if (q.gstPaise > 0) {
      const gstTotal = Math.round(q.gstPaise / 100);
      serverLines.push([
        catalog?.gst?.isInclusive ? `Includes ${catalog.gst.percentage}% GST` : `GST (${catalog?.gst?.percentage ?? 0}%)`,
        catalog?.gst?.isInclusive ? 0 : gstTotal,
      ]);
    }
    return serverLines;
  }, [matchedServerQuote, localPricing.lines, catalog?.gst]);

  const total = matchedServerQuote?.quote ? Math.round(matchedServerQuote.quote.totalPaise / 100) : localPricing.total;
  const advance = matchedServerQuote?.quote ? Math.round(matchedServerQuote.quote.advancePaise / 100) : localPricing.advance;
  const canAdvance = matchedServerQuote?.quote
    ? advance > 0 && advance < total
    : localPricing.canAdvance;
  const dueNow = canAdvance && pay === 'advance' ? advance : total;

  const roomMinAvailable = useMemo(() => {
    const minFor = (map) => {
      if (!hasStay || !start || !map || !Object.keys(map).length) return null;
      let min = Infinity;
      for (let i = 0; i < stayNights; i++) {
        const k = toKey(addDays(start, i));
        if (k in map && map[k] < min) min = map[k];
      }
      return Number.isFinite(min) ? min : null;
    };
    return {
      camp: minFor(availByRoom.camp),
      ac: minFor(availByRoom.ac),
    };
  }, [hasStay, start, stayNights, availByRoom]);

  const roomUnavailable = useMemo(() => ({
    camp: roomMinAvailable.camp !== null && roomMinAvailable.camp < guests,
    ac: roomMinAvailable.ac !== null && roomMinAvailable.ac < guests,
  }), [roomMinAvailable, guests]);

  const stayMinAvailable = roomMinAvailable[room];
  const stayInsufficient = hasStay && Boolean(start) && roomUnavailable[room];
  const allRoomsInsufficient =
    hasStay && Boolean(start) && roomUnavailable.camp && roomUnavailable.ac;

  // Automatically switch to the available room type when the current one lacks beds on the chosen dates
  useEffect(() => {
    if (!hasStay || !start) return;
    const other = room === 'camp' ? 'ac' : 'camp';
    if (roomUnavailable[room] && !roomUnavailable[other]) {
      setRoom(other);
    }
  }, [hasStay, start, room, roomUnavailable]);

  const enquiryRequired = Boolean(matchedServerQuote?.requiresEnquiry);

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
    missing.length === 0 && !stayInsufficient && !enquiryRequired,
  ];

  async function applyCouponCode() {
    const code = form.coupon.trim().toUpperCase();
    if (!code) {
      setAppliedCoupon('');
      setCouponFeedback(null);
      return;
    }
    const payload = buildQuoteRequest(code);
    if (!payload || payload.missingProduct) {
      setAppliedCoupon(code);
      setCouponFeedback({ ok: true, text: `Code ${code} will verify once dates finish loading.` });
      return;
    }
    setCouponChecking(true);
    setCouponFeedback(null);
    try {
      const res = await createBookingQuote(payload);
      const q = res.quote;
      const fp = JSON.stringify(payload);
      const appliedCode = q?.discountCode ? q.discountCode.toUpperCase() : null;
      const autoNames = new Set((catalog?.automaticDiscounts || []).map((d) => d.name));
      const matchedCoupon =
        appliedCode === code ||
        (!('discountCode' in (q || {})) && Boolean(q && q.discountPaise > 0 && !autoNames.has(q.discountName)));

      if (matchedCoupon && q && q.discountPaise > 0) {
        setServerQuoteState({
          fingerprint: fp,
          requiresEnquiry: Boolean(res.requiresEnquiry),
          enquiryReason: res.enquiryReason || null,
          quote: q,
        });
        setAppliedCoupon(code);
        setCouponFeedback({
          ok: true,
          text: `${q.discountName || code} applied (−${inr(q.discountPaise / 100)})`,
        });
      } else {
        setAppliedCoupon('');
        const uncouponedPayload = buildQuoteRequest('');
        if (uncouponedPayload && !uncouponedPayload.missingProduct) {
          setServerQuoteState({
            fingerprint: JSON.stringify(uncouponedPayload),
            requiresEnquiry: Boolean(res.requiresEnquiry),
            enquiryReason: res.enquiryReason || null,
            quote: q || null,
          });
        }
        setCouponFeedback({
          ok: false,
          text: q?.discountPaise > 0
            ? `Code ${code} doesn’t apply or add savings — your ${q.discountName || 'automatic offer'} (−${inr(q.discountPaise / 100)}) stays active.`
            : `Code ${code} doesn’t apply to these dates or items.`,
        });
      }
    } catch (err) {
      setCouponFeedback({
        ok: false,
        text: err instanceof Error ? err.message : 'Unable to verify coupon right now.',
      });
    } finally {
      setCouponChecking(false);
    }
  }

  async function handleCheckoutSubmit() {
    if (!start) return;
    if (missing.length > 0) {
      setTried(true);
      setTimeout(() => { const el = document.querySelector('.bk [aria-invalid="true"]'); if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.focus({ preventScroll: true }); } }, 30);
      return;
    }
    setSubmitError(null);
    setSubmitNotice(null);
    setSubmitting(true);
    setPaymentPhase('locking');

    try {
      // Reuse active hold + Razorpay order if user previously closed the payment modal without changing selection
      let bookingInfo = null;
      let rzpDetails = null;
      const desiredChoice = canAdvance ? pay : 'full';

      if (
        pendingCheckout &&
        pendingCheckout.fingerprint === selectionFingerprint &&
        pendingCheckout.paymentChoice === desiredChoice
      ) {
        try {
          const resumed = await fetchPendingBookingPayment(pendingCheckout.bookingId);
          if (resumed?.razorpay?.orderId) {
            bookingInfo = {
              id: resumed.bookingId,
              bookingReference: resumed.bookingReference,
              status: resumed.status,
              totalPaise: pendingCheckout.totalPaise,
              advancePaidPaise: 0,
              balancePaise: pendingCheckout.balancePaise,
              amountDuePaise: resumed.amountDuePaise,
            };
            rzpDetails = resumed.razorpay;
          }
        } catch {
          setPendingCheckout(null);
        }
      }

      if (!bookingInfo || !rzpDetails) {
        if (!quotePayload || quotePayload.missingProduct) {
          throw new Error('Live catalog could not match selected options. Ensure server database is seeded.');
        }
        const quoted = matchedServerQuote?.quote
          ? { quote: matchedServerQuote.quote, requiresEnquiry: matchedServerQuote.requiresEnquiry, enquiryReason: matchedServerQuote.enquiryReason }
          : await createBookingQuote(quotePayload);

        if (quoted.requiresEnquiry || !quoted.quote?.id) {
          throw new Error(quoted.enquiryReason || 'Custom enquiry required for these dates.');
        }

        const mealPref = meals === 'veg' ? 'VEG' : meals === 'nonveg' ? 'NON_VEG' : undefined;
        const checkout = await submitBookingCheckout({
          quoteId: quoted.quote.id,
          paymentChoice: desiredChoice,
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

        bookingInfo = checkout.booking;
        rzpDetails = checkout.razorpay;
        setPendingCheckout({
          bookingId: checkout.booking.id,
          bookingReference: checkout.booking.bookingReference,
          totalPaise: checkout.booking.totalPaise,
          balancePaise: checkout.booking.balancePaise,
          paymentChoice: desiredChoice,
          fingerprint: selectionFingerprint,
        });
      }

      setPaymentPhase('gateway');
      const result = await startPayment({
        bookingId: bookingInfo.id,
        bookingReference: bookingInfo.bookingReference,
        razorpay: rzpDetails,
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        onPhaseChange: (phase) => setPaymentPhase(phase),
      });

      if (result.cancelled) {
        setSubmitNotice(`Payment window closed — your bed hold (${bookingInfo.bookingReference}) stays active for ~${catalog?.payment?.holdDurationMinutes ?? 15} min. Click Pay to finish.`);
        return;
      }
      if (result.failed) {
        setPendingCheckout(null);
        setSubmitError(result.error || 'Payment failed. Your beds are released cleanly; please retry.');
        return;
      }

      setPendingCheckout(null);
      if (result.booking) {
        setConfirmedBooking(result.booking);
      } else {
        setConfirmedBooking({
          ...bookingInfo,
          pendingPaymentOnly: true,
        });
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to start checkout.');
    } finally {
      setSubmitting(false);
      setPaymentPhase('');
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

  const tripTitle =
    type === 'stay'
      ? `Stay & Surf · ${days}D/${days - 1}N`
      : type === 'stayonly'
        ? `Monsoon Stay · ${stayOnlyNights} night${stayOnlyNights > 1 ? 's' : ''}`
        : surfMode === 'group'
          ? `Group lessons · ${surfDays} day${surfDays > 1 ? 's' : ''}`
          : `Private lessons · ${sessions} session${sessions > 1 ? 's' : ''}`;

  const summaryText = [
    'Hi Mulki Surf Brothers! Booking request:',
    tripTitle,
    start ? `From ${fmt(start)} · ${guests} guest${guests > 1 ? 's' : ''}` : '',
    ...lines.filter(([, v]) => v !== 0).slice(1).map(([k]) => k),
    `Total ${inr(total)} · paying ${pay === 'advance' && canAdvance ? 'advance ' + inr(advance) : 'in full'}`,
    `${form.name} · ${form.phone} · ${form.email}`,
  ].filter(Boolean).join('\n');

  const resetBooking = () => {
    setConfirmedBooking(null);
    setDone(false);
    setPendingCheckout(null);
    setSubmitError(null);
    setSubmitNotice(null);
    setStep(0);
    if (typeof window !== 'undefined' && window.location.search.includes('bookingId')) {
      window.history.replaceState({}, '', '/book');
    }
  };

  if (loadingLookup) {
    return (
      <div className="bk-done">
        <p className="tk-eyebrow">loading booking</p>
        <h2>Fetching your surf pass…</h2>
      </div>
    );
  }

  if (confirmedBooking) {
    const ticketStatus =
      confirmedBooking.status === 'CONFIRMED'
        ? 'paid'
        : confirmedBooking.status === 'PAID_NEEDS_RESOLUTION'
          ? 'needs_resolution'
          : 'pending';
    const cCheckIn = confirmedBooking.checkInDate ? fromKey(confirmedBooking.checkInDate) : (start || new Date());
    const cCheckOut = confirmedBooking.checkOutDate ? fromKey(confirmedBooking.checkOutDate) : (start ? addDays(start, span - 1) : addDays(new Date(), 1));
    const cNights = confirmedBooking.nights ?? (hasStay ? stayNights : 0);
    const totalRupees = confirmedBooking.totalPaise != null ? Math.round(confirmedBooking.totalPaise / 100) : total;
    const paidNowRupees =
      ticketStatus === 'paid' || ticketStatus === 'needs_resolution'
        ? Math.round((confirmedBooking.advancePaidPaise || 0) / 100)
        : Math.round((confirmedBooking.amountDuePaise ?? dueNow * 100) / 100);
    const dueLaterRupees =
      ticketStatus === 'paid'
        ? Math.round((confirmedBooking.balancePaise || 0) / 100)
        : Math.max(0, totalRupees - paidNowRupees);
    const ex = [
      extras.night && activePolicy.allowNightKayaking && 'Night kayak',
      extras.moon && moonNight && 'Full-moon kayak',
      extras.day && activePolicy.allowDayKayaking && 'Morning kayak',
      extras.skate && `Surfskate ${skateHours}h`,
      meals !== 'none' && activePolicy.allowFood && (meals === 'veg' ? 'Veg meals' : 'Non-veg meals'),
    ].filter(Boolean).join(' · ') || confirmedBooking.lines?.slice(1).map((l) => l.description).join(' · ') || '';
    const guestNames = [form.name, ...form.others.slice(0, guests - 1)].filter(Boolean).join(', ') || confirmedBooking.leadFirstName || 'Guest';
    const lv = form.name ? [...new Set(form.levels.slice(0, guests))].join(' · ') : '';

    return (
      <SurfTicket
        status={ticketStatus}
        bookingRef={confirmedBooking.bookingReference}
        fmt={fmt}
        title={confirmedBooking.restoredTitle || tripTitle}
        who={guestNames}
        guests={confirmedBooking.guestCount ?? guests}
        checkIn={cCheckIn}
        checkOut={cCheckOut}
        nights={cNights}
        room={hasStay ? ROOMS[room].short : ''}
        extras={ex}
        levels={lv}
        paidNow={inr(paidNowRupees)}
        dueLater={dueLaterRupees > 0 ? inr(dueLaterRupees) : ''}
        total={inr(totalRupees)}
        summaryText={summaryText}
        onReset={resetBooking}
      />
    );
  }

  if (done && start) {
    const last = addDays(start, span - 1);
    const ex = [extras.night && 'Night kayak', extras.moon && moonNight && 'Full-moon kayak', extras.day && 'Morning kayak', extras.skate && `Surfskate ${skateHours}h`, meals !== 'none' && (meals === 'veg' ? 'Veg meals' : 'Non-veg meals')].filter(Boolean).join(' · ');
    const lv = [...new Set(form.levels.slice(0, guests))].join(' · ');
    return (
      <SurfTicket status={status} bookingRef={bookingRef} fmt={fmt}
        title={tripTitle}
        who={[form.name, ...form.others.slice(0, guests - 1)].filter(Boolean).join(', ')}
        guests={guests} checkIn={start} checkOut={last} nights={hasStay ? stayNights : 0}
        room={hasStay ? ROOMS[room].short : ''} extras={ex} levels={lv}
        paidNow={inr(dueNow)} dueLater={dueNow < total ? inr(total - dueNow) : ''} total={inr(total)} summaryText={summaryText} onReset={resetBooking} />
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
                <button type="button" role="tab" aria-selected={type === 'stay'} onClick={() => { explicitTypeRef.current = true; setType('stay'); }}>Stay &amp; Surf</button>
                {hasStayOnlyOption && (
                  <button type="button" role="tab" aria-selected={type === 'stayonly'} onClick={() => { explicitTypeRef.current = true; setType('stayonly'); }}>Stay only</button>
                )}
                <button type="button" role="tab" aria-selected={type === 'surf'} onClick={() => { explicitTypeRef.current = true; setType('surf'); }}>Surf only</button>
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
              ) : type === 'stayonly' ? (
                <>
                  <p className="bk-hint">Quiet riverfront stays (open in monsoon &amp; Stay-Only windows) with optional meal plans. Surf lessons resume when swell conditions allow.</p>
                  <div className="bk-row" style={{ marginTop: '.2rem', borderTop: 0, paddingTop: '.4rem' }}>
                    <div><b>How many nights?</b><p className="muted small">Camping from {inr(livePrices.stayNightly.camp)}/night · AC hostel from {inr(livePrices.stayNightly.ac)}/night per guest</p></div>
                    <Stepper value={stayOnlyNights} set={setStayOnlyNights} min={1} max={30} label="nights" />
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
              <p className="bk-hint">Tap your first day. {type === 'stay' ? `We fill in the ${days - 1} nights for you.` : type === 'stayonly' ? `We reserve ${stayOnlyNights} night${stayOnlyNights > 1 ? 's' : ''} of stay for you.` : 'Lessons run on consecutive mornings.'}</p>
              <Calendar
                value={start}
                onPick={setStart}
                span={span}
                offerTags={type === 'stay' && livePrices.weekdayDays.length > 0}
                weekdayDays={livePrices.weekdayDays}
                weekdayLabel={livePrices.weekdayLabel}
                month={calMonth}
                setMonth={setCalMonth}
                availByRoom={availByRoom}
                guests={guests}
                catalog={catalog}
                isDayAllowed={isDayAllowed}
              />
              {closedViewInfo && (
                <div className="bk-alert info">
                  {type === 'surf' ? 'Surf lessons are' : 'Stay & Surf packages are'} closed in{' '}
                  {closedViewInfo.monthNames}
                  {closedViewInfo.closedLabels.length ? ` (${closedViewInfo.closedLabels.join(' / ')})` : ''}.{' '}
                  {closedViewInfo.nextOpen ? (
                    <>
                      Next open check-in: <b>{fmt(closedViewInfo.nextOpen)}</b>.{' '}
                      <button
                        type="button"
                        className="bk-jump-btn"
                        onClick={() =>
                          setCalMonth(
                            new Date(closedViewInfo.nextOpen.getFullYear(), closedViewInfo.nextOpen.getMonth(), 1)
                          )
                        }
                      >
                        Jump to {fmt(closedViewInfo.nextOpen, { month: 'long' })} →
                      </button>
                    </>
                  ) : (
                    <>
                      <a href={wa(summaryText)}>Message us on WhatsApp</a> for custom dates.
                    </>
                  )}
                  {hasStayOnlyOption && type !== 'stayonly' ? (
                    <>
                      {' '}Or <button type="button" className="bk-jump-btn" onClick={() => { explicitTypeRef.current = true; setType('stayonly'); }}>switch to Stay only</button>.
                    </>
                  ) : null}
                </div>
              )}
              <div className="bk-when" aria-live="polite">
                {start ? (
                  <p>
                    <b>{fmt(start)}</b> → <b>{fmt(type === 'stay' ? addDays(start, days - 1) : type === 'stayonly' ? addDays(start, stayOnlyNights) : end)}</b>{' '}
                    <span className="muted">· {hasStay ? `${stayNights} night${stayNights > 1 ? 's' : ''}` : `${span} morning${span > 1 ? 's' : ''}`}</span>
                    {type === 'stay' && livePrices.weekdayDays.includes(getIsoDow(start)) && <span className="bk-badge">{livePrices.weekdayLabel}</span>}
                    {activeSeason?.displayName && <span className="muted small">({activeSeason.displayName})</span>}
                  </p>
                ) : <p className="muted">No date picked yet.</p>}
                {seasonRestrictionNote && (
                  <p className="small muted" style={{ marginTop: '.4rem' }}>{seasonRestrictionNote}</p>
                )}
                {!stayInsufficient && hasStay && start && (roomUnavailable.camp !== roomUnavailable.ac) && (
                  <p className="small muted" style={{ marginTop: '.4rem' }}>
                    {roomUnavailable.camp ? `${ROOMS.camp.short} is full` : `${ROOMS.ac.short} is full`} for these nights — {ROOMS[room].short} is available.
                  </p>
                )}
                {stayInsufficient ? (
                  <p className="small" style={{ color: '#9E4A2C', marginTop: '.4rem' }}>
                    {allRoomsInsufficient
                      ? `Not enough beds left in Camping (${roomMinAvailable.camp ?? 0}) or AC hostel (${roomMinAvailable.ac ?? 0}) for ${guests} guest${guests > 1 ? 's' : ''}`
                      : `Only ${stayMinAvailable} bed(s) left in ${ROOMS[room].short} for these nights`} — reduce guests or{' '}
                    <a href={wa(summaryText)} style={{ textDecoration: 'underline', fontWeight: 600 }}>message us on WhatsApp</a>.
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
              <h2 id="bk-h2">{hasStay ? 'Make it yours' : 'Add something extra?'}</h2>
              {hasStay && (
                <>
                  <h3 className="bk-h3">Where you&apos;ll sleep</h3>
                  <div className="bk-cards two">
                    {['camp', 'ac'].map((r) => {
                      const avail = roomMinAvailable[r];
                      const isFull = Boolean(start) && roomUnavailable[r];
                      return (
                        <button type="button" key={r} disabled={isFull} className={`bk-card bk-room${room === r ? ' on' : ''}`} aria-pressed={room === r} onClick={() => setRoom(r)}>
                          <img src={ROOMS[r].img} alt="" />
                          <b>{ROOMS[r].short}</b>
                          <span className="bk-sub">{r === 'camp' ? 'Tents under the palms' : 'Air-conditioned rooms'}</span>
                          <span className="bk-price">
                            {type === 'stayonly'
                              ? <>{inr(livePrices.stayNightly[r])}<small>/night · guest</small></>
                              : r === 'camp'
                                ? 'In the price'
                                : <>+{inr(livePrices.pkgPrice.ac[days] - livePrices.pkgPrice.camp[days])}<small>/person</small></>}
                          </span>
                          {isFull && (
                            <span className="bk-full">
                              {avail === 0 ? 'Sold out for these dates' : `Only ${avail} bed${avail === 1 ? '' : 's'} left`}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {activePolicy.allowFood ? (
                    <>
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
                    </>
                  ) : null}
                  {stayInsufficient ? (
                    <p className="small" style={{ color: '#9E4A2C', marginTop: '.5rem' }}>
                      Only {stayMinAvailable} bed(s) left in {ROOMS[room].short} for these dates — switch stay option or adjust dates.
                    </p>
                  ) : null}
                </>
              )}
              <h3 className="bk-h3">Extras <span className="muted small">optional</span></h3>
              <ul className="bk-extras">
                {activePolicy.allowNightKayaking ? (
                  <li className={`featured${extras.night ? ' on' : ''}`}>
                    <span className="bk-x-icon"><Illo name={glow ? 'bio' : 'kayak'} /></span>
                    <div><b>Night kayak <span className="bk-only">only with Surf Brothers</span></b>{glow && <span className="bk-glow">✦ glow season now</span>}<p>Paddle the Shambhavi after dark. {glow ? 'On dark nights every stroke lights the water blue.' : moonNight ? 'Your dates fall near the full moon, so the river is bright rather than glowing.' : 'Glow season is usually October to March.'} Timing follows the tide.</p></div>
                    <span className="bk-x-price">{inr(livePrices.nightKayak)}<small>/person</small></span>
                    <button type="button" className="bk-toggle" aria-pressed={extras.night} onClick={() => toggle('night')}><span className="sr-only">Add night kayak</span></button>
                  </li>
                ) : null}
                {moonNight && activePolicy.allowNightKayaking ? (
                  <li className={extras.moon ? 'on' : ''}>
                    <span className="bk-x-icon"><Illo name="kayak" /></span>
                    <div><b>Full-moon kayak</b><p>Full moon on {fmt(moonNight)}. We go out that night or the nights either side, depending on cloud. Same price as a night trip.</p></div>
                    <span className="bk-x-price">{inr(livePrices.moonKayak)}<small>/person</small></span>
                    <button type="button" className="bk-toggle" aria-pressed={extras.moon} onClick={() => toggle('moon')}><span className="sr-only">Add full-moon kayak</span></button>
                  </li>
                ) : null}
                <li className={extras.skate ? 'on' : ''}>
                  <span className="bk-x-icon"><Illo name="skate" /></span>
                  <div><b>Surfskate session</b><p>A skateboard that turns like a surfboard. Repeat your turns and pumping on land, so they come easier in the water.{extras.skate && <span className="bk-inline"> Hours: <Stepper value={skateHours} set={setSkateHours} max={5} label="hours" /></span>}</p></div>
                  <span className="bk-x-price">{inr(livePrices.skateHour)}<small>/hr</small></span>
                  <button type="button" className="bk-toggle" aria-pressed={extras.skate} onClick={() => toggle('skate')}><span className="sr-only">Add surfskate session</span></button>
                </li>
                {activePolicy.allowDayKayaking ? (
                  <li className={extras.day ? 'on' : ''}>
                    <span className="bk-x-icon"><Illo name="kayak" /></span>
                    <div><b>Morning kayak</b><p>Through the mangroves on the river. Timing follows the tide.</p></div>
                    <span className="bk-x-price">{inr(livePrices.dayKayak)}<small>/person</small></span>
                    <button type="button" className="bk-toggle" aria-pressed={extras.day} onClick={() => toggle('day')}><span className="sr-only">Add morning kayak</span></button>
                  </li>
                ) : null}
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
                <div className="bk-coupon">
                  <label htmlFor="bk-coupon-input" style={{ font: '500 .9rem/1.2 var(--font-body)' }}>Promo / coupon code (optional)</label>
                  <div className="bk-coupon-row">
                    <input
                      id="bk-coupon-input"
                      value={form.coupon}
                      onChange={(e) => setF('coupon', e.target.value.toUpperCase())}
                      placeholder="SURFBROS10"
                    />
                    <button
                      type="button"
                      className="btn btn-secondary"
                      disabled={couponChecking}
                      onClick={() => void applyCouponCode()}
                    >
                      {couponChecking ? 'Checking…' : form.coupon.trim() ? 'Apply' : 'Clear'}
                    </button>
                  </div>
                  {couponFeedback && (
                    <p className={`bk-coupon-msg${couponFeedback.ok ? '' : ' warn'}`}>{couponFeedback.text}</p>
                  )}
                </div>
              </div>
              {canAdvance && (
                <div className="bk-pay" role="radiogroup" aria-label="Payment">
                  <button type="button" role="radio" aria-checked={pay === 'advance'} onClick={() => setPay('advance')}>
                    <b>Pay {inr(advance)} now</b>
                    <span>Rest ({inr(total - advance)}) due at check-in</span>
                  </button>
                  <button type="button" role="radio" aria-checked={pay === 'full'} onClick={() => setPay('full')}>
                    <b>Pay {inr(total)} now</b>
                    <span>Nothing due at the hostel</span>
                  </button>
                </div>
              )}
              {!canAdvance && <p className="bk-hint">{type === 'surf' ? 'Lessons are paid in full to confirm.' : 'Full trip total is due on booking.'}</p>}
              <label className={`bk-check${show('waiver') ? ' bad' : ''}`}><input type="checkbox" checked={form.waiver} onChange={(e) => setF('waiver', e.target.checked)} aria-invalid={!!show('waiver')} /> {canAdvance ? 'I accept the liability waiver for everyone in this booking, and that the advance is non-refundable.' : 'I accept the liability waiver for everyone in this booking.'}</label>
              {show('waiver') && <em className="bk-err">{errs.waiver}</em>}
              {enquiryRequired ? (
                <p role="alert" className="bk-alert info">
                  {matchedServerQuote?.enquiryReason || 'Custom group bookings require direct confirmation.'}{' '}
                  <a href={wa(summaryText)}>Send via WhatsApp</a>
                </p>
              ) : null}
              {submitNotice ? (
                <p role="status" className="bk-alert info">
                  {submitNotice}
                </p>
              ) : null}
              {submitError ? (
                <p role="alert" className="bk-alert">
                  {submitError} — <a href={wa(summaryText)}>Send via WhatsApp instead</a>
                </p>
              ) : null}
            </section>
          )}

          <div className="bk-nav">
            {step > 0 && <button type="button" className="btn btn-secondary" onClick={() => setStep(step - 1)}>Back</button>}
            <button type="button" className={`btn btn-primary${step === 3 && !valid[3] ? ' is-blocked' : ''}`} disabled={step < 3 ? !valid[step] : submitting || enquiryRequired} aria-disabled={step === 3 && !valid[3]} onClick={next}>
              {step < 3
                ? 'Continue'
                : paymentPhase === 'confirming'
                  ? 'Confirming payment…'
                  : paymentPhase === 'gateway'
                    ? 'Waiting for Razorpay…'
                    : submitting
                      ? 'Holding beds…'
                      : `Pay ${inr(dueNow)}`}
            </button>
          </div>
          {step === 3 && !valid[3] && (tried || Object.keys(touched).length > 0) && <p className="bk-missing" role="status">Still needed: {missing.join(', ')}</p>}
        </div>

        <aside className="bk-summary" aria-label="Your booking">
          <Wavy as="p" className="label eyebrow">your trip</Wavy>
          <p className="bk-s-when">{start ? <>{fmt(start)} → {fmt(type === 'stay' ? addDays(start, days - 1) : type === 'stayonly' ? addDays(start, stayOnlyNights) : end)}</> : 'Pick your dates'} · {guests} {guests > 1 ? 'guests' : 'guest'}</p>
          <ul>
            {lines.map(([k, v]) => (
              <li key={k}>
                <span>{k}</span>
                <span className={v < 0 ? 'neg' : ''}>{v === 0 ? 'Included' : v < 0 ? '−' + inr(-v) : inr(v)}</span>
              </li>
            ))}
          </ul>
          <p className="bk-total"><span>Total</span><b>{inr(total)}</b></p>
          {canAdvance && <p className="bk-due muted small">{inr(advance)} advance to book · rest at check-in</p>}
        </aside>
      </div>

      <div className="bk-bar">
        <div><b>{inr(total)}</b><span>{start ? fmt(start) : 'Pick dates'} · {guests} {guests > 1 ? 'guests' : 'guest'}</span></div>
        <button type="button" className={`btn btn-primary${step === 3 && !valid[3] ? ' is-blocked' : ''}`} disabled={step < 3 ? !valid[step] : submitting || enquiryRequired} aria-disabled={step === 3 && !valid[3]} onClick={next}>
          {step < 3 ? 'Continue' : paymentPhase === 'confirming' ? 'Confirming…' : submitting ? 'Saving…' : `Pay ${inr(dueNow)}`}
        </button>
      </div>
    </div>
  );
}
