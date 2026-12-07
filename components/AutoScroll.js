'use client';
import { useEffect, useRef } from 'react';

// Horizontal row that drifts on its own on phones (or whenever it overflows) and loops back to
// the start. The moment someone touches, swipes or wheels it, the drift stops for good, so the
// row stays on the card they chose instead of jumping back.
export default function AutoScroll({ children, className = '', speed = 0.35, as: Tag = 'div', ...rest }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf, visible = false, pos = el.scrollLeft, last = el.scrollLeft, pausedUntil = 0, stopped = false;
    const stop = () => { stopped = true; cancelAnimationFrame(raf); el.classList.add('as-user'); };
    // a scroll we didn't make ourselves (swipe, momentum, keyboard, scrollbar) hands control to the user
    const onScroll = () => { if (!stopped && Math.abs(el.scrollLeft - last) > 3) stop(); };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.2 });
    io.observe(el);
    const tick = (t) => {
      if (stopped) return;
      const max = el.scrollWidth - el.clientWidth;
      if (visible && max > 4 && t > pausedUntil) {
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
