'use client';
import { ILLOS } from '@/lib/illustrations';

// One lifestyle illustration in its own colours, in the Mulki mural style: colour fills outlined in
// charcoal paint, painted details in the same paint (inspired by Shree Varahi Art, Hejamadi).
export default function Illo({ name, size, className = '', title }) {
  const it = ILLOS[name]; if (!it) return null;
  const [c1, c2, c3] = it.c;
  return (
    <svg className={`illo illo-${name} ${className}`} viewBox="-4 -4 108 108" width={size} height={size}
      style={{ '--c1': c1, '--c2': c2, '--c3': c3 }} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true}>
      {title && <title>{title}</title>}
      <g className="illo-art" dangerouslySetInnerHTML={{ __html: it.m }} />
    </svg>
  );
}
