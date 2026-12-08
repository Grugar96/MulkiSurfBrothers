import { INSTAGRAM, INSTAGRAM_HANDLE, GALLERY, YOUTUBE_URL, SURF_REPORT_URL } from '@/lib/site';
import Wavy from './Wavy';

// "Follow along": latest Instagram posts and YouTube videos. ig / yt come from lib/feeds.js on the server.
// Until the Instagram feed is connected, the grid shows our own photos and links to the profile.
export default function SocialFeed({ ig, yt }) {
  const tiles = ig || GALLERY.slice(0, 6).map((g) => ({ url: INSTAGRAM, img: g.src, caption: g.alt }));
  return (
    <section className="section social" aria-labelledby="social-title">
      <div className="wrap">
        <div className="social-head">
          <div>
            <Wavy as="p" className="label eyebrow">follow along</Wavy>
            <h2 id="social-title" style={{ fontSize: 'var(--fs-h2)' }}>Today at Surf Brothers</h2>
            <p className="surf-today"><a href={SURF_REPORT_URL} target="_blank" rel="noopener">How are the waves today? See the Mulki surf report on Surfline <span aria-hidden="true">↗</span></a></p>
          </div>
          <div className="social-btns">
            <a className="btn btn-secondary" href={INSTAGRAM} target="_blank" rel="noopener">Instagram {INSTAGRAM_HANDLE}</a>
            {(yt?.channel || YOUTUBE_URL) && <a className="btn btn-secondary" href={yt?.channel || YOUTUBE_URL} target="_blank" rel="noopener">YouTube</a>}
          </div>
        </div>
        <ul className="ig-grid">
          {tiles.map((p, k) => (
            <li key={k}><a href={p.url} target="_blank" rel="noopener" aria-label={p.caption || 'Instagram post'}>
              <img src={p.img} alt="" loading="lazy" />{p.video && <span className="ig-play" aria-hidden="true" />}
            </a></li>
          ))}
        </ul>
        {yt?.videos?.length > 0 && (
          <ul className="yt-row">
            {yt.videos.map((v) => (
              <li key={v.id}><a href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener">
                <span className="yt-thumb"><img src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`} alt="" loading="lazy" /><span className="yt-play" aria-hidden="true" /></span>
                <span className="yt-title">{v.title}</span>
              </a></li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
