'use client';
import Wavy from './Wavy';
import { useState } from 'react';
import { GALLERY } from '@/lib/site';

const FILTERS = [['all', 'All'], ['surf', 'Surf'], ['stay', 'Stay'], ['river', 'River'], ['food', 'Food'], ['life', 'Life']];

// exclude: photos already shown on the page. limit: how many show under 'All'.
export default function GalleryGrid({ exclude = [], limit = 0 }) {
  const [f, setF] = useState('all');
  const list = GALLERY.filter((g) => !exclude.includes(g.src));
  let shown = 0;
  return (
    <>
      <div className="gallery-filter" role="group" aria-label="Filter photos" style={{ marginTop: '3rem' }}>
        {FILTERS.map(([k, l]) => <button key={k} type="button" aria-pressed={f === k} onClick={() => setF(k)}>{l}</button>)}
      </div>
      <div className="gallery-grid">
        {list.map((g) => {
          const hide = f === 'all' ? (limit > 0 && ++shown > limit) : g.cat !== f;
          return (
          <figure key={g.src} hidden={hide}>
            <img src={g.src} alt={g.alt} loading="lazy" />
            <Wavy as="figcaption">{g.caption}</Wavy>
          </figure>
          );
        })}
      </div>
    </>
  );
}
