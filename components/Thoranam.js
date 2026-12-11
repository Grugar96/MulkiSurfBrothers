// Opening: a thoranam of tender coconut leaves, the welcome hung over doorways on this coast, parts like a
// curtain on the first page of a visit. Pure CSS, so it never waits on JavaScript; the inline script in the
// layout hides it on later pages in the same visit. Skipped for anyone who prefers reduced motion.
export default function Thoranam() {
  return (
    <div className="thoranam" aria-hidden="true">
      <div className="tr-half tr-l" />
      <div className="tr-half tr-r" />
      <div className="tr-top" />
      <p className="tr-word"><span><i>welcome to Mulki</i></span></p>
    </div>
  );
}

export const THORANAM_SCRIPT = "try{if(sessionStorage.getItem('sb-tr'))document.documentElement.classList.add('tr-seen');else sessionStorage.setItem('sb-tr','1')}catch(e){}";
