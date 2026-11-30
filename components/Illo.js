'use client';
import { useId } from 'react';
import { ILLOS } from '@/lib/illustrations';

// One "life at Mulki Surf Brothers" illustration in its own colours. Knock-out lines are cut through with a
// mask, so it sits cleanly on any background. Decorative by default (pass `title` when it carries meaning).
export default function Illo({ name, size, className = '', title }) {
  const id = useId().replace(/:/g, '');
  const it = ILLOS[name];
  if (!it) return null;
  const [c1, c2, c3] = it.c;
  return (
    <svg className={`illo illo-${name} ${className}`} viewBox="-4 -4 108 108" width={size} height={size}
      style={{ '--c1': c1, '--c2': c2, '--c3': c3 }} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true}>
      {title && <title>{title}</title>}
      <mask id={`m${id}`} maskUnits="userSpaceOnUse" x="-4" y="-4" width="108" height="108">
        <rect x="-4" y="-4" width="108" height="108" fill="#fff" />
        <g className="illo-cut" dangerouslySetInnerHTML={{ __html: it.m }} />
      </mask>
      <g mask={`url(#m${id})`} className="illo-art" dangerouslySetInnerHTML={{ __html: it.m }} />
    </svg>
  );
}
