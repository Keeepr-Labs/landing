import React, { useEffect, useMemo, useRef, useState } from 'react';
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

function StatusBar({ time }) {
  return (
    <div className="kp-sb">
      <span>{time}</span>
      <span className="kp-sb-ic">
        <svg width="17" height="11" viewBox="0 0 18 11"><rect x="0" y="7" width="3" height="4" rx="1" /><rect x="5" y="5" width="3" height="6" rx="1" /><rect x="10" y="2.5" width="3" height="8.5" rx="1" /><rect x="15" y="0" width="3" height="11" rx="1" /></svg>
        <svg width="25" height="12" viewBox="0 0 26 12"><rect x=".5" y=".5" width="22" height="11" rx="3.5" fill="none" stroke="currentColor" opacity=".45" /><rect x="2" y="2" width="17" height="8" rx="2" /><rect x="24" y="4" width="1.6" height="4" rx=".8" opacity=".45" /></svg>
      </span>
    </div>
  );
}

function PaceDot({ pace = 'g' }) {
  return <i className="kp-pdot" style={{ background: PACE[pace].color }} />;
}

/* The chat screen: the purple frame (status bar, header) over the grey200 list. */
function Phone({ title, sub, time = '9:41', children, composer = true, headerWidget = null, widgetOpen = false, className = '', style }) {
  return (
    <div className={`kp-phone ${className}`} style={style}>
      <div className="kp-phone-screen">
        <div className="kp-phone-head">
          <StatusBar time={time} />
          <span className="kp-island" />
          <div className="kp-chead">
            <svg className="kp-back" width="10" height="17" viewBox="0 0 10 17" fill="none"><path d="M8.5 1.5 1.5 8.5l7 7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <div className="kp-chead-t">
              <b>{title}</b>
              {sub ? <span>{sub}</span> : null}
            </div>
            <span className="kp-chead-sp" />
          </div>
          {headerWidget ? (
            <div className={`kp-hwidget ${widgetOpen ? 'is-open' : ''}`}>
              <div>{headerWidget}</div>
            </div>
          ) : null}
        </div>
        <div className="kp-cbody">{children}</div>
        {composer ? (
          <div className="kp-composer">
            <span>Type your message</span>
            <span className="kp-fab">+1</span>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function Bub({ who, me, children, time, className = '', style }) {
  return (
    <div className={`kp-bub ${me ? 'is-me' : ''} ${className}`} style={style}>
      <span className="kp-who" style={me ? undefined : { color: NAME[(who || '').toLowerCase()] || '#6B6779' }}>
        {me ? 'You' : who}
      </span>
      <p>{children}</p>
      {time ? <span className="kp-time">{time}</span> : null}
    </div>
  );
}

function Check() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="6" fill="#66EBB1" /><path d="M3.4 6.2 5.2 8l3.4-3.6" stroke="#0C3B27" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
  );
}

/* NewWorkoutMessage: a square card of proof. The map is a run; other
   workouts sit on the app's background2 pattern. */
function WorkoutCard({ who = 'Kim', date = 'Dec 4', count = '8/12', source, duration, type, caption, reactions, map = true, compact = false, className = '' }) {
  return (
    <div className={`kp-wcard ${compact ? 'is-compact' : ''} ${map ? 'is-map' : 'is-pattern'} ${className}`}>
      <img className="kp-wcard-bg" src={asset(map ? 'img/run-map.webp' : 'img/pattern.webp')} alt="" loading="lazy" />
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
            <span>workouts completed</span>
          </div>
        </div>
        <span className="kp-devdata"><Check />Device Data</span>
        <dl className="kp-wcard-grid">
          <div><dt>Source</dt><dd>{source}</dd></div>
          <div><dt>Duration</dt><dd>{duration}</dd></div>
          <div className="kp-wcard-type"><dt>Type</dt><dd>{type}</dd></div>
        </dl>
      </div>
      {caption ? <p className="kp-wcard-cap">{caption}</p> : null}
      {reactions ? <span className="kp-react">{reactions}</span> : null}
    </div>
  );
}

/* GoalPlaque. The material (enamel, two foils, glare, keyline) is the app's
   plaque.html, verbatim. The tilt follows the pointer; with no pointer it
   drifts for a few seconds after coming into view, then settles flat, so
   nothing keeps moving on its own (WCAG 2.2.2). */
/* With no name it reads "I commit to": on the site we don't know who's reading. */
const Plaque = React.forwardRef(function Plaque({ name = null, n = 12, by = '31 December', className = '', style }, ref) {
  return (
    <div className={`kp-plq ${className}`} ref={ref} style={style}>
      <div className="kp-plq-bevel">
        <div className="kp-plq-frame">
          <span className="kp-plq-f1" />
          <span className="kp-plq-f2" />
          <span className="kp-plq-gl" />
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
    if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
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

/* An auto-advancing index that pauses for reduced motion, when the user asks,
   when the tab is hidden and while its element is off screen. */
function useAutoplay(count, ms, ref) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(prefersReducedMotion);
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
    t = setTimeout(tick, ms);
    return () => clearTimeout(t);
  }, [i, paused, seen, count, ms]);
  return { i, setI, paused, setPaused, running: !paused && seen };
}

function PlayPause({ paused, onToggle, what }) {
  return (
    <button type="button" className="kp-pp" onClick={onToggle} aria-label={paused ? `Play ${what}` : `Pause ${what}`}>
      {paused ? (
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3.5 2.2v9.6a.6.6 0 0 0 .9.5l7.6-4.8a.6.6 0 0 0 0-1L4.4 1.7a.6.6 0 0 0-.9.5Z" fill="currentColor" /></svg>
      ) : (
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><rect x="3" y="2" width="3" height="10" rx="1" fill="currentColor" /><rect x="8" y="2" width="3" height="10" rx="1" fill="currentColor" /></svg>
      )}
    </button>
  );
}

/* Each photo carries its own short exchange, placed clear of the face:
   a question, your reply, a reaction. l/t place it on desktop (% of the
   hero); x is the subject's spot across the photo, kept in a tall crop. */
const HERO_MS = 6000;
const HERO = [
  {
    key: 'run', alt: 'A runner at speed along a city waterfront at dusk', l: 76, t: 50, x: 62,
    alarm: { day: 'Monday', time: '6:00' },
    q: { who: 'Bea', text: '6am loop. Who’s in?', time: '5:52' },
    a: { text: <>Already up <E>🙋</E></>, time: '5:53' },
    r: <E>🔥</E>,
  },
  {
    key: 'yoga', alt: 'A man flowing through a yoga sequence on a rooftop at sunrise', l: 46, t: 58, x: 64,
    q: { who: 'Mia', text: 'Sunday flow at 9?', time: '8:12' },
    a: { text: <>Only if brunch after <E>🥞</E></>, time: '8:14' },
    r: <><E>😂</E> 2</>,
  },
  {
    key: 'climb', alt: 'A climber lunging for a hold on a bouldering wall, chalk in the air', l: 44, t: 60, x: 74,
    q: { who: 'Tom', text: 'Bouldering after work?', time: '16:40' },
    a: { text: 'V4 or bust', time: '16:41' },
    r: <E>💪</E>,
  },
  {
    key: 'cycle', alt: 'A cyclist riding fast through city lights at dusk', l: 54, t: 66, x: 60,
    q: { who: 'Dev', text: 'Hill repeats, Saturday 7am', time: '21:05' },
    a: { text: 'My legs say no. I say yes', time: '21:09' },
    r: <><E>🔥</E> 3</>,
  },
  {
    key: 'box', alt: 'A woman throwing a punch at a heavy bag in a boxing gym', l: 42, t: 60, x: 66,
    q: { who: 'Ana', text: <>Boxing at 7. No flaking <E>👀</E></>, time: '17:30' },
    a: { text: <>Gloves are already in the car <E>🥊</E></>, time: '17:31' },
    r: <E>👊</E>,
  },
  {
    key: 'swim', alt: 'A swimmer mid stroke in a lit pool at dusk', l: 40, t: 62, x: 80,
    q: { who: 'Leo', text: 'Lap swim at noon?', time: '10:20' },
    a: { text: 'Lane 3 is mine', time: '10:22' },
    r: <E>😂</E>,
  },
];

function HeroBub({ who, me, children, time, className = '', style }) {
  return (
    <div className={`kp-hb ${me ? 'is-me' : ''} ${className}`} style={style}>
      {me ? null : <span className="kp-hb-who" style={{ color: NAME[who.toLowerCase()] }}>{who}</span>}
      <p>{children}</p>
      <span className="kp-hb-time">{time}{me ? <svg width="16" height="10" viewBox="0 0 16 10" aria-hidden="true"><path d="M1 5.2 3.8 8 10 1.6M6.6 8 13.2 1.6" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg> : null}</span>
    </div>
  );
}

function Hero() {
  const ref = useRef(null);
  const { i, setI, paused, setPaused, running } = useAutoplay(HERO.length, HERO_MS, ref);
  return (
    <header className={`kp-hero ${running ? 'is-running' : ''}`} id="top" ref={ref}>
      <div className="kp-hero-bg">
        {HERO.map((s, k) => (
          <img
            key={s.key}
            className={k === i ? 'is-on' : ''}
            src={asset(`hero/${s.key}.webp`)}
            style={{ objectPosition: `${s.x}% 50%` }}
            srcSet={`${asset(`hero/${s.key}-sm.webp`)} 960w, ${asset(`hero/${s.key}.webp`)} 1536w`}
            sizes="100vw"
            alt={k === i ? s.alt : ''}
            aria-hidden={k === i ? undefined : 'true'}
            fetchPriority={k === 0 ? 'high' : undefined}
            loading={k < 2 ? 'eager' : 'lazy'}
          />
        ))}
        <div className="kp-hero-scrim" />
      </div>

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
      </div>

      <div className="kp-hero-chats" aria-hidden="true">
        {HERO.map((s, k) => (
          <div key={s.key} className={`kp-hc ${k === i ? 'is-on' : ''}`} style={{ '--l': `${s.l}%`, '--t': `${s.t}%` }}>
            {s.alarm ? (
              <div className="kp-alarm" style={at(150)}>
                <span>{s.alarm.day}</span>
                <b>{s.alarm.time}</b>
                <span className="kp-alarm-l">Alarm <i className="kp-toggle" /></span>
              </div>
            ) : null}
            <HeroBub who={s.q.who} time={s.q.time} style={at(s.alarm ? 500 : 450)}>{s.q.text}</HeroBub>
            <div className="kp-hb-wrap" style={at(s.alarm ? 1100 : 1050)}>
              <HeroBub me time={s.a.time}>{s.a.text}</HeroBub>
              <span className="kp-hb-react" style={at(s.alarm ? 1550 : 1500)}>{s.r}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="kp-hero-ctl">
        <div className="kp-hero-dots">
          {HERO.map((s, k) => (
            <button
              key={s.key}
              type="button"
              className={k === i ? 'is-on' : ''}
              onClick={() => setI(k)}
              aria-label={`Show photo ${k + 1} of ${HERO.length}`}
              aria-current={k === i ? 'true' : undefined}
            >
              <i style={{ animationDuration: `${HERO_MS}ms` }} />
            </button>
          ))}
        </div>
        <PlayPause paused={paused} onToggle={() => setPaused((v) => !v)} what="the photos" />
      </div>
    </header>
  );
}

/* ------------------------------------------------------------------ section 2 */

/* One chat thread, the wireframe's spine: it fills in as you read. Step 0 is
   the group itself, 1 adds your goal, 2 opens the round's leaderboard in the
   header, where it lives in the app. */
function ThreadPhone({ step, plaqueRef, className = '' }) {
  return (
    <Phone
      title="No Flake Zone"
      sub="Bea, Tom, Kim, Sam, Bo, You"
      time="9:07"
      className={`kp-tphone ${className}`}
      headerWidget={<Leaderboard className="kp-lb-head" />}
      widgetOpen={step >= 2}
    >
      <span className="kp-day">Yesterday</span>
      <Bub who="Sam" time="20:14">November: 10 out of 10 <E>✅</E></Bub>
      <Bub who="Bo" time="20:31">Show-off <E>😂</E></Bub>
      <span className="kp-day">Today</span>
      <Bub who="Bea" time="9:02">December round. Who’s in?</Bub>
      <Bub who="Tom" time="9:04">In. 3 a week, for real this time</Bub>
      {step >= 1 ? (
        <>
          <Bub me time="9:06" className="kp-in" style={at(0)}>Here’s my goal <E>👇</E></Bub>
          <div className="kp-plq-msg kp-in" style={at(140)}>
            <Plaque ref={plaqueRef} />
            <span className="kp-react kp-plq-react"><E>👀</E> 2 <E>🔥</E> 1</span>
          </div>
          <Bub who="Kim" time="9:07" className="kp-in" style={at(520)}>LFG!</Bub>
        </>
      ) : null}
    </Phone>
  );
}

/* The plaque's X-ray: labels to the left of the phone, each with a dashed
   leader to the part it names. Measured, because the thread moves. */
function useXray(on, wrapRef, phoneRef) {
  const [tags, setTags] = useState(null);
  useEffect(() => {
    if (!on) { setTags(null); return undefined; }
    const measure = () => {
      const wrap = wrapRef.current;
      const phone = phoneRef.current;
      if (!wrap || !phone) return;
      const num = phone.querySelector('.kp-plq-num');
      const by = phone.querySelector('.kp-plq-by');
      if (!num || !by) return;
      const w = wrap.getBoundingClientRect();
      const ph = phone.getBoundingClientRect();
      const mk = (el) => {
        const r = el.getBoundingClientRect();
        return { y: r.top + r.height / 2 - w.top, right: w.right - ph.left + 18, line: r.left - ph.left + 18 };
      };
      setTags({ num: mk(num), by: mk(by) });
    };
    const t = setTimeout(measure, 760);
    window.addEventListener('resize', measure);
    return () => { clearTimeout(t); window.removeEventListener('resize', measure); };
  }, [on, wrapRef, phoneRef]);
  return tags;
}

const STEPS = [
  {
    key: 'goal',
    h: 'Personal goals, made public',
    p: 'Keep yourself accountable and at the top of your game',
  },
  {
    key: 'board',
    h: 'Everyone’s progress, or lack thereof, always on display',
    p: 'The round’s leaderboard sits at the top of the chat, for the whole group to see',
  },
];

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

function FutureYou() {
  const wide = useMedia('(min-width: 960px)');
  const rows = useRef([]);
  const wrap = useRef(null);
  const phoneBox = useRef(null);
  const plq = useRef(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!wide || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setStep(Number(e.target.dataset.step));
        });
      },
      { rootMargin: '-48% 0px -48% 0px' },
    );
    rows.current.forEach((r) => r && io.observe(r));
    return () => io.disconnect();
  }, [wide]);

  useHolo(plq, phoneBox, wide && step >= 1);
  const tags = useXray(wide && step === 1, wrap, phoneBox);

  const intro = (
    <>
      <h2 className="kp-h2" id="s2-h" data-reveal>
        <span>In your head, it’s a plan.</span> <span>In a group chat, it’s a commitment</span>
      </h2>
      <div data-reveal style={at(160, { '--rise': '10px' })}><TenX /></div>
    </>
  );

  return (
    <section className="kp-s2 kp-field-deep" aria-labelledby="s2-h">
      {wide ? (
        <div className="kp-wrap kp-thread">
          <div className="kp-thread-copy">
            <div className="kp-trow is-intro" data-step="0" ref={(el) => { rows.current[0] = el; }}>{intro}</div>
            {STEPS.map((s, k) => (
              <div className="kp-trow" data-step={k + 1} key={s.key} ref={(el) => { rows.current[k + 1] = el; }}>
                <h3 className="kp-h3" data-reveal>{s.h}</h3>
                <p className="kp-lede" data-reveal style={at(120, { '--rise': '10px' })}>{s.p}</p>
              </div>
            ))}
          </div>
          <div className="kp-thread-vis">
            <div className="kp-tsticky" ref={wrap} role="img" aria-label="A group chat called No Flake Zone. You post your goal, a plaque that reads I commit to 12 total workouts by 31 December, and the round's leaderboard opens at the top of the chat.">
              <div ref={phoneBox} aria-hidden="true">
                <ThreadPhone step={step} plaqueRef={plq} />
              </div>
              {tags ? (
                <div aria-hidden="true">
                  <span className="kp-xtag kp-xt" style={{ top: tags.num.y, right: tags.num.right, '--line': `${tags.num.line}px` }}><i />A number</span>
                  <span className="kp-xtag kp-xt" style={{ top: tags.by.y, right: tags.by.right, '--line': `${tags.by.line}px`, '--at': '120ms' }}><i />A deadline</span>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : (
        <div className="kp-wrap kp-thread-m">
          <div className="kp-trow-m">{intro}</div>
          <div className="kp-tphone-m" data-reveal="tile" role="img" aria-label="A group chat called No Flake Zone, with Bea asking who's in for the December round">
            <div aria-hidden="true"><ThreadPhone step={0} /></div>
          </div>
          {STEPS.map((s, k) => (
            <React.Fragment key={s.key}>
              <div className="kp-trow-m">
                <h3 className="kp-h3" data-reveal>{s.h}</h3>
                <p className="kp-lede" data-reveal style={at(120, { '--rise': '10px' })}>{s.p}</p>
              </div>
              <div className="kp-tphone-m" data-reveal="tile" role="img" aria-label={k === 0 ? 'You post your goal: I commit to 12 total workouts by 31 December' : 'The round leaderboard open at the top of the chat'}>
                <div aria-hidden="true"><ThreadPhone step={k + 1} /></div>
                {k === 0 ? (
                  <p className="kp-xtags-m" aria-hidden="true"><span className="kp-xtag"><i />A number</span><span className="kp-xtag"><i />A deadline</span></p>
                ) : null}
              </div>
            </React.Fragment>
          ))}
        </div>
      )}

      <div className="kp-wrap kp-pacer">
        <div className="kp-pacer-copy">
          <h3 className="kp-h3" data-reveal>Tools that keep you on track</h3>
          <p className="kp-lede" data-reveal style={at(120, { '--rise': '10px' })}>
            A pacer tells you, honestly, whether you’re on pace for your goal and what it takes to stay there
          </p>
        </div>
        <div className="kp-pacer-vis" data-reveal="stage" style={at(80)}><PacerStack /></div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ section 3 */

/* One kind of person at a time. Each scene cycles through group names from
   the app's suggestion list that fit it ("skip" names left out), then slides
   on to the next. */
const SCENES = [
  {
    label: 'Family',
    names: ['Dad Bod Exit Strategy', 'The Dadbod Redemption', 'Dad Bods Anonymous'],
    members: 'Dad, Tom, You',
    time: '7:42',
    body: (
      <>
        <span className="kp-day">Today</span>
        <WorkoutCard who="Dad" date="Dec 4" count="9/12" source="Apple Watch" duration="45 min" type="Strength" map={false} compact caption="Dad strength era" />
        <Bub who="Tom" time="7:31">Dad’s on 9. Not a drill <E>👀</E></Bub>
        <Bub me time="7:38">Who taught him supersets</Bub>
        <Bub who="Dad" time="7:42">YouTube <E>💪</E></Bub>
      </>
    ),
  },
  {
    label: 'Your friend group',
    names: ['Beach Butt Committee 🍑', 'Netflix & Lift 🍿', 'Cardio & Chill', 'The Show Up Club'],
    members: 'Dev, Ana, Leo, You',
    time: '9:15',
    body: (
      <>
        <span className="kp-day">Today</span>
        <Bub who="Dev" time="9:02">Riverside loop, Saturday 8am. Who’s in?</Bub>
        <Bub who="Ana" time="9:04">In <E>🙋</E></Bub>
        <Bub who="Leo" time="9:10">In, if it’s not raining</Bub>
        <Bub me time="9:15">It’s never raining, Leo</Bub>
      </>
    ),
  },
  {
    label: 'Your significant other',
    names: ['Sweathearts', 'Bae Watch', 'Boo Camp', 'Getting Hot Together'],
    members: 'Sam, You',
    time: '8:05',
    body: (
      <>
        <span className="kp-day">Today</span>
        <Bub who="Sam" time="6:41">Leg day at 7?</Bub>
        <Bub me time="6:43">Only if you spot me</Bub>
        <Bub who="Sam" time="6:44">Deal. Don’t be late <E>😤</E></Bub>
        <WorkoutCard who="Sam" date="Dec 4" count="7/10" source="Apple Watch" duration="52 min" type="Strength" map={false} compact />
        <Bub me time="8:05">Same time Thursday?</Bub>
      </>
    ),
  },
  {
    label: 'Someone you want to reach out to',
    names: ['Long Time No Gym', 'An Excuse to Hang Out', 'Definitely Just Gym Friends'],
    members: 'Kim, You',
    time: '18:20',
    body: (
      <>
        <span className="kp-day">Today</span>
        <Bub me time="17:02">Been meaning to text you. Keep me honest this month?</Bub>
        <Bub who="Kim" time="17:09">Only if you keep me honest too <E>😍</E></Bub>
        <WorkoutCard who="Kim" date="Dec 4" count="1/8" source="Concept2" duration="40 min" type="Rowing" map={false} compact />
        <Bub me time="18:20">Saturday on the river?</Bub>
      </>
    ),
  },
  {
    label: 'The friend who moved away',
    names: ['Stride or Die 🏃', 'Skin in the Game', 'In Our Fit Era'],
    members: 'Rui, You · Lisbon ↔ NYC',
    time: '12:11',
    body: (
      <>
        <span className="kp-day">Today</span>
        <WorkoutCard who="Rui" date="Dec 4" count="6/12" source="Strava" duration="41 min" type="Running" compact caption="NYC, 6:40am" />
        <Bub who="Rui" time="11:52">Done before you’re even up <E>☀️</E></Bub>
        <Bub me time="12:10">Lunch run. Watch me</Bub>
        <Bub who="Rui" time="12:11"><E>👀</E></Bub>
      </>
    ),
  },
];

const NAME_MS = 2200;

function Social() {
  const ref = useRef(null);
  // one tick per name; the scene advances after its last name
  const ticks = useMemo(() => SCENES.flatMap((s, si) => s.names.map((_, ni) => [si, ni])), []);
  const { i, setI, paused, setPaused, running } = useAutoplay(ticks.length, NAME_MS, ref);
  const [scene, nameIdx] = ticks[i];
  const firstTick = (si) => ticks.findIndex(([s]) => s === si);

  return (
    <section className={`kp-s3 kp-sheet ${running ? 'is-running' : ''}`} aria-labelledby="s3-h" ref={ref}>
      <div className="kp-wrap kp-center">
        <h2 className="kp-h2" id="s3-h" data-reveal>It’s all about who is in the chat with you</h2>
      </div>
      <div className="kp-scenes" role="region" aria-roledescription="carousel" aria-label="Example group chats">
        <div className="kp-scenes-track" style={{ transform: `translateX(${-scene * 100}%)` }}>
          {SCENES.map((c, si) => {
            const on = si === scene;
            const name = c.names[on ? nameIdx : 0];
            return (
              <figure
                className={`kp-scene ${on ? 'is-on' : ''}`}
                key={c.label}
                aria-hidden={on ? undefined : 'true'}
                aria-label={`${si + 1} of ${SCENES.length}: ${c.label}`}
              >
                <figcaption className="kp-scene-copy">
                  <span className="kp-slabel">{c.label}</span>
                  <span className="kp-scene-name" aria-live={on && paused ? 'polite' : 'off'}>
                    <span key={name} className="kp-swap">{name}</span>
                  </span>
                </figcaption>
                <div className="kp-scene-phone" aria-hidden="true">
                  <Phone title={<span key={name} className="kp-swap">{name}</span>} sub={c.members} time={c.time}>{c.body}</Phone>
                </div>
              </figure>
            );
          })}
        </div>
      </div>
      <div className="kp-wrap kp-scene-ctl">
        <div className="kp-scene-tabs">
          {SCENES.map((c, si) => (
            <button
              key={c.label}
              type="button"
              className={si === scene ? 'is-on' : ''}
              onClick={() => setI(firstTick(si))}
              aria-label={`Show ${c.label}`}
              aria-current={si === scene ? 'true' : undefined}
            >
              <i style={si === scene ? { '--n': c.names.length, '--k': nameIdx, animationDuration: `${NAME_MS}ms` } : undefined} />
            </button>
          ))}
        </div>
        <PlayPause paused={paused} onToggle={() => setPaused((v) => !v)} what="the chats" />
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ section 4 */

function Health() {
  return (
    <section className="kp-s4 kp-field" aria-labelledby="s4-h">
      <div className="kp-wrap kp-split">
        <div className="kp-split-copy">
          <h2 className="kp-h2" id="s4-h" data-reveal>Your workouts, in the chat. Automatically</h2>
          <p className="kp-lede" data-reveal style={at(120, { '--rise': '10px' })}>
            Proof of your workouts, by default
          </p>
        </div>
        <div className="kp-split-vis" data-reveal="stage" style={at(160)}>
          <Stage w={560} h={1042} label="Workout apps pour into Apple Health. Your run lands in the group chat as a workout card: Running, 35 minutes, from adidas Running, 2 of 12 done, with two fire reactions." className="kp-stage-health">
            <div className="kp-wf kp-beat" style={at(80, { '--rise': '16px' })}>
              <img src={asset('img/waterfall.webp')} alt="" />
            </div>
            <div className="kp-ghost" data-reveal="group">
              <div className="kp-ghost-head">
                <span className="kp-island" />
                <b>In Our Fit Era</b>
                <span>Ana, Leo, You</span>
              </div>
              <div className="kp-ghost-body">
                <Bub who="Ana" time="7:58" className="kp-beat" style={at(360, { '--rise': '10px' })}>Who’s moving today?</Bub>
                <Bub who="Leo" time="8:03" className="kp-beat" style={at(460, { '--rise': '10px' })}>Spin at 6 tonight</Bub>
                <div className="kp-beat kp-ghost-card" style={at(700, { '--rise': '-22px', '--from': 0.96 })}>
                  <WorkoutCard who="You" date="Dec 4" count="2/12" source="adidas Running" duration="35 min" type="Running" caption="Second workout innnnn!" reactions={<><E>🔥</E> 2</>} />
                </div>
                <Bub who="Ana" time="8:41" className="kp-beat" style={at(1100, { '--rise': '10px' })}>Look at you go <E>🔥</E></Bub>
              </div>
            </div>
          </Stage>
        </div>
      </div>
    </section>
  );
}

const ROUNDS = [
  { n: 1, month: 'December', chip: 'This month', done: 7, total: 12 },
  { n: 2, month: 'January', chip: 'Next month', done: 0, total: 14 },
  { n: 3, month: 'February', chip: 'In 2 months', done: 0, total: 10 },
  { n: 4, month: 'March', chip: 'In 3 months', done: 0, total: null },
];

/* Rounds arrive in month order, each with the hop that leads to it; the gaps
   shrink (180, 120, 80ms) so the line reads as one movement. */
const ROUND_AT = [120, 300, 420, 500];
const HOP_AT = ROUND_AT.slice(1).map((ms) => at(ms - 40, { '--rise': '0px', '--from': 1 }));

function RoundCard({ r }) {
  return (
    <div className={`kp-round r${r.n} kp-beat`} style={at(ROUND_AT[r.n - 1], { '--rise': '18px' })}>
      <div className="kp-pace-top">
        <span className="kp-over">Round {r.n} · {r.month}</span>
        <span className="kp-chip">{r.chip}</span>
      </div>
      <div className="kp-pace-arc">
        <Arc frac={r.total ? r.done / r.total : 0} color="#66EBB1" />
        <div className="kp-pace-n">
          {r.n === 1 ? <><b>{r.done}</b><span> / {r.total}</span></> : <b>{r.total || '?'}</b>}
          <small>Workouts</small>
        </div>
      </div>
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
          w={phone ? 360 : 1040}
          h={phone ? 720 : 470}
          className={`kp-stage-rounds ${phone ? 'is-phone' : 'is-wide'}`}
          label="Monthly rounds: round 1 in December is this month, 7 of 12 workouts done; January, February and March follow, each further away."
        >
          <svg className="kp-hops" viewBox={phone ? '0 0 360 720' : '0 0 1040 470'} aria-hidden="true">
            {phone ? (
              <>
                <path d="M300 250 C 360 300, 340 330, 290 345" className="kp-beat" style={HOP_AT[0]} />
                <path d="M110 470 C 40 500, 50 540, 120 560" className="kp-beat" style={HOP_AT[1]} />
                <path d="M290 615 C 340 640, 320 680, 250 690" className="kp-beat is-fade" style={HOP_AT[2]} />
              </>
            ) : (
              <>
                <path d="M330 150 C 380 60, 420 70, 452 108" className="kp-beat" style={HOP_AT[0]} />
                <path d="M700 85 C 740 10, 790 20, 812 52" className="kp-beat" style={HOP_AT[1]} />
                <path d="M995 35 C 1020 0, 1040 0, 1050 10" className="kp-beat is-fade" style={HOP_AT[2]} />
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

export default function LandingV3() {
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
        <Hero />
        <FutureYou />
        <Social />
        <Health />
        <Rounds />
        <Payoff />
      </main>
      <Footer />
    </div>
  );
}
