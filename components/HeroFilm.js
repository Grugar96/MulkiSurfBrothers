'use client';
import { useEffect, useRef, useState } from 'react';
import { HERO_FILM } from '@/lib/site';

// Full-screen hero film: the drone compilation. Landscape cut on wide screens, portrait cut on phones
// (chosen by screen shape, swapped live on rotate). Clips in HERO_FILM play one after another and loop.
export default function HeroFilm() {
  const ref = useRef(null);
  const [set, setSet] = useState(null);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(orientation: portrait)');
    const pick = () => { setSet(mq.matches ? HERO_FILM.portrait : HERO_FILM.landscape); setI(0); };
    pick(); mq.addEventListener('change', pick);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData) setPaused(true);
    return () => mq.removeEventListener('change', pick);
  }, []);
  useEffect(() => { const v = ref.current; if (!v || !set) return; v.load(); if (!paused) v.play().catch(() => {}); }, [set, i]); // eslint-disable-line
  useEffect(() => { const v = ref.current; if (!v) return; paused ? v.pause() : v.play().catch(() => {}); }, [paused]);
  const clips = set || HERO_FILM.landscape;
  const clip = clips[i % clips.length];
  return (
    <div className="hero-film" aria-hidden="false">
      <video ref={ref} className="hf-video" muted playsInline preload="metadata" poster={clip.poster}
        loop={clips.length === 1} onEnded={() => setI((n) => (n + 1) % clips.length)} aria-label="Drone footage of Mulki: the beach, the river and our surfers">
        {set && <source src={clip.src} type="video/mp4" />}
      </video>
      <button type="button" className="hf-pause" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Play the film' : 'Pause the film'}>
        {paused ? <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M7 5l12 7-12 7z" fill="currentColor" /></svg>
          : <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor" /></svg>}
      </button>
    </div>
  );
}
