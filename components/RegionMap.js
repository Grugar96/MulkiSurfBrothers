'use client';
import { useEffect, useRef, useState } from 'react';
import { EXPLORE, EXPLORE_CATS, GUEST_MAP_URL } from '@/lib/site';
import AutoScroll from './AutoScroll';
import Illo from './Illo';

// The coast from Mangaluru to Udupi (and a bit beyond), drawn from real coordinates.
// Every dot is a place from EXPLORE; tap one to bring its card into view, or filter by kind.
const HOME = { lat: 13.0855, lng: 74.7925 };
const S = 416; // map units per degree of latitude
const px = (lat, lng) => [((lng - 74.6) * 0.974 * S), ((13.74 - lat) * S)];
const COAST = [[13.74, 74.625], [13.7, 74.64], [13.6, 74.655], [13.5, 74.672], [13.4, 74.688], [13.355, 74.7], [13.3, 74.715], [13.22, 74.74], [13.14, 74.764], [13.1, 74.771], [13.066, 74.775], [12.99, 74.782], [12.94, 74.8], [12.89, 74.814], [12.85, 74.83], [12.79, 74.852], [12.76, 74.862]];
const coastPts = COAST.map(([a, b]) => px(a, b));
const coastD = 'M' + coastPts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L');
const seaD = `M0 0 L${coastPts[0][0].toFixed(1)} 0 L` + coastPts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L') + ` L${coastPts.at(-1)[0].toFixed(1)} 408 L0 408Z`;
const TOWNS = [['Udupi', 13.34, 74.755, 30, -4], ['Manipal', 13.355, 74.786, 24, 15], ['Mangaluru', 12.87, 74.85, 10, 4], ['Karkala', 13.213, 74.993, 8, 14], ['Moodbidri', 13.072, 74.996, 8, 14], ['Kundapura side', 13.63, 74.69, 8, 4]];
const KM = S / 111; // map units per km
const [hx, hy] = px(HOME.lat, HOME.lng);
// Restaurants: open the exact listing (our own link, else a name search), since a pin estimate could send guests to the wrong door.
const placeLink = (p) => p.url || (p.cat === 'food' && p.q ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.q)}` : `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`);
const DIR = { north: 'Udupi side', south: 'Mangaluru side', inland: 'Inland', here: 'Next door' };

export default function RegionMap({ photos = null }) {
  const [cat, setCat] = useState('all');
  const [sel, setSel] = useState(null); // chosen on the map: scroll its card into view
  const [hot, setHot] = useState(null); // hovered card: just light up its dot
  const wrap = useRef(null);
  const list = EXPLORE.filter((p) => cat === 'all' || p.cat === cat);
  useEffect(() => {
    const row = wrap.current?.querySelector('.explore-row');
    if (!sel || !row) return;
    const card = row.querySelector(`[data-place="${CSS.escape(sel)}"]`);
    if (card) row.scrollTo({ left: card.offsetLeft - row.offsetLeft - 8, behavior: 'smooth' });
  }, [sel]);
  const pick = (name) => { setSel(name); const p = EXPLORE.find((e) => e.name === name); if (p && cat !== 'all' && p.cat !== cat) setCat('all'); };
  return (
    <div className="wrap explore">
      <div className="explore-head">
        <div>
          <h3>From Mangaluru to Udupi: places for a rest day</h3>
          <p className="muted explore-sub">{EXPLORE.length} places within about 80 km of us. Tap a dot or a card for directions.</p>
        </div>
        {GUEST_MAP_URL && <a className="btn btn-secondary" href={GUEST_MAP_URL} target="_blank" rel="noopener">Open our map in Google Maps</a>}
      </div>
      <div className="explore-chips" role="group" aria-label="Filter places">
        {EXPLORE_CATS.map(([k, label]) => (
          <button key={k} type="button" aria-pressed={cat === k} className={`ec-${k}`} onClick={() => { setCat(k); setSel(null); }}>
            {label}{k !== 'all' && <span>{EXPLORE.filter((p) => p.cat === k).length}</span>}
          </button>
        ))}
      </div>
      <div className="explore-grid">
        <figure className="region-map" aria-label="Map of the coast from Mangaluru to Udupi">
          <svg viewBox="0 0 300 408" role="group">
            <rect width="300" height="408" fill="#F5F3EC" />
            <path d={seaD} fill="#3B96B5" opacity=".9" />
            <path d={coastD} fill="none" stroke="#D8B991" strokeWidth="5" strokeLinejoin="round" />
            <g fill="none" stroke="#1F6F8B" strokeDasharray="3 5" opacity=".45">
              <circle cx={hx} cy={hy} r={25 * KM} /><circle cx={hx} cy={hy} r={50 * KM} />
            </g>
            <text className="rm-ring" x={hx + 25 * KM * 0.71 + 3} y={hy - 25 * KM * 0.71}>25 km</text>
            <text className="rm-ring" x={hx + 50 * KM * 0.71 + 3} y={hy - 50 * KM * 0.71}>50 km</text>
            <text className="map-hand rm-sea" x="22" y="240" transform="rotate(-80 22 240)">Arabian Sea</text>
            {TOWNS.map(([t, la, lo, dx, dy]) => { const [x, y] = px(la, lo); return <text key={t} className="rm-town" x={x + dx} y={y + dy}>{t}</text>; })}
            {EXPLORE.map((p) => {
              const [x, y] = px(p.lat, p.lng); const on = cat === 'all' || p.cat === cat;
              return (
                <g key={p.name} className={`rm-dot c-${p.cat}${on ? '' : ' off'}${sel === p.name || hot === p.name ? ' sel' : ''}`} tabIndex={on ? 0 : -1} role="button" aria-label={`${p.name}, ${p.d}`}
                  onClick={() => pick(p.name)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(p.name); } }}>
                  <circle className="hit" cx={x} cy={y} r="10" />
                  <circle className="dot" cx={x} cy={y} r={sel === p.name || hot === p.name ? 6.5 : 4.5} />
                </g>
              );
            })}
            <g className="rm-home" transform={`translate(${hx} ${hy})`}>
              <circle r="11" /><g transform="translate(-9 -9)"><Illo name="camp" size={18} /></g>
              <text x="15" y="4">Surf Brothers</text>
            </g>
            <g className="map-north" transform="translate(276 30)"><path d="M0 -14l5 12h-10z" /><text y="10" textAnchor="middle">N</text></g>
          </svg>
          <figcaption className="muted">Dots are approximate. Drive times are rough, by road.</figcaption>
        </figure>
        <div className="explore-cards" ref={wrap}>
        <AutoScroll className="explore-row" speed={0.25} key={cat}>
            {list.map((p) => (
              <article className={`explore-card c-${p.cat}${sel === p.name ? ' sel' : ''}`} key={p.name} data-place={p.name} onMouseEnter={() => setHot(p.name)} onMouseLeave={() => setHot(null)}>
                {photos?.[p.name] ? (
                  <figure className="explore-photo">
                    <img src={photos[p.name].src} alt={p.name} loading="lazy" referrerPolicy="no-referrer" />
                    <figcaption>{photos[p.name].by ? <>Photo: {photos[p.name].byUrl ? <a href={photos[p.name].byUrl} target="_blank" rel="noopener">{photos[p.name].by}</a> : photos[p.name].by} · </> : null}Google Maps</figcaption>
                  </figure>
                ) : <Illo name={p.i} size={64} />}
                <p className="explore-d">{p.d} · {p.km} km · {DIR[p.dir]}</p>
                <h4>{p.name}</h4>
                <p>{p.text}</p>
                <a href={placeLink(p)} target="_blank" rel="noopener">Directions <span aria-hidden="true">→</span></a>
              </article>
            ))}
        </AutoScroll>
        </div>
      </div>
    </div>
  );
}
