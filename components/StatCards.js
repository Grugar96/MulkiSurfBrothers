'use client';
import Illo from './Illo';
import { Rider, LineWave } from './RideWave';
import Wavy from './Wavy';
import { useEffect, useRef, useState } from 'react';
import { PROOF } from '@/lib/site';

// Dawn-Patrol-style number cards. Digits roll like an odometer; on the video card the ring fills once
// per ride and the count steps up by one each time it closes. Numbers are placeholders until confirmed.
function useInView(ref, threshold = 0.45) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold });
    io.observe(el); return () => io.disconnect();
  }, [ref, threshold]);
  return seen;
}

// Odometer: each digit is a 0–9 column that slides to its value. Non-digits render as-is.
// `forward` columns always roll upwards (9 → 0 carries on to the next 0 instead of spinning back).
function ForwardCol({ d }) {
  const [pos, setPos] = useState(d);
  const [snap, setSnap] = useState(false);
  const prev = useRef(d);
  useEffect(() => {
    if (d === prev.current % 10) return;
    setSnap(false);
    setPos((p) => p + ((d - (p % 10) + 10) % 10));
    prev.current = d;
  }, [d]);
  const onEnd = () => { if (pos >= 10) { setSnap(true); setPos(pos % 10); } };
  return (
    <span className="roll-col" aria-hidden="true">
      <span className={`roll-strip${snap ? ' snap' : ''}`} style={{ transform: `translateY(-${pos * 5}%)` }} onTransitionEnd={onEnd}>
        {'01234567890123456789'.split('').map((x, k) => <span key={k} data-d={x} />)}
      </span>
    </span>
  );
}

export function Roll({ value, run = true, stagger = 90, forward = false, className = '' }) {
  const chars = String(value).split('');
  return (
    <b className={`roll ${className}`}>
      <span className="sr-only">{String(value)}</span>
      {chars.map((ch, i) => /\d/.test(ch) ? (forward ? <ForwardCol key={i} d={Number(ch)} /> : (
        <span className="roll-col" key={i} aria-hidden="true">
          <span className="roll-strip" style={{ transform: `translateY(-${run ? Number(ch) * 10 : 0}%)`, transitionDelay: `${i * stagger}ms` }}>
            {'0123456789'.split('').map((d) => <span key={d} data-d={d} />)}
          </span>
        </span>
      )) : <span className="roll-ch roll-css" key={i} data-d={ch} aria-hidden="true" />)}
    </b>
  );
}

function Clip({ src, poster, label }) {
  const ref = useRef(null);
  useEffect(() => {
    const v = ref.current; if (!v) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { v.muted = true; v.play().catch(() => {}); } else v.pause(); }, { threshold: 0.2 });
    io.observe(v); return () => io.disconnect();
  }, []);
  return <video ref={ref} src={src} poster={poster} muted loop playsInline preload="none" aria-label={label} />;
}

const START = 988, END = 1000, RIDE = 2200;

// The page is first sent with the real numbers in place (for search engines, link previews and slow
// phones); once the page is running, the digits drop to zero and count up when the card scrolls into view.
function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}

function Card({ className, children }) {
  const ref = useRef(null);
  const seen = useInView(ref);
  const mounted = useMounted();
  const on = seen || !mounted;
  return <article ref={ref} className={`stat-card ${className}${on ? ' in' : ''}`}>{children(on)}</article>;
}

function CountCard({ label }) {
  const ref = useRef(null);
  const run = useInView(ref);
  const [n, setN] = useState(END);
  useEffect(() => {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) setN(START);
  }, []);
  useEffect(() => {
    if (!run) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setN(END); return; }
    const t = setInterval(() => setN((v) => { if (v + 1 >= END) clearInterval(t); return Math.min(END, v + 1); }), RIDE);
    return () => clearInterval(t);
  }, [run]);
  const done = n >= END;
  return (
    <article ref={ref} className={`stat-card sc-count${run ? ' go' : ''}${done ? ' done' : ''}`} style={{ '--ride': `${RIDE}ms` }}>
      <Clip src="/video/hero-surf.mp4" poster="/img/hero-poster.jpg" label="Students riding waves in Mulki" />
      <div className="sc-over">
        <div className="sc-ring" aria-hidden="true">
          <svg viewBox="0 0 100 100"><circle className="sc-track" cx="50" cy="50" r="46" /><circle key={n} className="sc-fill" cx="50" cy="50" r="46" pathLength="100" /></svg>
          <div className="sc-ride"><LineWave base={80} amp={5} len={300} /><Rider className="sc-travel" /></div>
        </div>
        <b className="sc-num" aria-label={`${END}+ ${label}`}>
          <Roll value={n} stagger={0} forward />{done && <span className="roll-ch" aria-hidden="true">+</span>}
        </b>
        <span>{label}</span>
      </div>
    </article>
  );
}

export default function StatCards() {
  const [rating, students, ratio] = [PROOF[0], PROOF[1], PROOF[3]];
  return (
    <section className="stat-cards" aria-label="Surf Brothers in numbers">
      <div className="wrap stat-grid">
        <Card className="sc-ocean">{(on) => (<>
          <svg className="sc-star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17.2l-5.9 3.2 1.3-6.5L2.5 9.4l6.6-.8z" /></svg>
          <Roll value={rating.value.replace('★', '')} run={on} /><span>{rating.label}</span>
        </>)}</Card>
        <Card className="sc-video">{() => (<>
          <Clip src="/video/beach-drill.mp4" poster="/img/drill-poster.jpg" label="Pop-up drills on the sand" />
          <Wavy className="sc-tag hand">pop-up drills</Wavy>
        </>)}</Card>
        <Card className="sc-lime2">{(on) => (<>
          <Illo name="meet" className="sc-icon" />
          <Roll value={ratio.value} run={on} /><span>Max students per coach</span>
        </>)}</Card>
        <CountCard label={students.label} />
      </div>
    </section>
  );
}
