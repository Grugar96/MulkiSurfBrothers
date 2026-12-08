'use client';
import { useEffect, useRef } from 'react';

// Horizontal row of cards. On touch screens it never moves by itself (auto-moving rows fight the
// page scroll and hide the first card before anyone has read it): people swipe, the next card peeks
// in and each swipe snaps to a card. On mouse screens it drifts slowly, only once the row is mostly
// on screen and after a short pause, and stops for good the moment someone touches or wheels it.
export default function AutoScroll({ children, className = '', speed = 0.35, as: Tag = 'div', ...rest }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia('(hover: none), (pointer: coarse)').matches) { el.classList.add('as-touch'); return; }
    let raf, visible = false, seenAt = 0, pos = el.scrollLeft, last = el.scrollLeft, pausedUntil = 0, stopped = false;
    const stop = () => { stopped = true; cancelAnimationFrame(raf); el.classList.add('as-user'); };
    // a scroll we didn't make ourselves (swipe, momentum, keyboard, scrollbar) hands control to the user
    const onScroll = () => { if (!stopped && Math.abs(el.scrollLeft - last) > 3) stop(); };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !seenAt) seenAt = performance.now();
    }, { threshold: 0.6 });
    io.observe(el);
    const tick = (t) => {
      if (stopped) return;
      const max = el.scrollWidth - el.clientWidth;
      if (visible && max > 4 && t > pausedUntil && t - seenAt > 1800) {
        pos += speed;
        if (pos >= max) { pos = 0; pausedUntil = t + 1600; el.scrollTo({ left: 0, behavior: 'smooth' }); last = 0; }
        else { el.scrollLeft = pos; last = el.scrollLeft; }
      } else if (t <= pausedUntil) last = el.scrollLeft; // during our own smooth rewind
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const opts = { passive: true };
    el.addEventListener('touchstart', stop, opts); el.addEventListener('pointerdown', stop); el.addEventListener('wheel', stop, opts);
    el.addEventListener('scroll', onScroll, opts);
    return () => {
      cancelAnimationFrame(raf); io.disconnect();
      el.removeEventListener('touchstart', stop); el.removeEventListener('pointerdown', stop); el.removeEventListener('wheel', stop); el.removeEventListener('scroll', onScroll);
    };
  }, [speed]);
  return <Tag ref={ref} className={className} {...rest}>{children}</Tag>;
}
