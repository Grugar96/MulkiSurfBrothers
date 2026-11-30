'use client';
import { useEffect, useRef, useState } from 'react';
import { LB_VIEWBOX, LB_ROT, LB_ITEMS, LB_FILLERS, LB_FILLER_MARKUP } from '@/lib/lifestyleBoard';

// "More than a pop-up": a surfboard made only of illustrations of life at Mulki Surf Brothers.
// When it scrolls into view the moments pop in one by one, then the small shells, stars and dots fill the gaps.
// After popping in, each moment keeps a small in-place loop (flame flickers, steam rises, the pop-up surfer springs up).
// Hover or tap a moment to see its name.
const STEP = 70; // ms between moments

export default function LifestyleBoard({ paper = 'var(--sb-offwhite)', className = '' }) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  const [tip, setTip] = useState(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setOn(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(el); return () => io.disconnect();
  }, []);
  const mainsEnd = LB_ITEMS.length * STEP;
  return (
    <figure ref={ref} className={`lb${on ? ' in' : ''} ${className}`} style={{ '--lb-paper': paper }}>
      <svg viewBox={LB_VIEWBOX} role="img" aria-label={`A surfboard made of life at Mulki Surf Brothers: ${LB_ITEMS.map((i) => i.l.toLowerCase()).join(', ')}`}>
        <g transform={`rotate(${LB_ROT})`}>
          {LB_FILLERS.map((f, k) => (
            <g key={'f' + k} className={`lb-fill${f.b ? ' band' : ''}`} style={{ '--d': `${mainsEnd * 0.35 + (k % 40) * 22}ms`, '--c1': f.c }}>
              <g transform={`translate(${f.x} ${f.y}) rotate(${f.r}) scale(${f.s}) translate(-50 -50)`} dangerouslySetInnerHTML={{ __html: LB_FILLER_MARKUP[f.n] }} />
            </g>
          ))}
          {LB_ITEMS.map((it, k) => (
            <g key={it.n} className={`lb-item lb-n-${it.n}`} style={{ '--d': `${k * STEP}ms`, '--c1': it.c[0], '--c2': it.c[1], '--c3': it.c[2] }}
              onPointerEnter={() => setTip(k)} onPointerLeave={() => setTip((t) => (t === k ? null : t))} onClick={() => setTip(k)}>
              <g transform={`translate(${it.x} ${it.y}) rotate(${it.r}) scale(${it.s}) translate(-50 -50)`}>
                <title>{it.l}</title>
                <rect x="-4" y="-4" width="108" height="108" fill="transparent" />
                <g className="lb-art" dangerouslySetInnerHTML={{ __html: it.m }} />
              </g>
            </g>
          ))}
          {tip !== null && (
            <g className="lb-tip" transform={`translate(${LB_ITEMS[tip].x} ${LB_ITEMS[tip].y + LB_ITEMS[tip].s * 50 + 22}) rotate(${-LB_ROT})`} aria-hidden="true">
              <text textAnchor="middle">{LB_ITEMS[tip].l}</text>
            </g>
          )}
        </g>
      </svg>
    </figure>
  );
}
