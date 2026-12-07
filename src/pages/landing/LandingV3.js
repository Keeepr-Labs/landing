import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import './landing.css';

/*
 * The new getkeeep.com landing (narrative v3, Nov 2026).
 *
 * Every product visual is drawn from the app's own canon: the Keeep design
 * tokens (Keeep-mobile .ds/tokens.json), the chat bubble contract
 * (ConvoMessage: white on grey200, own = primaryLightest, r12, no tail), the
 * holographic GoalPlaque (assets/goalBadge/source/plaque.html), the Your round
 * pacer, the round leaderboard and the shared-workout card. Group names come
 * from the app's suggestion list (screens/onboardingC6/groupNameSuggestions.ts).
 */

const PUB = process.env.PUBLIC_URL || '';
const asset = (p) => `${PUB}/home/${p}`;
const APP_STORE_URL = 'https://apps.apple.com/app/id6471142186';

/* Sender-name colours: the app's avatar palette (utils/userColorUtils). */
const NAME = {
  bea: '#0B8A5E', tom: '#D94B2B', kim: '#2B7DB5', ria: '#16A085', sam: '#9B4DCA',
  dev: '#E67E22', ana: '#2874A6', leo: '#C0392B', rui: '#1E8449', dad: '#6C3483', mia: '#16A085',
};

const PACE = {
  g: { color: '#66EBB1', dot: '🟢', title: 'You’re on pace' },
  y: { color: '#FFD562', dot: '🟡', title: 'Getting tight on time' },
  o: { color: '#FE6B00', dot: '🚨', title: 'No room for error' },
};

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Choreography: when an element starts, in ms after its container comes into
   view. Gaps shrink down a group, so it reads as a wave, not a queue. */
const at = (ms, more) => ({ '--at': `${ms}ms`, ...more });

function useMedia(query) {
  const get = () => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(query).matches : false);
  const [match, setMatch] = useState(get);
  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mq = window.matchMedia(query);
    const on = () => setMatch(mq.matches);
    on();
    mq.addEventListener ? mq.addEventListener('change', on) : mq.addListener(on);
    return () => (mq.removeEventListener ? mq.removeEventListener('change', on) : mq.removeListener(on));
  }, [query]);
  return match;
}

/* ------------------------------------------------------------------ pieces */

function AppleLogo() {
  return (
    <svg viewBox="0 0 384 512" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"
      />
    </svg>
  );
}

function AppStoreBadge({ className = '' }) {
  return (
    <a className={`kp-badge ${className}`} href={APP_STORE_URL} target="_blank" rel="noopener noreferrer">
      <AppleLogo />
      <span className="kp-badge-t">
        <small>Download on the</small>
        <b>App Store</b>
      </span>
    </a>
  );
}

/* The status bar from the App Store screens (Design Lab ASCsb). */
function StatusBar({ time = '9:41' }) {
  return (
    <div className="kp-sb">
      <span>{time}</span>
      <span className="kp-sb-ic">
        <svg width="18" height="12" viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="5.5" width="3" height="6.5" rx="1" /><rect x="10" y="3" width="3" height="9" rx="1" /><rect x="15" y="0" width="3" height="12" rx="1" /></svg>
        <svg width="17" height="12" viewBox="0 0 17 12"><path d="M8.5 2.3c2.3 0 4.4.9 6 2.4l1.2-1.2A10.1 10.1 0 0 0 8.5.6 10.1 10.1 0 0 0 1.3 3.5l1.2 1.2a8.4 8.4 0 0 1 6-2.4Zm0 3.4c1.4 0 2.6.5 3.6 1.4l1.2-1.2a6.8 6.8 0 0 0-9.6 0l1.2 1.2c1-.9 2.2-1.4 3.6-1.4Zm0 3.4c.5 0 1 .2 1.3.5L8.5 11 7.2 9.6c.3-.3.8-.5 1.3-.5Z" /></svg>
        <svg width="27" height="13" viewBox="0 0 27 13"><rect x=".5" y=".5" width="23" height="12" rx="3.8" fill="none" stroke="currentColor" strokeOpacity=".4" /><rect x="2" y="2" width="20" height="9" rx="2.4" /><path d="M25 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2Z" fillOpacity=".4" /></svg>
      </span>
    </div>
  );
}

function PaceDot({ pace = 'g' }) {
  return <i className="kp-pdot" style={{ background: PACE[pace].color }} />;
}

/* The device from the app's App Store screens (Design Lab ASCDev): metal rim,
   black bezel and side buttons around a 393 x 852 screen. Its width is --pw
   (a px count, set where it's used); every other size is a share of it, so it
   keeps a phone's proportions at any size. */
function Device({ className = '', style, children }) {
  return (
    <div className={`kp-dev ${className}`} style={style}>
      <i className="kp-dev-btn is-l1" />
      <i className="kp-dev-btn is-l2" />
      <i className="kp-dev-btn is-l3" />
      <i className="kp-dev-btn is-r" />
      <div className="kp-dev-body" />
      <div className="kp-dev-screen">
        <div className="kp-dev-render">{children}</div>
      </div>
    </div>
  );
}

/* The group chat as the app draws it (ChannelScreen, the App Store screens'
   ASCmini): the purple frame with the white swirl where the app puts it, the
   group name over its round, then the grey200 list. Sizes are the app's, in
   points; the device scales the whole screen. */
function ChatScreen({ title, round = 'Round 1 · 9 days left', time, widget = null, widgetOpen = false, listRef, msgsRef, children }) {
  return (
    <div className="kp-scr">
      <img className="kp-scr-swirl" src={asset('img/chat-swirl.webp')} alt="" width="1300" height="1230" loading="lazy" />
      <StatusBar time={time} />
      <span className="kp-scr-island" />
      <div className="kp-scr-head">
        <b>{title}</b>
        <span>{round}</span>
      </div>
      {widget ? (
        <div className={`kp-hwidget ${widgetOpen ? 'is-open' : ''}`}>
          <div>{widget}</div>
        </div>
      ) : null}
      <div className="kp-scr-list" ref={listRef}>
        <div className="kp-scr-msgs" ref={msgsRef}>{children}</div>
      </div>
      <span className="kp-scr-home" />
    </div>
  );
}

/* ConvoMessage: white on grey200, yours primaryLightest, r12, no tail. */
function Bub({ who, me, children, className = '', style }) {
  return (
    <div className={`kp-bub ${me ? 'is-me' : ''} ${className}`} style={style}>
      <span className="kp-who" style={me ? undefined : { color: NAME[(who || '').toLowerCase()] || '#6B6779' }}>
        {me ? 'You' : who}
      </span>
      <p>{children}</p>
    </div>
  );
}

const Sep = ({ children }) => <span className="kp-day">{children}</span>;

function Check() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="6" fill="#66EBB1" /><path d="M3.4 6.2 5.2 8l3.4-3.6" stroke="#0C3B27" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
  );
}

/* NewWorkoutMessage, laid out as the app draws it: the photo (or the shared
   screenshot, or a map) under a flat .45 overlay; the top bar (NEW WORKOUT,
   who, "on: date"; the count over "workouts / completed"); a spacer; then the
   Device Data badge over two columns (Source and Type, Duration); then the
   message bar, always drawn. Square at minimum; it grows for longer text. */
function WorkoutCard({ who = 'Kim', date = 'Dec 4', count = '8/12', source, duration, type, caption, reactions, map = true, shot, light = false, compact = false, className = '' }) {
  const bg = shot || (map ? 'img/run-route.webp' : 'img/pattern.webp');
  return (
    <div className={`kp-wcard ${compact ? 'is-compact' : ''} ${shot || map ? 'is-map' : 'is-pattern'} ${shot ? 'is-shot' : ''} ${light ? 'is-light' : ''} ${className}`}>
      <img className="kp-wcard-bg" src={asset(bg)} alt="" loading={shot ? undefined : 'lazy'} />
      <div className="kp-wcard-shade" />
      <div className="kp-wcard-in">
        <div className="kp-wcard-top">
          <div>
            <span className="kp-wcard-over">New workout</span>
            <b className="kp-wcard-who">{who}</b>
            <span className="kp-wcard-date">on: {date}</span>
          </div>
          <div className="kp-wcard-count">
            <b>{count}</b>
            <span>workouts</span>
            <span>completed</span>
          </div>
        </div>
        <div className="kp-wcard-data">
          <span className="kp-devdata"><Check />Device Data</span>
          <dl className="kp-wcard-grid">
            <div className="kp-wcard-col">
              {source ? <div><dt>Source</dt><dd>{source}</dd></div> : null}
              <div className="kp-wcard-type"><dt>Type</dt><dd>{type}</dd></div>
            </div>
            <div className="kp-wcard-col">
              <div><dt>Duration</dt><dd>{duration}</dd></div>
            </div>
          </dl>
        </div>
      </div>
      <p className="kp-wcard-cap">{caption || '\u00a0'}</p>
      {reactions ? <span className="kp-react">{reactions}</span> : null}
    </div>
  );
}

/* GoalPlaque. The material (enamel, two foils, glare, keyline) is the app's
   plaque.html, verbatim. The tilt follows the pointer; with no pointer it
   drifts for a few seconds after coming into view, then settles flat, so
   nothing keeps moving on its own (WCAG 2.2.2). */
/* With no name it reads "I commit to": on the site we don't know who's reading. */
/* `back` gives it a reverse, drawn inside the same frame and foil; the front
   keeps its space while hidden, so the plaque never changes size when it
   turns (the app's GoalPlaque). The turn itself is the caller's. */
