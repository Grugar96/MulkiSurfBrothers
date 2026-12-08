'use client';
import { useEffect, useRef } from 'react';

// A crew member's short clip. Smooth on first load:
// - files are small (480 px wide, ~0.3–1 MB) and start without waiting for the whole file (faststart);
// - each clip starts loading when it's about a screen away, so it's ready before it scrolls in;
// - it only plays once the browser says it can play through, so it never starts and then freezes;
// - clips off screen pause, so they don't fight each other for bandwidth.
export default function TeamClip({ clip, label }) {
  const ref = useRef(null);
  useEffect(() => {
    const v = ref.current; if (!v) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const saveData = navigator.connection?.saveData;
    let visible = false;
    const tryPlay = () => { if (visible && v.readyState >= 3) { v.muted = true; v.play().catch(() => {}); } };
    v.addEventListener('canplaythrough', tryPlay);
    v.addEventListener('canplay', tryPlay);
    const near = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && v.preload !== 'auto' && !saveData) { v.preload = 'auto'; v.load(); near.disconnect(); }
    }, { rootMargin: '600px 600px' });
    const seen = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) { if (v.preload !== 'auto') { v.preload = 'auto'; v.load(); } tryPlay(); } else v.pause();
    }, { threshold: 0.35 });
    near.observe(v); seen.observe(v);
    return () => { near.disconnect(); seen.disconnect(); v.removeEventListener('canplaythrough', tryPlay); v.removeEventListener('canplay', tryPlay); };
  }, []);
  return (
    <video ref={ref} src={`/video/team/${clip}.mp4`} poster={`/video/team/${clip}.jpg`} muted loop playsInline preload="metadata" aria-label={label} />
  );
}
