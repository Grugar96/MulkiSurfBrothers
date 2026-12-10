'use client';
import { useEffect } from 'react';

// The page paper (--sb-offwhite) moves from sunrise to sunset as you scroll down a page.
// Light tints only, so text contrast holds; changed in small steps so the browser restyles rarely.
const STOPS = [
  [0, [248, 234, 219]],    // sunrise
  [0.3, [245, 243, 236]],  // morning
  [0.55, [243, 242, 234]], // midday
  [0.8, [247, 230, 204]],  // golden hour
  [1, [244, 214, 200]],    // sunset
];
const STEPS = 48;

function colourAt(t) {
  let i = 0;
  while (i < STOPS.length - 2 && t > STOPS[i + 1][0]) i++;
  const [t0, a] = STOPS[i], [t1, b] = STOPS[i + 1];
  const u = Math.min(1, Math.max(0, (t - t0) / (t1 - t0)));
  return `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * u)).join(',')})`;
}

export default function Sky() {
  useEffect(() => {
    const root = document.documentElement;
    let step = -1, queued = false;
    const paint = () => {
      queued = false;
      const max = root.scrollHeight - window.innerHeight;
      const s = Math.round((max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0) * STEPS);
      if (s === step) return;
      step = s;
      root.style.setProperty('--sb-offwhite', colourAt(s / STEPS));
    };
    const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } };
    paint();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); root.style.removeProperty('--sb-offwhite'); };
  }, []);
  return null;
}