const Plaque = React.forwardRef(function Plaque({ name = null, n = 12, by = '31 December', back = null, showBack = false, className = '', style }, ref) {
  return (
    <div className={`kp-plq ${back && showBack ? 'is-back' : ''} ${className}`} ref={ref} style={style}>
      <div className="kp-plq-bevel">
        <div className="kp-plq-frame">
          <span className="kp-plq-f1" />
          <span className="kp-plq-f2" />
          <span className="kp-plq-gl" />
          {back ? <div className="kp-plq-back">{back}</div> : null}
          <div className="kp-plq-text">
            <p className="kp-plq-oath">
              {name ? <>I, <b>{name}</b>, commit{' '}to</> : 'I commit to'}
            </p>
            <p className="kp-plq-num">{n}</p>
            <p className="kp-plq-unit">Total workouts</p>
            <p className="kp-plq-by"><span>by </span>{by}</p>
          </div>
        </div>
      </div>
    </div>
  );
});

/* The back of the plaque: the round's rules, as the app's C6RulesRows draws
   them, with the "balanced" picks from What counts. */
const RULES = [
  { e: '🔥🔥🔥', label: 'High intensity', v: '35+ min' },
  { e: '🔥', label: 'Mid to low intensity', v: '60+ min' },
  { e: '👟', label: 'Daily step count', v: '10,000+' },
];
function PlaqueRules() {
  return (
    <>
      <p className="kp-rules-round">Round 1</p>
      <p className="kp-rules-head">What counts for me</p>
      <i className="kp-rules-line" />
      <ul className="kp-rules">
        {RULES.map((r) => (
          <li key={r.label}>
            <span className="kp-rules-e"><E>{r.e}</E></span>
            <span className="kp-rules-l">{r.label}</span>
            <b>{r.v}</b>
          </li>
        ))}
      </ul>
    </>
  );
}

/* Turns a plaque over the way the app's plan reveal does: two half-turns
   rather than a two-faced card. Out accelerates to edge-on, the faces swap
   there (a frame nobody can see), in decelerates onto square. A change of
   mind mid-turn waits for the turn to land. With reduced motion the face
   just changes. Returns the face to draw. */
const TURN_HALF_MS = 260;
function useTurn(ref, want) {
  const [face, setFace] = useState(want);
  const st = useRef({ showing: want, want, busy: false, timers: [] });
  const go = useRef(null);
  go.current = () => {
    const s = st.current;
    const el = ref.current;
    if (s.busy || s.want === s.showing) return;
    const to = s.want;
    if (!el || prefersReducedMotion()) {
      s.showing = to;
      setFace(to);
      return;
    }
    s.busy = true;
    el.style.transition = `transform ${TURN_HALF_MS}ms cubic-bezier(0.55, 0, 0.85, 0.5)`;
    el.style.transform = 'rotateY(-90deg)';
    s.timers.push(setTimeout(() => {
      s.showing = to;
      setFace(to);
      // from the far edge-on pose back to square; the jump from -90 to 90 is invisible
      el.style.transition = 'none';
      el.style.transform = 'rotateY(90deg)';
      void el.offsetWidth;
      el.style.transition = `transform ${TURN_HALF_MS}ms cubic-bezier(0.16, 0.84, 0.34, 1)`;
      el.style.transform = 'rotateY(0deg)';
      s.timers.push(setTimeout(() => {
        s.busy = false;
        go.current();
      }, TURN_HALF_MS));
    }, TURN_HALF_MS));
  };
  useEffect(() => {
    st.current.want = want;
    go.current();
  }, [want]);
  useEffect(() => {
    const s = st.current;
    return () => s.timers.forEach(clearTimeout);
  }, []);
  return face;
}

const DRIFT_S = 4.5;

function useHolo(plaqueRef, areaRef, on = true) {
  useEffect(() => {
    const el = plaqueRef.current;
    const area = areaRef.current;
    if (!el || !area) return undefined;
    const hold = () => {
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
    };
    if (!on || prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
      hold();
      return undefined;
    }
    let raf = 0;
    let visible = false;
    let pointer = null;
    const cur = { x: 0, y: 0 };
    let t0 = performance.now();
    let last = t0;
    let seen = false;
    const onMove = (e) => {
      const r = area.getBoundingClientRect();
      pointer = {
        x: Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1)),
        y: Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1)),
      };
      wake();
    };
    const onLeave = () => { pointer = null; };
    const wake = () => {
      if (!visible) return;
      cancelAnimationFrame(raf);
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const frame = (now) => {
      const dt = Math.min(64, now - last);
      last = now;
      const t = (now - t0) / 1000;
      // Drift fades out over DRIFT_S seconds, then the plaque rests flat.
      const fade = Math.max(0, 1 - t / DRIFT_S);
      const drift = { x: Math.sin(0.62 * t) * 0.55 * fade, y: Math.cos(0.44 * t) * 0.34 * fade };
      const target = pointer || drift;
      const k = 1 - Math.pow(1 - 0.09, dt / 16.67);
      cur.x += (target.x - cur.x) * k;
      cur.y += (target.y - cur.y) * k;
      const m = Math.min(1, Math.hypot(cur.x, cur.y));
      const s = el.style;
      s.setProperty('--rx', `${(-7 * cur.y).toFixed(2)}deg`);
      s.setProperty('--ry', `${(9 * cur.x).toFixed(2)}deg`);
      s.setProperty('--l1x', `${(50 + cur.x * 16).toFixed(1)}%`);
      s.setProperty('--l1y', `${(50 + cur.y * 11).toFixed(1)}%`);
      s.setProperty('--l2x', `${(50 - cur.x * 16).toFixed(1)}%`);
      s.setProperty('--l2y', `${(50 - cur.y * 11).toFixed(1)}%`);
      s.setProperty('--hgx', `${(50 + cur.x * 40).toFixed(1)}%`);
      s.setProperty('--hgy', `${(50 + cur.y * 30).toFixed(1)}%`);
      s.setProperty('--l1o', (0.26 + 0.12 * m).toFixed(3));
      s.setProperty('--l2o', (0.14 + 0.05 * m).toFixed(3));
      s.setProperty('--hgo', (0.3 + 0.04 * m).toFixed(3));
      const resting = !pointer && fade === 0 && Math.abs(cur.x) < 0.002 && Math.abs(cur.y) < 0.002;
      if (visible && !resting) raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) {
        last = performance.now();
        if (!seen) { seen = true; t0 = last; }
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(area);
    area.addEventListener('pointermove', onMove);
    area.addEventListener('pointerleave', onLeave);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      area.removeEventListener('pointermove', onMove);
      area.removeEventListener('pointerleave', onLeave);
    };
  }, [plaqueRef, areaRef, on]);
}

/* Your round: the half circle, the count and the pace tip. */
function Arc({ frac, color, size = 160 }) {
  const r = 66;
  const len = Math.PI * r;
  const a = Math.PI - Math.PI * frac;
  const kx = 80 + r * Math.cos(a);
  const ky = 80 - r * Math.sin(a);
  return (
    <svg className="kp-arc" width={size} height={size * 0.575} viewBox="0 0 160 92" aria-hidden="true">
      <path d="M14 80 A66 66 0 0 1 146 80" fill="none" stroke="rgba(162,145,230,.38)" strokeWidth="12" strokeLinecap="round" />
      {frac > 0 ? (
        <>
          <path d="M14 80 A66 66 0 0 1 146 80" fill="none" stroke={color} strokeWidth="12" strokeLinecap="round" strokeDasharray={`${len * frac} ${len}`} className="kp-arc-fill" style={{ '--len': len, '--fill': len * frac }} />
          <circle cx={kx} cy={ky} r="3.2" fill="#fff" className="kp-arc-knob" />
        </>
      ) : null}
    </svg>
  );
}

function PaceCard({ done = 7, total = 12, days = '12 days left', pace = 'g', tip, label = 'Your round', className = '', style }) {
  const p = PACE[pace];
  return (
    <div className={`kp-pace pace-${pace} ${className}`} style={style}>
      <div className="kp-pace-top">
        <span className="kp-over">{label}</span>
        <span className="kp-chip">⏰ {days}</span>
      </div>
      <div className="kp-pace-arc">
        <Arc frac={done / total} color={p.color} />
        <div className="kp-pace-n">
          <b>{done}</b><span> / {total}</span>
          <small>Workouts</small>
        </div>
      </div>
      <div className="kp-tip">
        <b><span className="kp-e">{p.dot}</span> {p.title}</b>
        <p>{tip}</p>
      </div>
    </div>
  );
}

const BOARD = [
  { n: 'Sam', host: true, d: 10, pace: 'g' },
  { n: 'Ria', d: 9, pace: 'g' },
  { n: 'You', d: 8, pace: 'g', you: true },
  { n: 'Kim', d: 5, pace: 'y' },
  { n: 'Bo', d: 3, pace: 'o' },
];

function Leaderboard({ total = 12, className = '' }) {
  return (
    <div className={`kp-lb ${className}`}>
      <p className="kp-over">In this chat</p>
      <ol>
        {BOARD.map((r) => (
          <li key={r.n} className={`kp-lb-r ${r.you ? 'is-you' : ''}`} style={{ '--pc': PACE[r.pace].color, '--w': `${(r.d / total) * 100}%` }}>
            <PaceDot pace={r.pace} />
            <span className="kp-lb-n">{r.n}{r.host ? <i> (host)</i> : null}</span>
            <span className="kp-lb-bar"><i /></span>
            <b>{r.d}/{total}</b>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* Fits a fixed-size illustration into its column: scales it down, never up. */
function Stage({ w, h, label, className = '', children, innerRef }) {
  const outer = useRef(null);
  const [k, setK] = useState(1);
  useEffect(() => {
    const el = outer.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(([entry]) => {
      const next = Math.min(1, entry.contentRect.width / w);
      setK((prev) => (Math.abs(prev - next) > 0.001 ? next : prev));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [w]);
  return (
    <div className={`kp-stage ${className}`} ref={outer} style={{ height: h * k }} role="img" aria-label={label}>
      <div className="kp-stage-in" ref={innerRef} style={{ width: w, height: h, transform: `translateX(-50%) scale(${k})` }} aria-hidden="true">
        {children}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ sections */

function Nav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return (
    <nav className={`kp-nav ${scrolled ? 'is-scrolled' : ''}`} aria-label="Main">
      <div className="kp-wrap kp-nav-in">
        <span aria-hidden="true" />
        <a className="kp-logo" href="#top" aria-label="Keeep, back to top">
          <img src={`${PUB}/images/LogoWhite.svg`} alt="Keeep" width="128" height="44" />
        </a>
        <a className="kp-nav-cta" href={APP_STORE_URL} target="_blank" rel="noopener noreferrer">Get the app</a>
      </div>
    </nav>
  );
}

const E = ({ children }) => <span className="kp-e">{children}</span>;

/* An auto-advancing index that holds still for reduced motion, when the tab
   is hidden and while its element is off screen. */
function useAutoplay(count, ms, ref) {
  const [i, setI] = useState(0);
  // how long this slide stays: a number, or one per slide
  const wait = typeof ms === 'function' ? ms(i) : ms;
  const [paused] = useState(prefersReducedMotion);
  const [seen, setSeen] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  useEffect(() => {
    if (paused || !seen || count < 2) return undefined;
    let t;
    // a hidden tab holds the current slide and checks back shortly
    const tick = () => {
      if (document.hidden) { t = setTimeout(tick, 500); return; }
      setI((v) => (v + 1) % count);
    };
    t = setTimeout(tick, wait);
    return () => clearTimeout(t);
  }, [i, paused, seen, count, wait]);
  return { i, running: !paused && seen };
}

/* The hero is one group chat over the photos. Each photo is a workout
   someone just shared: their workout card lands in the thread, the
   leaderboard above it updates (the poster's count goes up, and their row
   climbs when it passes someone), and then the group talks about it: the
   reactions on the card tick up one at a time, between replies. Nobody plans
   a session here; they talk about what someone did. The board ranks the way
   the app's does (GroupProgress): pace first (everyone's round is 12 workouts
   with 9 days left), then workouts done, and on a tie the latest post goes
   first. It leans on pace: you and two others in the green, two in the
   yellow, one in the red, and the red one posts too. Reactions are the app's
   five (REACTION_TYPES), shown in its order with their total. The six photos
   are the ones Fernando picked on Nov 30, the ride first and the run second
   (Dec 1), with every brand painted out (the gym's wall banner, the patch on
   the runner's cap, the label on the rider's helmet, the print and logo on
   the climber's clothes). The ride and the run carry their workout app's
   screenshot, from the demo accounts' images (Keeepr-Labs/demo-assets),
   cropped clear of names; their duration is the screenshot's, and their
   source is that app's, as the demo accounts' cards have it (Strava, Nike
   Run Club). The others come from an Apple Watch. x/y is the focus point
   kept in tighter crops; `light` marks a white screenshot, which needs a
   darker shade; `ms` is how long the photo stays; each chat entry lands `at`
   ms after the photo comes in. */
const HERO_GOAL = 12;
const HERO_DAYS = 9;
/* when, after a photo comes in, its workout lands and the board moves; the
   first photo waits a little longer for the page to come in */
const HERO_AT = { card: 300, board: 1500, first: 900 };
const REACT = { fire: '🔥', fist: '👊', clap: '👏', muscle: '💪', like: '👍' };

export const HERO = {
  // the board before the first post
  board: [
    { n: 'Ria', d: 9 }, { n: 'You', d: 8 }, { n: 'Mia', d: 8 },
    { n: 'Leo', d: 7 }, { n: 'Bea', d: 6 }, { n: 'Kim', d: 4 },
  ],
  slides: [
    {
      key: 'ride-forest', alt: 'Two friends riding road bikes side by side down a sunny forest road, seen from behind', x: 50, y: 35, ms: 8600,
      post: { who: 'Leo', date: 'Dec 6', source: 'Strava', duration: '1h 15m', type: 'Cycling', shot: 'img/wk-ride.webp', caption: 'Early Sunday ride' },
      chat: [
        { at: 900, react: 'fire' },
        { at: 2300, me: true, text: <>Huge ride <E>🔥</E></>, time: '11:02' },
        { at: 2700, react: 'fist' },
        { at: 3500, react: 'fire' },
        { at: 4200, who: 'Ria', text: 'Where did you go? I’m joining the next one', time: '11:04' },
        { at: 5700, who: 'Leo', text: <>Out to the coast and back <E>🌊</E></>, time: '11:06' },
        { at: 6400, react: 'clap' },
      ],
    },
    {
      key: 'run-rain', alt: 'A woman and a man laughing as they run in the rain on a hilltop road', x: 50, y: 30, ms: 6600,
      post: { who: 'Bea', date: 'Dec 6', source: 'Nike Run Club', duration: '41 min', type: 'Running', shot: 'img/wk-run.webp', light: true, caption: <>Run in the rain <E>🌧️</E></> },
      chat: [
        { at: 900, react: 'fire' },
        { at: 2000, react: 'clap' },
        { at: 2600, who: 'Leo', text: <>In this weather? Respect <E>👏</E></>, time: '18:52' },
        { at: 3900, who: 'Bea', text: 'Best one this week, honestly', time: '18:53' },
      ],
    },
    {
      key: 'bench', alt: 'Your view from the bench after a set: a chalky hand on the pad, a towel over it and the barbell racked above, in a busy gym', x: 50, y: 50, ms: 6600,
      post: { who: 'You', date: 'Dec 7', source: 'Apple Watch', duration: '48 min', type: 'Strength', caption: <>Morning lift done <E>💪</E></> },
      chat: [
        { at: 900, react: 'muscle' },
        { at: 2300, who: 'Ria', text: <>Enjoy the top spot while it lasts <E>😂</E></>, time: '8:14' },
        { at: 2800, react: 'fire' },
        { at: 3900, me: true, text: <>Come and get it <E>😏</E></>, time: '8:15' },
      ],
    },
    {
      key: 'core', alt: 'Two women mid back extension side by side on a gym floor, a dumbbell in front of them', x: 50, y: 50, ms: 5600,
      post: { who: 'Mia', date: 'Dec 8', source: 'Apple Watch', duration: '30 min', type: 'Core Training', caption: 'Core class, done' },
      chat: [
        { at: 900, react: 'muscle' },
        { at: 2300, who: 'Bea', text: <>Strong start to the day <E>🙌</E></>, time: '7:48' },
        { at: 2900, react: 'fire' },
      ],
    },
    {
      key: 'ring', alt: 'Close up of hands squeezing a Pilates ring, sitting on a reformer by a bright window', x: 50, y: 50, ms: 6400,
      post: { who: 'Kim', date: 'Dec 8', source: 'Apple Watch', duration: '50 min', type: 'Pilates', caption: 'Reformer this morning' },
      chat: [
        { at: 900, react: 'clap' },
        { at: 2300, who: 'Mia', text: <>Let’s go Kim <E>🙌</E></>, time: '10:21' },
        { at: 2800, react: 'fire' },
        { at: 3800, who: 'Kim', text: <>Catching up <E>😤</E></>, time: '10:24' },
      ],
    },
    {
      key: 'climb', alt: 'A woman smiling as she hangs off the holds of an indoor bouldering wall', x: 50, y: 50, ms: 6400,
      post: { who: 'Ria', date: 'Dec 8', source: 'Apple Watch', duration: '1h 10m', type: 'Climbing', caption: <>Back on the green <E>🟢</E></> },
      chat: [
        { at: 900, react: 'fist' },
        { at: 2300, me: true, text: <>Fine, it’s yours <E>😤</E></>, time: '18:31' },
        { at: 2800, react: 'fire' },
        { at: 3900, who: 'Ria', text: <>For now <E>😂</E></>, time: '18:32' },
      ],
    },
  ],
};

/* Review twin at /new-b: the four running scenes picked from Nike's and
   Strava's sites, remade as our own photos. Same scene, camera angle, light
   and grade; new people, faces and clothes, all generated from text, so
   nothing of theirs is on the page. */
export const HERO_SCENES = {
  board: [
    { n: 'You', d: 9 }, { n: 'Ria', d: 8 }, { n: 'Bea', d: 7 },
    { n: 'Sam', d: 6 }, { n: 'Dev', d: 4 },
  ],
  slides: [
    {
      key: 'run-coast', alt: 'A man and a woman laughing as they run toward the camera on a wet coastal road in the rain', x: 50, y: 27, ms: 6600,
      post: { who: 'Bea', date: 'Dec 6', source: 'Nike Run Club', duration: '41 min', type: 'Running', shot: 'img/wk-run.webp', light: true, caption: <>Coast loop, even in the rain <E>🌧️</E></> },
      chat: [
        { at: 900, react: 'fire' },
        { at: 2300, me: true, text: <>Respect <E>🙌</E></>, time: '9:12' },
        { at: 2800, react: 'fist' },
        { at: 3900, who: 'Bea', text: <>Worth every puddle <E>😂</E></>, time: '9:14' },
      ],
    },
    {
      key: 'run-club', alt: 'A woman in a backwards cap leading a laughing city run club between brick warehouses', x: 65, y: 22, ms: 5600,
      post: { who: 'Dev', date: 'Dec 6', source: 'Nike Run Club', duration: '37 min', type: 'Running', shot: 'img/wk-run2.webp', light: true, caption: 'Run club, done' },
      chat: [
        { at: 900, react: 'clap' },
        { at: 2300, who: 'Ria', text: <>Look at you go, Dev <E>🙌</E></>, time: '19:40' },
        { at: 2800, react: 'fire' },
      ],
    },
    {
      key: 'run-forest', alt: 'A man and a woman chatting as they run away from the camera down a curving forest road', x: 50, y: 45, ms: 6600,
      post: { who: 'Ria', date: 'Dec 7', source: 'Strava', duration: '1h 32m', type: 'Running', map: true, caption: 'Long one in the woods' },
      chat: [
        { at: 900, react: 'fist' },
        { at: 2300, who: 'Sam', text: <>Show off <E>😂</E></>, time: '10:40' },
        { at: 2800, react: 'fire' },
        { at: 3900, who: 'Ria', text: <>Jealous? <E>😏</E></>, time: '10:41' },
      ],
    },
    {
      key: 'run-seawall', alt: 'A man in a white singlet sprinting along a stone seawall under a cobalt sky', x: 50, y: 25, ms: 5600,
      post: { who: 'Sam', date: 'Dec 7', source: 'Apple Watch', duration: '26 min', type: 'Running', caption: <>Seawall 5k before work <E>☀️</E></> },
      chat: [
        { at: 900, react: 'clap' },
        { at: 2300, who: 'Bea', text: <>Early bird <E>🐦</E></>, time: '7:31' },
        { at: 2800, react: 'fire' },
      ],
    },
  ],
};

const PACE_RANK = { g: 3, y: 2, o: 1 };
const paceOf = (d) => {
  const r = (HERO_GOAL - d) / HERO_DAYS;
  return r <= 0.5 ? 'g' : r <= 0.75 ? 'y' : 'o';
};

/* The group after the first `upto` posts: everyone's count and the board's
   order. */
export function heroStanding(hero, upto) {
  const d = {};
  const last = {};
  hero.board.forEach((r) => { d[r.n] = r.d; });
  hero.slides.slice(0, upto).forEach((sl, k) => { d[sl.post.who] += 1; last[sl.post.who] = k; });
  const rows = hero.board
    .map((r, idx) => ({ n: r.n, d: d[r.n], pace: paceOf(d[r.n]), last: last[r.n] ?? -1, idx }))
    .sort((a, b) => PACE_RANK[b.pace] - PACE_RANK[a.pace] || b.d - a.d || b.last - a.last || a.idx - b.idx);
  return { d, rows };
}

function HeroBub({ who, me, children, time, className = '', style }) {
  return (
    <div className={`kp-hb ${me ? 'is-me' : ''} ${className}`} style={style}>
      {me ? null : <span className="kp-hb-who" style={{ color: NAME[who.toLowerCase()] }}>{who}</span>}
      <p>{children}</p>
      <span className="kp-hb-time">{time}{me ? <svg width="16" height="10" viewBox="0 0 16 10" aria-hidden="true"><path d="M1 5.2 3.8 8 10 1.6M6.6 8 13.2 1.6" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg> : null}</span>
    </div>
  );
}

/* The round leaderboard, live: each row sits at its rank and slides when it
   changes, and the latest poster's row lights up. */
function HeroBoard({ rows, poster, on }) {
  return (
    <div className={`kp-hlb ${on ? 'is-on' : ''}`} style={{ '--n': rows.length }}>
      <p className="kp-over">In this chat</p>
      <ol>
        {[...rows].sort((a, b) => a.idx - b.idx).map((r) => {
          const rank = rows.indexOf(r);
          return (
            <li
              key={r.n}
              className={`kp-hlb-r ${r.n === 'You' ? 'is-you' : ''} ${r.n === poster ? 'is-up' : ''}`}
              style={{ '--r': rank, '--pc': PACE[r.pace].color, '--w': `${(r.d / HERO_GOAL) * 100}%` }}
              data-name={r.n}
              data-rank={rank + 1}
            >
              <PaceDot pace={r.pace} />
              <span className="kp-hlb-n">{r.n}</span>
              <span className="kp-lb-bar"><i /></span>
              <b>{r.d}/{HERO_GOAL}</b>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/* The thread grows from the bottom; when a message lands, the whole thread
   (the new message with it) slides up by its height in one move, as a chat
   scrolls. The move takes longer for a card than for a short reply, and a
   message that lands mid-move continues from where the thread is instead of
   jumping. */
const clamp = (lo, v, hi) => Math.min(hi, Math.max(lo, v));
const THREAD_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
function useThreadScroll(listRef, lastId) {
  const prev = useRef(lastId);
  const anim = useRef(null);
  useLayoutEffect(() => {
    const list = listRef.current;
    const landed = lastId !== prev.current;
    prev.current = lastId;
    if (!list || !landed || lastId == null || prefersReducedMotion() || typeof list.animate !== 'function') return undefined;
    const last = list.lastElementChild;
    if (!last) return undefined;
    const gap = parseFloat(getComputedStyle(list).rowGap) || 0;
    const now = parseFloat((getComputedStyle(list).translate || '').split(' ')[1]) || 0;
    const from = now + last.offsetHeight + gap;
    if (anim.current) anim.current.cancel();
    anim.current = list.animate(
      [{ translate: `0 ${from.toFixed(1)}px` }, { translate: '0 0' }],
      { duration: Math.round(clamp(380, 300 + from * 1.1, 600)), easing: THREAD_EASE },
    );
    return undefined;
  }, [listRef, lastId]);
  useEffect(() => () => anim.current && anim.current.cancel(), []);
}

/* A photo's moment, in order: its workout lands, the board moves, then the
   chat (reactions and replies) as written. The first photo's waits for the
   page to come in. */
function heroEvents(sl, first) {
  const off = first ? HERO_AT.first : 0;
  return [
    { at: HERO_AT.card, kind: 'card' },
    { at: HERO_AT.board + off, kind: 'board' },
    ...sl.chat.map((e, j) => ({ ...e, j, at: e.at + off, kind: e.react ? 'react' : 'msg' })),
  ].sort((a, b) => a.at - b.at);
}
const heroMs = (sl, first) => sl.ms + (first ? HERO_AT.first : 0);

/* The card's reactions, as the app shows them: each kind used, in its order,
   then the total. A new kind pops in and the total ticks; the first one
   arrives with the pill itself. */
function HeroReacts({ list }) {
  const used = Object.keys(REACT).filter((t) => list.includes(t));
  const more = list.length > 1;
  return (
    <>
      {used.map((t) => <span key={t} className={`kp-e ${more ? 'is-new' : ''}`}>{REACT[t]}</span>)}
      <b key={list.length} className={more ? 'is-new' : ''}>{list.length}</b>
    </>
  );
}

/* ------------------------------------------------------------------ hero ground */

/* The hero's ground, in four takes to choose from (?bg=silk|swirl|pulse|grain):
   - silk: a slow WebGL field of the brand purples folding over itself
   - swirl: the app's swirl, huge and faint, drifting behind the copy
   - pulse: soft rings going out from behind the group chat, like a heartbeat
   - grain: no motion, a halftone and heavier grain over the light
   All sit on the same lit gradient and grain, and stand still with reduced
   motion. */
const HERO_BGS = ['silk', 'swirl', 'pulse', 'grain'];
function heroBgKind() {
  if (typeof window === 'undefined') return HERO_BGS[0];
  const want = new URLSearchParams(window.location.search).get('bg');
  return HERO_BGS.includes(want) ? want : HERO_BGS[0];
}

const SILK_VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const SILK_FRAG = `precision mediump float;
uniform vec2 r;uniform float t;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);
  for(int k=0;k<5;k++){v+=a*n(p);p=m*p;a*=.5;}return v;}
void main(){
  vec2 uv=gl_FragCoord.xy/r;vec2 p=uv*vec2(r.x/r.y,1.)*1.6;
  float s=t*.035;
  vec2 q=vec2(fbm(p+vec2(0.,s)),fbm(p+vec2(5.2,1.3)-s));
  vec2 w=vec2(fbm(p+3.*q+vec2(1.7,9.2)+s*.8),fbm(p+3.*q+vec2(8.3,2.8)-s*.6));
  float f=fbm(p+2.6*w);
  vec3 deep=vec3(.133,.071,.4),base=vec3(.173,.09,.51),brand=vec3(.27,.141,.8),
       lite=vec3(.455,.357,.851),green=vec3(.4,.92,.69);
  vec3 c=mix(deep,base,smoothstep(.15,.55,f));
  c=mix(c,brand,smoothstep(.45,.85,f)*.75);
  float rib=smoothstep(.62,.9,f*length(w)*1.35);
  c=mix(c,lite,rib*.42);
  c=mix(c,green,smoothstep(.72,.95,q.y*f*1.5)*.07);
  c=mix(c,deep,smoothstep(.55,0.,uv.y)*.85);
  c+=(h(gl_FragCoord.xy+t)-.5)/255.;
  gl_FragColor=vec4(c,1.);
}`;

function HeroSilk() {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv || typeof window.WebGLRenderingContext === 'undefined') return undefined;
    let gl = null;
    try { gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' }); } catch (e) { gl = null; }
    if (!gl) return undefined;
    const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return o; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, SILK_VERT));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, SILK_FRAG));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return undefined;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(pr, 'r');
    const uT = gl.getUniformLocation(pr, 't');
    // a soft field needs few pixels: render at half the CSS size, at most
    // 1100 wide, and let the browser scale it up
    const size = () => {
      const k = Math.min(0.5, 1100 / Math.max(1, cv.clientWidth));
      cv.width = Math.max(2, Math.round(cv.clientWidth * k));
      cv.height = Math.max(2, Math.round(cv.clientHeight * k));
      gl.viewport(0, 0, cv.width, cv.height);
    };
    const t0 = performance.now() - 40000;
    const draw = (now) => {
      gl.uniform2f(uR, cv.width, cv.height);
      gl.uniform1f(uT, (now - t0) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    size();
    let raf = 0;
    let on = true;
    let last = 0;
    const tick = (now) => {
      raf = 0;
      if (!on) return;
      if (now - last > 33) { last = now; draw(now); }
      raf = requestAnimationFrame(tick);
    };
    const still = prefersReducedMotion();
    if (still) draw(t0 + 40000);
    else raf = requestAnimationFrame(tick);
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting && !document.hidden;
      if (on && !still && !raf) raf = requestAnimationFrame(tick);
    });
    io.observe(cv);
    const onVis = () => { on = !document.hidden; if (on && !still && !raf) raf = requestAnimationFrame(tick); };
    document.addEventListener('visibilitychange', onVis);
    const onResize = () => { size(); if (still) draw(t0 + 40000); };
    window.addEventListener('resize', onResize);
    cv.classList.add('is-on');
    return () => {
      on = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('resize', onResize);
    };
  }, []);
  return <canvas className="kp-hbg-silk" ref={ref} />;
}

function HeroBg({ kind }) {
  return (
    <div className={`kp-hbg is-${kind}`} aria-hidden="true">
      {kind === 'silk' ? <HeroSilk /> : null}
      {kind === 'swirl' ? <img className="kp-hbg-swirl" src={asset('img/chat-swirl.webp')} alt="" width="1300" height="1230" /> : null}
      {kind === 'pulse' ? <div className="kp-hbg-pulse"><i /><i /><i /><b /></div> : null}
      {kind === 'grain' ? <div className="kp-hbg-dots" /> : null}
    </div>
  );
}

function Hero({ hero = HERO }) {
  const { slides } = hero;
  const ref = useRef(null);
  const listRef = useRef(null);
  const [bgKind] = useState(heroBgKind);
  const { i } = useAutoplay(slides.length, (k) => heroMs(slides[k], k === 0), ref);
  // how far the current photo's moment has got: the number of its events
  // (heroEvents) that have happened. Kept with the photo it belongs to, so a
  // new photo never shows the last one's moment for a frame.
  const rm = prefersReducedMotion();
  const evs = heroEvents(slides[i], i === 0);
  const [moment, setMoment] = useState({ i, n: rm ? evs.length : 0 });
  const n = moment.i === i ? moment.n : rm ? evs.length : 0;
  useEffect(() => {
    const list = heroEvents(slides[i], i === 0);
    if (prefersReducedMotion()) { setMoment({ i, n: list.length }); return undefined; }
    const ts = list.map((e, k) => setTimeout(() => setMoment({ i, n: k + 1 }), e.at));
    return () => ts.forEach(clearTimeout);
  }, [i, slides]);

  // the screenshots on the cards load with the photos, so no card lands bare
  useEffect(() => {
    slides.forEach((sl) => { if (sl.post.shot && typeof Image !== 'undefined') new Image().src = asset(sl.post.shot); });
  }, [slides]);

  const cur = slides[i];
  const fired = evs.slice(0, n);
  const posted = fired.some((e) => e.kind === 'card');
  const boarded = fired.some((e) => e.kind === 'board');
  const { rows } = heroStanding(hero, boarded ? i + 1 : i);
  const after = heroStanding(hero, i + 1).d;

  // The thread keeps going when the photos loop: the photos so far, oldest
  // first, each with a number of its own (v); each new photo adds one.
  const hist = useRef(null);
  if (!hist.current) {
    hist.current = { i, n: 1, seq: [{ v: 0, k: i }] };
  } else if (hist.current.i !== i) {
    const h = hist.current;
    hist.current = { i, n: h.n + 1, seq: [...h.seq, { v: h.n, k: i }].slice(-3) };
  }
  const { seq } = hist.current;
  const curV = seq[seq.length - 1].v;
  const msgs = [];
  seq.forEach(({ v, k }) => {
    const sl = slides[k];
    const live = v === curV;
    if (live && !posted) return;
    const chat = live ? fired.filter((e) => e.kind === 'react' || e.kind === 'msg') : sl.chat.map((e, j) => ({ ...e, j }));
    msgs.push({ id: `${v}-w`, k, v, kind: 'w', sl, reacts: chat.filter((e) => e.react).map((e) => e.react) });
    chat.forEach((e) => { if (!e.react) msgs.push({ id: `${v}-c${e.j}`, k, v, kind: 'r', e }); });
  });
  // a few more than fit, so the oldest leaves out of sight above the fade
  const shown = msgs.slice(-8);
  useThreadScroll(listRef, msgs.length ? msgs[msgs.length - 1].id : null);

  return (
    <header className={`kp-hero is-bg-${bgKind}`} id="top" ref={ref}>
      <HeroBg kind={bgKind} />
      <div className="kp-wrap kp-hero-in">
        <div className="kp-hero-copy">
          <h1 className="kp-h1" data-reveal>
            Get <em>10x better</em> at sticking to your workout goals
          </h1>
          <p className="kp-hero-sub" data-reveal style={at(140, { '--rise': '10px' })}>Whatever they are</p>
          <div className="kp-hero-cta" data-reveal style={at(240, { '--rise': '8px' })}>
            <AppStoreBadge />
          </div>
        </div>

        <div className="kp-hero-media" data-reveal="tile" style={at(160)}>
          <div className="kp-hero-card">
            {slides.map((s, k) => (
              <img
                key={s.key}
                className={k === i ? 'is-on' : ''}
                src={asset(`hero/${s.key}.webp`)}
                style={{ objectPosition: `${s.x}% ${s.y}%` }}
                srcSet={`${asset(`hero/${s.key}-sm.webp`)} 640w, ${asset(`hero/${s.key}.webp`)} 1024w`}
                sizes="(min-width: 600px) 580px, 100vw"
                width="1024"
                height="1280"
                alt={k === i ? s.alt : ''}
                aria-hidden={k === i ? undefined : 'true'}
                fetchPriority={k === 0 ? 'high' : undefined}
                loading={k < 2 ? 'eager' : 'lazy'}
              />
            ))}
          </div>

          <div className="kp-hero-chat" aria-hidden="true">
            <HeroBoard rows={rows} poster={boarded ? cur.post.who : null} on={i > 0 || posted} />
            <div className="kp-hero-thread">
              <div className="kp-ht" ref={listRef}>
                {shown.map((m) => (m.kind === 'w' ? (
                  <div key={m.id} className={`kp-ht-m kp-ht-w ${m.sl.post.who === 'You' ? 'is-me' : ''}`}>
                    <WorkoutCard
                      {...m.sl.post}
                      map={!!m.sl.post.map}
                      count={`${m.v === curV ? after[m.sl.post.who] : heroStanding(hero, m.k + 1).d[m.sl.post.who]}/${HERO_GOAL}`}
                      reactions={m.reacts.length ? <HeroReacts list={m.reacts} /> : null}
                      className="is-hero"
                    />
                  </div>
                ) : (
                  <div key={m.id} className={`kp-ht-m ${m.e.me ? 'is-me' : ''}`}>
                    <HeroBub who={m.e.who} me={m.e.me} time={m.e.time}>{m.e.text}</HeroBub>
                  </div>
                )))}
              </div>
            </div>
          </div>
          <p className="kp-sr">{`In the group chat, ${cur.post.who} shares a ${cur.post.type.toLowerCase()} workout: ${after[cur.post.who]} of ${HERO_GOAL} this round`}</p>

        </div>
      </div>
    </header>
  );
}

/* ------------------------------------------------------------------ section 2 */

/* Where the page scroll hands over inside section 2's runway: the thread
   scrolls up to your goal while the phone comes into view, then the goal
   steps out of the chat, turns over to what counts, falls back into the chat
   for everyone to see, then your workout steps out, then the round's board
   opens. */
const S2_AT = [0.05, 0.24, 0.42, 0.6, 0.79];
/* the pour image's height over its width (pour-card.webp, 1120 x 1190) */
const POUR_RATIO = 1190 / 1120;

/* No Flake Zone, oldest first: last month ends, the new round starts, you
   post your goal, and three weeks later your workout lands on its own. The
   page scroll scrolls it the way a thumb would. */
function Thread({ listRef, msgsRef, boardOpen, seen }) {
  return (
    <ChatScreen
      title="No Flake Zone"
      time="9:07"
      widget={<Leaderboard className="kp-lb-head" />}
      widgetOpen={boardOpen}
      listRef={listRef}
      msgsRef={msgsRef}
    >
      <Sep>November 30</Sep>
      <Bub who="Sam">November: 10 out of 10 <E>✅</E></Bub>
      <Bub who="Bo">Show-off <E>😂</E></Bub>
      <Sep>December 1</Sep>
      <Bub who="Bea">December round. Who’s in?</Bub>
      <Bub who="Tom">In. 3 a week, for real this time</Bub>
      <Bub who="Sam">Goals up by tonight, people</Bub>
      <Bub me>Here’s my goal <E>👇</E></Bub>
      <div className="kp-plq-msg">
        <Plaque />
        <span className="kp-react kp-plq-react"><E>👀</E> {seen} <E>🔥</E> 1</span>
      </div>
      <Bub who="Kim" className="kp-goal-end">LFG!</Bub>
      <Sep>Today</Sep>
      <WorkoutCard {...MY_RUN} caption="Eight down, four to go" reactions={<><E>🔥</E> 3</>} />
      <Bub who="Ria"><E>💪💪💪</E></Bub>
    </ChatScreen>
  );
}

const MY_RUN = { who: 'You', date: 'Dec 22', count: '8/12', source: 'Apple Watch', duration: '42 min', type: 'Running' };

/* Each step's heading, with a subtitle for each phase it covers: the goal's
   heading holds while the plaque turns over, and only its subtitle changes. */
const STEPS = [
  {
    key: 'goal',
    on: [1, 2],
    h: 'A specific goal by a specific deadline',
    p: [
      'No vague someday to put off, just a number and a date to hold yourself to',
      'You set your own standards, but you commit to them',
    ],
  },
  {
    key: 'public',
    on: [3],
    h: 'Posted in the chat for all to see',
    p: ['It’s all about accountability'],
  },
  {
    key: 'proof',
    on: [4],
    lines: true,
    h: <><span>Everybody’s workouts</span> <span>come <em className="kp-em">with proof</em></span></>,
    p: ['Synced from Apple Health and posted to the chat for you'],
  },
  {
    key: 'board',
    on: [5],
    lines: true,
    h: <><span>Everybody’s progress,</span> <span className="kp-soft">or lack thereof,</span> <span>always on display</span></>,
    p: ['The round’s leaderboard sits at the top of the chat, for the whole group to see'],
  },
];

/* The 👀 around your goal once it's in the chat: where (as a share of the
   plaque's width and height), how big, how tilted. */
const EYES = [
  { x: -12, y: -12, s: 46, r: -12 },
  { x: 104, y: 14, s: 40, r: 10 },
  { x: -24, y: 62, s: 34, r: 8 },
  { x: 96, y: 128, s: 46, r: -6 },
  { x: 34, y: 118, s: 32, r: 14 },
];

/* The headline on top, then one group chat held in place while the page
   scroll drives it: the thread scrolls up to your goal, the goal steps out of
   the chat over a blurred background with what makes it specific, turns over
   to the standards you set, then falls back into the chat where everyone
   sees it. Your workout steps out with where it comes from, then the round's
   board opens over a blurred chat, as it does in the app. The swirl behind it
   all belongs to the whole section and fades in and out at its edges. */
function FutureYou() {
  const sec = useRef(null);
  const run = useRef(null);
  const pin = useRef(null);
  const vis = useRef(null);
  const dev = useRef(null);
  const copy = useRef(null);
  const list = useRef(null);
  const msgs = useRef(null);
  const tex = useRef(null);
  const plq = useRef(null);
  const turner = useRef(null);
  const goal = useRef(null);
  const eyes = useRef(null);
  const [phase, setPhase] = useState(0);
  const face = useTurn(turner, phase === 2 ? 'back' : 'front');

  useHolo(plq, pin, phase === 1 || phase === 2);

  useEffect(() => {
    const secEl = sec.current;
    const runEl = run.current;
    const pinEl = pin.current;
    if (!secEl || !runEl || !pinEl) return undefined;
    const rm = prefersReducedMotion();
    let raf = 0;
    let last = -1;
    let z = 1;
    // The device keeps its proportions; only its size follows the window.
    const fit = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const wide = vw >= 960;
      const pw = wide ? clamp(280, (vh - 128) / 2.0792, 380) : clamp(240, vw - 56, 330);
      const plaque = wide ? Math.min(pw * 1.16, 440) : Math.min(pw * 1.04, vw - 40);
      z = plaque / 336;
      pinEl.style.setProperty('--pw', pw.toFixed(1));
      pinEl.style.setProperty('--z', z.toFixed(4));
      // On phones the copy covers the bottom of the device: end the thread above it.
      let pb = 34;
      if (!wide && dev.current && copy.current) {
        const hidden = dev.current.getBoundingClientRect().bottom - copy.current.getBoundingClientRect().top;
        pb = Math.max(34, hidden / ((pw * 0.924) / 393) + 16);
      }
      pinEl.style.setProperty('--chat-pb', `${Math.round(pb)}px`);
      // Your workout is the main event: front and center, whole, with its
      // message bar and reactions. The apps pouring in through Apple Health
      // are the supporting act, a smaller stack right above it. The two are
      // centred together in the room the phone leaves: between the chat's
      // header and the copy on phones, inside the screen on wide ones.
      const proof = pinEl.querySelector('.kp-bo.is-proof');
      if (dev.current && copy.current && proof && proof.offsetParent) {
        const pinTop = pinEl.getBoundingClientRect().top;
        const cb = proof.offsetParent.getBoundingClientRect().top - pinTop;
        const card = proof.querySelector('.kp-wcard');
        const ratio = card && card.offsetWidth ? card.offsetHeight / card.offsetWidth : 1.12;
        const devR = dev.current.getBoundingClientRect();
        const top0 = wide ? Math.max(84, devR.top - pinTop + pw * 0.16) : 88;
        const bottom0 = wide ? Math.min(devR.bottom - pinTop - pw * 0.1, vh - 28) : vh - copy.current.offsetHeight - 22;
        const room = bottom0 - top0;
        // The pour keeps its full size (the Apple Health icon at its bottom
        // never shrinks); what doesn't fit above the card is cut off at the
        // top, under a fade. The card sits a little below the middle, low
        // enough that at least ~45% of the waterfall shows above it.
        const POUR_W = 1.12; // the pour's width, as a share of the card's
        const POUR_SHOW = wide ? 0.62 : 0.5; // the least of the pour's height to show
        const fitW = (room + 6) / (ratio + POUR_SHOW * POUR_W * POUR_RATIO);
        const cw = wide ? Math.min(336 * z * 0.8, fitW) : clamp(190, Math.min(fitW, 300, vw - 64), 300);
        const ch = cw * ratio;
        const ppw = cw * POUR_W;
        const centred = top0 + (room - ch) / 2;
        const cardTop = clamp(top0, Math.max(centred, top0 + ppw * POUR_RATIO * POUR_SHOW - 6), bottom0 - ch);
        // the cut may tuck a little under the chat's header, behind its fade
        const pph = Math.min(ppw * POUR_RATIO, cardTop - top0 + 6 + 28);
        pinEl.style.setProperty('--pph', `${Math.round(pph)}px`);
        pinEl.style.setProperty('--pcz', (cw / (336 * z)).toFixed(4));
        pinEl.style.setProperty('--ptop', `${Math.round(cardTop + ch / 2 - cb)}px`);
        pinEl.style.setProperty('--pdy', '0px');
        pinEl.style.setProperty('--ppw', `${Math.round(ppw)}px`);
      }
    };
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const r = runEl.getBoundingClientRect();
      const span = Math.max(1, r.height - vh);
      const p = clamp(0, -r.top / span, 1);
      const ph = S2_AT.reduce((n, at) => (p >= at ? n + 1 : n), 0);
      if (ph !== last) {
        last = ph;
        setPhase(ph);
      }
      // The messages hang from the bottom of the list; shifting them down by
      // what doesn't fit shows the start of the thread. Two stops: your goal
      // (with the reply under it) at the bottom, then the end of the thread.
      const m = msgs.current;
      if (m && list.current) {
        const hidden = Math.max(0, m.offsetHeight - list.current.clientHeight);
        const end = m.querySelector('.kp-goal-end');
        const pb = parseFloat(window.getComputedStyle(m).paddingBottom) || 0;
        // what sits under the reply to your goal; a thread shorter than the
        // screen hangs from the bottom of the list, as a chat does
        const atGoal = end ? Math.max(0, m.offsetHeight - pb - (end.offsetTop + end.offsetHeight)) : 0;
        const start = Math.max(hidden, atGoal);
        // to the goal while the phone rises into view, done just after it pins
        const a = rm ? (ph ? 1 : 0) : clamp(0, (vh * 0.5 - r.top) / (vh * 0.5 + S2_AT[0] * 0.7 * span), 1);
        // on to your workout once it steps out, while the screen blurs
        const b = rm ? (ph >= 4 ? 1 : 0) : clamp(0, (p - S2_AT[3]) / 0.07, 1);
        const y = start + (atGoal - start) * a - atGoal * b;
        m.style.translate = `0 ${y.toFixed(1)}px`;
        // Where your goal sits in the chat right now: the plaque out of the
        // chat lands there, and the 👀 gather around it.
        const v = vis.current;
        const g = goal.current;
        const inChat = m.querySelector('.kp-plq-msg .kp-plq');
        if (v && g && inChat) {
          const vr = v.getBoundingClientRect();
          const cr = inChat.getBoundingClientRect();
          if (cr.width) {
            g.style.setProperty('--lx', `${(cr.left + cr.width / 2 - vr.left - g.offsetLeft).toFixed(1)}px`);
            g.style.setProperty('--ly', `${(cr.top + cr.height / 2 - vr.top - g.offsetTop).toFixed(1)}px`);
            g.style.setProperty('--ls', (cr.width / (336 * z)).toFixed(4));
            const e = eyes.current;
            if (e) {
              e.style.setProperty('--ex', `${(cr.left - vr.left).toFixed(1)}px`);
              e.style.setProperty('--ey', `${(cr.top - vr.top).toFixed(1)}px`);
              e.style.setProperty('--ew', `${cr.width.toFixed(1)}px`);
              e.style.setProperty('--eh', `${cr.height.toFixed(1)}px`);
            }
          }
        }
      }
      // The swirl fades in where the section meets the hero and out where it
      // meets the next one, so neither edge shows.
      const t = tex.current;
      if (t) {
        const s = secEl.getBoundingClientRect();
        const fade = Math.min(280, vh * 0.32);
        t.style.setProperty('--ft', `${(s.top > 0 ? fade : Math.max(0, fade + s.top)).toFixed(0)}px`);
        t.style.setProperty('--fb', `${clamp(0, fade - (s.bottom - vh), fade).toFixed(0)}px`);
        if (!rm) t.style.setProperty('--p', clamp(0, -s.top / Math.max(1, s.height - vh), 1).toFixed(4));
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const onResize = () => {
      fit();
      onScroll();
    };
    fit();
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <section className={`kp-s2 is-p${phase}`} aria-labelledby="s2-h" ref={sec}>
      <div className="kp-tex" ref={tex} aria-hidden="true">
        <i className="kp-tex-glow" />
        <img className="kp-tex-swirl" src={asset('img/chat-swirl.webp')} alt="" width="1300" height="1230" loading="lazy" />
      </div>
      <div className="kp-wrap kp-s2-head">
        <h2 className="kp-h2" id="s2-h" data-reveal>
          <span>In your head, it’s a plan.</span> <span>In the group chat, it’s a commitment</span>
        </h2>
      </div>

      <div className="kp-s2-run" ref={run}>
        <div className="kp-s2-pin" ref={pin}>
          <div className="kp-wrap kp-s2-stage">
            <div className="kp-s2-copy" ref={copy}>
              {STEPS.map((s) => (
                <div className={`kp-s2-step ${s.on.includes(phase) ? 'is-on' : ''}`} key={s.key}>
                  <h3 className={`kp-h3 ${s.lines ? 'is-lines' : ''}`}>{s.h}</h3>
                  <div className="kp-s2-sub">
                    {s.p.map((t, j) => (
                      <p className={`kp-lede ${s.p.length < 2 || phase === s.on[j] ? 'is-on' : ''}`} key={t}>{t}</p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div
              className="kp-s2-vis"
              role="img"
              aria-label="A group chat called No Flake Zone. You post your goal, a plaque that reads I commit to 12 total workouts by 31 December. On its back, what counts for you in round 1: high intensity for 35 minutes or more, mid to low intensity for 60 minutes or more, or 10,000 daily steps. The group sees it and reacts with 👀. Three weeks later your run arrives in the chat on its own, from Apple Health: 42 minutes, 8 of 12 done. Then the round's leaderboard opens at the top of the chat."
            >
              <div aria-hidden="true" ref={vis}>
                <div ref={dev}>
                  <Device className="kp-s2-dev">
                    <Thread listRef={list} msgsRef={msgs} boardOpen={phase === 5} seen={phase >= 3 ? 7 : 2} />
                  </Device>
                </div>
                <div className="kp-bo is-goal" ref={goal}>
                  <div className="kp-turn" ref={turner}>
                    <Plaque ref={plq} back={<PlaqueRules />} showBack={face === 'back'} />
                  </div>
                  {/* each tag has its line: drawn from the tag on wide screens, and
                      as its own element (.kp-xline) on phones, where the tags sit
                      above and below the plaque */}
                  <div className="kp-bo-tags is-front">
                    <span className="kp-xtag is-num"><i />A number of workouts</span>
                    <span className="kp-xtag is-by"><i />An explicit deadline</span>
                    <b className="kp-xline is-num" />
                    <b className="kp-xline is-by" />
                  </div>
                  <div className="kp-bo-tags is-back">
                    <span className="kp-xtag is-round"><i /><span>Your standards, <br />set by you each round</span></span>
                    <span className="kp-xtag is-rows"><i />What you count as a workout</span>
                    <b className="kp-xline is-round" />
                    <b className="kp-xline is-rows" />
                  </div>
                </div>
                <div className="kp-eyes" ref={eyes}>
                  {/* 👀 looks left; the ones left of the plaque's middle turn round,
                      so every pair looks in at your goal */}
                  {EYES.map((e, k) => (
                    <i key={k} className={e.x < 50 ? 'is-flip' : ''} style={{ '--x': e.x, '--y': e.y, '--s': e.s, '--r': e.r, '--at': `${[0, 90, 160, 220, 270][k]}ms` }}><E>👀</E></i>
                  ))}
                </div>
                <div className="kp-bo is-proof">
                  {/* the waterfall keeps its size and is cut from the top, so the
                      Apple Health icon it pours into never shrinks */}
                  <div className="kp-bo-pourbox">
                    <img className="kp-bo-pour" src={asset('img/pour-card.webp')} alt="" width="1000" height="1062" loading="lazy" />
                  </div>
                  <WorkoutCard {...MY_RUN} caption="Eight down, four to go" reactions={<><E>🔥</E> 3</>} />
                  <div className="kp-bo-tags">
                    <span className="kp-xtag is-auto"><i />Posted for you</span>
                    <span className="kp-xtag is-src"><i />From Apple Health</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ section 3 */

/* Who you start a chat with, and the names people give those chats (Fernando's
   list, Nov 30, partly from the app's suggestions). Each one's chat opens with
   the kind of thing they'd say about each other's workouts: the chat is for
   showing up, never for planning. */
const CIRCLES = [
  {
    who: 'Your partner',
    names: [['Boo Camp'], ['Netflix & Gym', '🍿'], ['Mission: Hot Couple'], ['The Joneses Get Beach Bods'], ['Getting Hot Together']],
    chat: [['Sam', <>Two workouts ahead of you this week <E>😘</E></>], [null, <>Not for long <E>😤</E></>]],
  },
  {
    who: 'Someone you’ve been meaning to text',
    names: [['Long Time No Gym'], ['Cheaper Than Therapy', '🛋️']],
    chat: [['Ria', <>Three runs this week? Who are you <E>😂</E></>], [null, 'Someone with a goal now']],
  },
  {
    who: 'The girls',
    names: [['Hot Girl Walk Club', '🚶‍♀️'], ['Bae Watch'], ['Beach Butt Committee', '🍑']],
    chat: [['Kim', <>Bea, you’re last on the board <E>👀</E></>], ['Bea', <>Not after tonight <E>😤</E></>]],
  },
  {
    who: 'Your coworkers',
    names: [['Sweat Equity'], ['Skin in the Game'], ['The Show Up Club']],
    chat: [['Tom', <>Spin at lunch, logged <E>✅</E></>], [null, <>Fine, I’m taking the stairs <E>😂</E></>]],
  },
  {
    who: 'The boys',
    names: [['Dad Bod Exit Strategy'], ['Morning Runs'], ['Never Skip Leg Day']],
    chat: [['Leo', <>New squat PR this morning <E>🏋️</E></>], [null, <>Animal <E>🦍</E></>]],
  },
  {
    who: 'Your gym crush',
    names: [['Definitely Just Gym Friends'], ['Cardio & Chill']],
    chat: [['Mia', <>Saw your PR <E>👀</E></>], [null, <>Saw yours too <E>😏</E></>]],
  },
];
// the bar keeps room for the longest label, so the phone never moves
const LONGEST_WHO = CIRCLES.reduce((a, c) => (c.who.length > a.length ? c.who : a), '');
const NAMES = CIRCLES.flatMap((c, k) => c.names.map(([n, e]) => ({ k, n, e })));
const NAME_MS = 2000;

/* The field of 💬 behind section 3: the depth field from the onboarding's
   "You only need one person" screen (design lab APX8, the one v10 picked: the
   💬 emoji, 40% facing the other way). Bubbles drift up; one depth per bubble
   sets its size, blur, opacity, speed and sway, so the far ones are small,
   soft and slow and the near ones large, sharp and quick, and blur comes in
   four steps with the nearest left sharp. Here each one is a pair facing each
   other (the 💬💬 of the paywall's "shared side quest" row), two people
   talking. Same seed as the lab. With reduced motion they hold still. */
function mulberry32(a) {
  let s = a;
  return () => {
    s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const FIELD_PLANES = [{ blur: 6, zmax: 0.25 }, { blur: 3.2, zmax: 0.5 }, { blur: 1.4, zmax: 0.75 }, { blur: 0, zmax: 1.01 }];
const FIELD = (() => {
  const rnd = mulberry32(20260825);
  return Array.from({ length: 30 }, () => {
    const r = rnd();
    const z = r * r; // more far than near, so it reads as a space receding
    const swd = 17 + rnd() * 16;
    const x = 8 + rnd() * 84; // never cut by the edge
    const flip = rnd() < 0.4;
    const phase = rnd();
    const swPhase = rnd();
    return {
      z, x, flip, phase, swd, swPhase,
      s: 0.34 + 0.66 * z,
      op: 0.16 + 0.4 * z,
      dur: 58 - 40 * z,
      sway: 5 + 20 * z,
      blur: FIELD_PLANES.find((pl) => z < pl.zmax).blur,
    };
  });
})();

function BubbleField() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(([e]) => el.style.setProperty('--travel', `${Math.round(e.contentRect.height + 180)}px`));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div className="kp-dfz" ref={ref} aria-hidden="true">
      {FIELD.map((b, k) => (
        <div
          key={k}
          className="kp-dfz-b"
          style={{ left: `${b.x.toFixed(2)}%`, '--sy': b.phase.toFixed(3), animationDuration: `${b.dur.toFixed(1)}s`, animationDelay: `${(-b.phase * b.dur).toFixed(1)}s`, zIndex: Math.round(b.z * 100) }}
        >
          <div className="kp-dfz-s" style={{ '--sw': `${b.sway.toFixed(1)}px`, animationDuration: `${b.swd.toFixed(1)}s`, animationDelay: `${(-b.swPhase * b.swd).toFixed(1)}s` }}>
            <div
              className="kp-dfz-a"
              style={{ transform: `scale(${(b.flip ? -b.s : b.s).toFixed(3)}, ${b.s.toFixed(3)})`, opacity: b.op.toFixed(3), filter: b.blur ? `blur(${b.blur}px)` : undefined }}
            >
              <span className="kp-e">💬</span>
              <span className="kp-e">💬</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* A real phone, close up and cropped under its first messages: who the chat
   is with, then the names people give it. Both change on their own; with
   reduced motion they hold still. */
function Social() {
  const ref = useRef(null);
  const box = useRef(null);
  const { i, running } = useAutoplay(NAMES.length, NAME_MS, ref);
  const { k, n, e } = NAMES[i];
  const c = CIRCLES[k];

  useEffect(() => {
    const el = box.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(([entry]) => {
      // close up, but never so big that the header and the label above it
      // can't share a short screen
      // set on the wrapper, so the label's glass bar can match the screen
      el.parentElement.style.setProperty('--pw', Math.min(900, entry.contentRect.width, window.innerHeight * 0.95).toFixed(1));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <section className={`kp-s3 kp-sheet ${running ? 'is-running' : ''}`} aria-labelledby="s3-h" ref={ref}>
      <BubbleField />
      <div className="kp-wrap kp-center">
        <h2 className="kp-h2" id="s3-h" data-reveal>It’s all about who’s in the chat with you</h2>
      </div>
      <div className="kp-wrap kp-big" data-reveal="tile" style={at(120)} aria-hidden="true">
        <p className="kp-big-who">
          <span className="kp-big-who-room">{LONGEST_WHO}</span>
          <span key={c.who} className="kp-swap">{c.who}</span>
        </p>
        <div className="kp-big-dev" ref={box}>
          <Device>
            <ChatScreen title={<span key={n} className="kp-swap">{n}{e ? <> <E>{e}</E></> : null}</span>}>
              <Sep>Today</Sep>
              {c.chat.map(([who, text], j) => (
                <Bub key={`${k}-${j}`} who={who} me={!who} className="kp-swap" style={at(j * 120)}>{text}</Bub>
              ))}
            </ChatScreen>
          </Device>
        </div>
      </div>
      <p className="kp-sr">
        Who’s in the chat, and what people call it: {CIRCLES.map((cc) => `${cc.who}: ${cc.names.map(([nn, ee]) => (ee ? `${nn} ${ee}` : nn)).join(', ')}`).join('; ')}
      </p>
    </section>
  );
}

/* ------------------------------------------------------------------ section 4 */

function TenX() {
  return (
    <figure className="kp-10x">
      <blockquote>
        When there’s someone you don’t want to disappoint, you’re <em>10x better</em> at committing
      </blockquote>
      <figcaption>
        <img src={asset('img/hms-shield.png')} alt="" width="30" height="35" />
        {/* TODO: link to the article once we have the URL */}
        <span><b>Harvard Health Publishing</b></span>
      </figcaption>
    </figure>
  );
}

function PacerStack() {
  return (
    <Stage w={520} h={600} className="kp-stage-pacer" label="The pacer in three states: on pace with 7 of 12 workouts and 12 days left, getting tight on time with 5 of 12 and 10 days left, and no room for error with 4 of 12 and 6 days left.">
      <PaceCard className="kp-pc1 kp-beat" style={at(120, { '--rise': '18px' })} done={7} total={12} days="12 days left" pace="g" tip="Aim for a workout every 2 days or so to stay on the green" />
      <PaceCard className="kp-pc2 kp-beat" style={at(300, { '--rise': '18px' })} done={5} total={12} days="10 days left" pace="y" tip="Plan for a few workouts in a row to get back on pace" />
      <PaceCard className="kp-pc3 kp-beat" style={at(420, { '--rise': '18px' })} done={4} total={12} days="6 days left" pace="o" tip="Miss a day and your goal is out of reach" />
    </Stage>
  );
}

/* Why the people in the chat matter, with its source, then the pacer that
   keeps you honest between their messages. */
function WhyItWorks() {
  return (
    <section className="kp-s4" aria-labelledby="s4-h">
      <div className="kp-wrap kp-s4-quote" data-reveal="tile">
        <TenX />
      </div>
      <div className="kp-wrap kp-pacer">
        <div className="kp-pacer-copy">
          <h2 className="kp-h3" id="s4-h" data-reveal>Tools that keep you on track</h2>
          <p className="kp-lede" data-reveal style={at(120, { '--rise': '10px' })}>
            A pacer tells you, honestly, whether you’re on pace for your goal and what it takes to stay there
          </p>
        </div>
        <div className="kp-pacer-vis" data-reveal="stage" style={at(80)}><PacerStack /></div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ section 5 */

/* A new goal every month: this month's, then the next three, each further
   off. The plaque already says the date, so the label says when. */
const ROUNDS = [
  { n: 1, when: 'Today', goal: 12, by: '31 December' },
  { n: 2, when: 'Month 2', goal: 14, by: '31 January' },
  { n: 3, when: 'Month 3', goal: 10, by: '28 February' },
  { n: 4, when: 'Month 4', goal: '?', by: '31 March' },
];

/* Rounds arrive in month order, each with the hop that leads to it; the gaps
   shrink (180, 120, 80ms) so the line reads as one movement. */
const ROUND_AT = [120, 300, 420, 500];
const HOP_AT = ROUND_AT.slice(1).map((ms) => at(ms - 40, { '--rise': '0px', '--from': 1 }));

function RoundCard({ r }) {
  return (
    <div className={`kp-round r${r.n} kp-beat`} style={at(ROUND_AT[r.n - 1], { '--rise': '18px' })}>
      <p className="kp-round-when"><E>🗓️</E> {r.when}</p>
      <div className="kp-round-plq"><Plaque n={r.goal} by={r.by} /></div>
    </div>
  );
}

function Rounds() {
  const phone = useMedia('(max-width: 719px)');
  return (
    <section className="kp-s5 kp-sheet" aria-labelledby="s5-h">
      <div className="kp-wrap kp-s5-copy">
        <h2 className="kp-h2" id="s5-h" data-reveal>Consistency is where all the gains are. It’s also where most people fall off</h2>
        <p className="kp-lede" data-reveal style={at(120, { '--rise': '10px' })}>
          Life happens: busy months, colds, rainy days, bad days. Some months you need an extra push. Accountability keeps you on top of it, and a new round every month lets you fit your goal to your life without letting the habit fade
        </p>
      </div>
      <div className="kp-wrap" data-reveal="stage" style={at(120)}>
        <Stage
          w={phone ? 360 : 1100}
          h={phone ? 790 : 470}
          className={`kp-stage-rounds ${phone ? 'is-phone' : 'is-wide'}`}
          label="A new goal every month. Today: 12 total workouts by 31 December. Month 2: 14 by 31 January. Month 3: 10 by 28 February. Month 4, by 31 March: still to set."
        >
          <svg className="kp-hops" viewBox={phone ? '0 0 360 790' : '0 0 1100 470'} aria-hidden="true">
            {phone ? (
              <>
                <path d="M214 222 C 206 236, 186 242, 160 246" className="kp-beat" style={HOP_AT[0]} />
                <path d="M124 438 C 114 452, 92 458, 70 464" className="kp-beat" style={HOP_AT[1]} />
                <path d="M164 626 C 180 636, 196 640, 214 644" className="kp-beat is-fade" style={HOP_AT[2]} />
              </>
            ) : (
              <>
                <path d="M300 222 C 318 176, 340 160, 366 164" className="kp-beat" style={HOP_AT[0]} />
                <path d="M596 140 C 616 100, 640 88, 668 96" className="kp-beat" style={HOP_AT[1]} />
                <path d="M850 76 C 868 44, 890 34, 916 40" className="kp-beat is-fade" style={HOP_AT[2]} />
              </>
            )}
          </svg>
          {ROUNDS.map((r) => <RoundCard key={r.n} r={r} />)}
        </Stage>
      </div>
      <div className="kp-wrap kp-stat" data-reveal>
        <div className="kp-stat-in">
        <div className="kp-stat-row">
          <b className="kp-stat-n">94%</b>
          <div className="kp-stat-bar"><i style={{ width: '94%' }} /></div>
          <span className="kp-stat-l">still at it a year later, with a partner</span>
        </div>
        <div className="kp-stat-row is-alone">
          <b className="kp-stat-n">57%</b>
          <div className="kp-stat-bar"><i style={{ width: '57%' }} /></div>
          <span className="kp-stat-l">still at it, alone</span>
        </div>
        <p className="kp-stat-src">12-month fitness programme, Indiana University (Wallace et al., 1995)</p>
        </div>
      </div>
    </section>
  );
}

/* Ease-out spread of delays over 420ms: the first chips are far apart, the
   last ones arrive almost together. */
const cloudAt = (i, n) => Math.round(420 * (1 - (1 - i / (n - 1)) ** 2));

const BENEFITS = [
  ['😴', 'Better sleep'], ['🛡️', 'A stronger immune system'], ['⚡', 'More energy'], ['🧠', 'Slower brain aging'],
  ['🫀', 'A healthier heart'], ['😊', 'Better mood'], ['💪', 'More muscle'], ['🎯', 'Sharper focus'],
  ['😎', 'Feeling better about yourself'], [null, '…you name it'],
];

function Payoff() {
  return (
    <section className="kp-s6 kp-field" aria-labelledby="s6-h">
      <img className="kp-swirl" src={asset('img/swirl.webp')} alt="" aria-hidden="true" />
      <div className="kp-wrap kp-center">
        <h2 className="kp-h2" id="s6-h" data-reveal>Being consistently active is a miracle drug</h2>
        <ul className="kp-cloud" data-reveal="group" style={at(100)}>
          {BENEFITS.map(([e, t], i) => (
            <li key={t} style={at(cloudAt(i, BENEFITS.length), { '--rise': '8px', '--from': 1 })} className={`kp-beat ${e ? '' : 'is-plain'}`}>
              {e ? <span className="kp-e">{e}</span> : null}{t}
            </li>
          ))}
        </ul>
        <p className="kp-kicker" data-reveal>+ it keeps you looking good <span className="kp-e">🍑</span></p>
        <div data-reveal="tile" style={at(120, { '--rise': '10px' })}><AppStoreBadge className="is-light" /></div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="kp-foot">
      <div className="kp-wrap kp-foot-in">
        <img src={`${PUB}/images/LogoWhite.svg`} alt="Keeep" width="70" height="24" />
        <nav aria-label="Legal">
          <Link to="/privacy-policy">Privacy</Link>
          <Link to="/terms-of-service">Terms</Link>
          <Link to="/feedback">Feedback</Link>
        </nav>
        <p>© {new Date().getFullYear()} Keeep</p>
      </div>
    </footer>
  );
}

export default function LandingV3({ hero = HERO }) {
  const root = useRef(null);

  useEffect(() => {
    document.documentElement.classList.add('kp-doc');
    const prevTitle = document.title;
    document.title = 'Keeep · Stick to your workout goals with your people';
    return () => {
      document.documentElement.classList.remove('kp-doc');
      document.title = prevTitle;
    };
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return undefined;
    const items = el.querySelectorAll('[data-reveal]');
    if (typeof IntersectionObserver === 'undefined') {
      items.forEach((n) => n.classList.add('is-in'));
      return undefined;
    }
    const watch = (n) => {
      if (!n.classList.contains('is-in')) io.observe(n);
    };
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    );
    items.forEach(watch);
    // Section 2 swaps its layout at 960px; pick up whatever it mounts.
    const mo = typeof MutationObserver === 'undefined' ? null : new MutationObserver((muts) => {
      muts.forEach((m) => m.addedNodes.forEach((n) => {
        if (n.nodeType !== 1) return;
        if (n.matches('[data-reveal]')) watch(n);
        n.querySelectorAll('[data-reveal]').forEach(watch);
      }));
    });
    if (mo) mo.observe(el, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      if (mo) mo.disconnect();
    };
  }, []);

  return (
    <div className="kp" ref={root}>
      <Nav />
      <main>
        <Hero hero={hero} />
        <FutureYou />
        <Social />
        <WhyItWorks />
        <Rounds />
        <Payoff />
      </main>
      <Footer />
    </div>
  );
}
