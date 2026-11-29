import React, { useEffect, useRef, useState } from 'react';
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
  dev: '#E67E22', ana: '#2874A6', leo: '#C0392B', rui: '#1E8449', dad: '#6C3483',
};

const PACE = {
  g: { color: '#66EBB1', dot: '🟢', title: 'You’re on pace' },
  y: { color: '#FFD562', dot: '🟡', title: 'Getting tight on time' },
  o: { color: '#FE6B00', dot: '🟠', title: 'No room for error' },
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
function Phone({ title, sub, time = '9:41', children, composer = true, className = '', style }) {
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

function SysLine({ children }) {
  return <p className="kp-sys">{children}</p>;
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
const Plaque = React.forwardRef(function Plaque({ name = 'Alex', n = 12, by = '31 December', className = '', style }, ref) {
  return (
    <div className={`kp-plq ${className}`} ref={ref} style={style}>
      <div className="kp-plq-bevel">
        <div className="kp-plq-frame">
          <span className="kp-plq-f1" />
          <span className="kp-plq-f2" />
          <span className="kp-plq-gl" />
          <div className="kp-plq-text">
            <p className="kp-plq-oath">
              I, <b>{name}</b>, commit{' '}to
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

function useHolo(plaqueRef, areaRef) {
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
  }, [plaqueRef, areaRef]);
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
        <a className="kp-logo" href="#top" aria-label="Keeep, back to top">
          <img src={`${PUB}/images/LogoWhite.svg`} alt="Keeep" width="82" height="28" />
        </a>
        <a className="kp-nav-cta" href={APP_STORE_URL} target="_blank" rel="noopener noreferrer">Get the app</a>
      </div>
    </nav>
  );
}

function Hero() {
  return (
    <header className="kp-hero kp-field" id="top">
      <div className="kp-wrap kp-hero-top">
        <div className="kp-hero-copy">
          <h1 className="kp-h1" data-reveal>
            Get <em>10x better</em> at sticking to your workout goals.
          </h1>
          <p className="kp-hero-sub" data-reveal style={at(120, { '--rise': '10px' })}>Whatever they are.</p>
        </div>
        <div className="kp-hero-cta" data-reveal style={at(200, { '--rise': '8px' })}>
          <AppStoreBadge />
          <p className="kp-note">For iPhone. Works with Apple Health.</p>
        </div>
      </div>
      <div className="kp-wrap kp-bento">
        <figure className="kp-tile kp-t-run" data-reveal="tile" style={at(260)}>
          <img src={asset('photos/run-dawn.webp')} alt="A runner on a quiet road at sunrise" />
          {/* its own trigger, so the messages arrive when the chat is actually seen */}
          <div className="kp-tile-chat" aria-hidden="true" data-reveal="group">
            <Bub who="Bea" className="kp-beat" style={at(450, { '--rise': '8px', '--from': 0.96 })}>6am loop. Who’s in?</Bub>
            <Bub me className="kp-beat" style={at(1050, { '--rise': '8px', '--from': 0.96 })}>In <span className="kp-e">🙋</span></Bub>
          </div>
        </figure>
        <div className="kp-tile kp-t-alarm" data-reveal="tile" style={at(320)} aria-label="An alarm set for 6:00 on Monday" role="img">
          <span className="kp-al-d">Monday</span>
          <b className="kp-al-t">6:00</b>
          <span className="kp-al-l">Alarm <i className="kp-toggle" /></span>
        </div>
        <figure className="kp-tile kp-t-swim" data-reveal="tile" style={at(370)}>
          <img src={asset('photos/swim.webp')} alt="A swimmer doing laps in an outdoor pool" />
        </figure>
        <figure className="kp-tile kp-t-climb" data-reveal="tile" style={at(410)}>
          <img src={asset('photos/climb.webp')} alt="A climber reaching for a hold on a bouldering wall" />
        </figure>
        <figure className="kp-tile kp-t-group" data-reveal="tile" style={at(440)}>
          <img src={asset('photos/group-run.webp')} alt="Four friends running together along a river at sunset" />
        </figure>
      </div>
    </header>
  );
}

function StepPlaque() {
  const plq = useRef(null);
  const area = useRef(null);
  useHolo(plq, area);
  return (
    <Stage w={460} h={560} label="The goal plaque in a group chat: I, Alex, commit to 12 total workouts by 31 December." innerRef={area} className="kp-stage-plq">
      <Phone title="No Flake Zone" sub={<>Round 1 · <PaceDot /> 9 days left</>} className="kp-ph-a" composer={false}>
        <SysLine>Future you joined the chat</SysLine>
        <Bub who="Bea">December round. Who’s in?</Bub>
        <Bub who="Tom">In. 3 a week, for real this time</Bub>
        <Bub me>Here’s my goal <span className="kp-e">👇</span></Bub>
        <div className="kp-plq-ghost" />
      </Phone>
      <div className="kp-callout kp-co-plq kp-beat" style={at(220, { '--rise': '18px' })}>
        <Plaque ref={plq} />
        <span className="kp-xtag kp-x1 kp-beat" style={at(560, { '--rise': '4px', '--from': 1 })}><i />A number</span>
        <span className="kp-xtag kp-x2 kp-beat" style={at(640, { '--rise': '4px', '--from': 1 })}><i />A deadline</span>
        <span className="kp-xtag kp-x3 kp-beat" style={at(700, { '--rise': '4px', '--from': 1 })}><i />Where they can see it</span>
      </div>
      <span className="kp-sticker kp-st-eyes kp-beat kp-beat-fade" style={at(760)}>👀</span>
    </Stage>
  );
}

function StepNotice() {
  return (
    <Stage w={460} h={650} label="Friends reply to the goal: LFG, and Holding you to it. The pacer shows 8 of 12 workouts with 9 days left, on pace.">
      <Phone title="No Flake Zone" sub={<>Round 1 · <PaceDot /> 9 days left</>} className="kp-ph-b" composer={false}>
        <Plaque className="kp-plq-mini" />
        <Bub who="Kim">LFG!</Bub>
        <Bub who="Ria"><span className="kp-e">💪💪💪</span></Bub>
        <Bub who="Bea">Holding you to it <span className="kp-e">👀</span></Bub>
      </Phone>
      <div className="kp-callout kp-co-react kp-beat" style={at(480, { '--rise': '0px', '--from': 0.92 })}><span className="kp-react kp-react-lg"><span className="kp-e">👀</span> 2 <span className="kp-e">🔥</span> 1</span></div>
      <div className="kp-callout kp-co-bub kp-beat" style={at(220, { '--rise': '16px', '--from': 0.96 })}><Bub who="Bea" className="kp-bub-lg">Holding you to it <span className="kp-e">👀</span></Bub></div>
      <div className="kp-callout kp-co-pace kp-beat" style={at(600, { '--rise': '16px' })}>
        <PaceCard done={8} total={12} days="9 days left" tip="Aim for a workout every 2 days or so to stay on the green" />
      </div>
    </Stage>
  );
}

function StepBoard() {
  return (
    <Stage w={460} h={500} label="The round leaderboard: Sam 10 of 12, Ria 9, You 8, Kim 5, Bo 3.">
      <Phone title="No Flake Zone" sub={<>Round 1 · <PaceDot /> 9 days left</>} className="kp-ph-c" composer={false}>
        <div className="kp-blurred">
          <Bub who="Bo">Rest day for me <span className="kp-e">😅</span></Bub>
          <Bub me>Not too long, Bo <span className="kp-e">👀</span></Bub>
          <Bub who="Sam">Leg day <span className="kp-e">✅</span></Bub>
        </div>
      </Phone>
      <div className="kp-callout kp-co-lb kp-beat" style={at(220, { '--rise': '18px' })}><Leaderboard /></div>
    </Stage>
  );
}

function FutureYou() {
  const steps = [
    {
      key: 'plaque',
      h: 'Put it out there.',
      p: 'A number and a deadline, posted where your people can see it. Putting it off gets a lot harder.',
      stage: <StepPlaque />,
    },
    {
      key: 'notice',
      h: 'Your people notice.',
      p: 'They react, they reply, they hold you to it. And the pacer tells you, honestly, whether you’re on track.',
      stage: <StepNotice />,
    },
    {
      key: 'board',
      h: 'Always visible.',
      p: 'Your progress, or lack of it, is always there for the group to see.',
      stage: <StepBoard />,
    },
  ];
  return (
    <section className="kp-s2 kp-field-deep" aria-labelledby="s2-h">
      <div className="kp-wrap kp-s2-intro">
        <p className="kp-sys kp-sys-dark" data-reveal="fade">Future you joined the chat</p>
        <h2 className="kp-h2" id="s2-h" data-reveal>
          <span className="kp-dim">In your head, it’s a plan.</span> In the group, it’s a commitment.
        </h2>
        <p className="kp-lede" data-reveal style={at(120, { '--rise': '10px' })}>
          When there’s someone you don’t want to disappoint, you get 10x better at committing.
        </p>
      </div>
      <div className="kp-wrap kp-steps">
        {steps.map((s, i) => (
          <article className={`kp-step ${i % 2 ? 'is-flip' : ''}`} key={s.key}>
            <div className="kp-step-copy" data-reveal style={at(0, { '--rise': '14px' })}>
              <span className="kp-step-n">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="kp-h3">{s.h}</h3>
              <p className="kp-lede">{s.p}</p>
            </div>
            <div className="kp-step-vis" data-reveal="stage" style={at(80)}>{s.stage}</div>
          </article>
        ))}
      </div>
    </section>
  );
}

const CHATS = [
  {
    label: 'Family',
    title: 'Dad Bod Exit Strategy',
    members: 'Dad, Tom, You',
    time: '7:42',
    body: (
      <>
        <span className="kp-day">Today</span>
        <WorkoutCard who="Dad" date="Dec 4" count="9/12" source="Apple Watch" duration="45 min" type="Strength" map={false} compact caption="Dad strength era" />
        <Bub who="Tom" time="7:31">Dad’s on 9. Not a drill <span className="kp-e">👀</span></Bub>
        <Bub me time="7:38">Who taught him supersets</Bub>
        <Bub who="Dad" time="7:42">YouTube <span className="kp-e">💪</span></Bub>
      </>
    ),
  },
  {
    label: 'Your friend group',
    title: 'Beach Butt Committee 🍑',
    members: 'Dev, Ana, Leo, You',
    time: '9:15',
    body: (
      <>
        <span className="kp-day">Today</span>
        <Bub who="Dev" time="9:02">Riverside loop, Saturday 8am. Who’s in?</Bub>
        <Bub who="Ana" time="9:04">In <span className="kp-e">🙋</span></Bub>
        <Bub who="Leo" time="9:10">In, if it’s not raining</Bub>
        <Bub me time="9:15">It’s never raining, Leo</Bub>
      </>
    ),
  },
  {
    label: 'Your significant other',
    title: 'Sweathearts',
    members: 'Sam, You',
    time: '8:05',
    body: (
      <>
        <span className="kp-day">Today</span>
        <Bub who="Sam" time="6:41">Leg day at 7?</Bub>
        <Bub me time="6:43">Only if you spot me</Bub>
        <Bub who="Sam" time="6:44">Deal. Don’t be late <span className="kp-e">😤</span></Bub>
        <WorkoutCard who="Sam" date="Dec 4" count="7/10" source="Apple Watch" duration="52 min" type="Strength" map={false} compact />
        <Bub me time="8:05">Same time Thursday?</Bub>
      </>
    ),
  },
  {
    label: 'Someone you want to reach out to',
    title: 'Long Time No Gym',
    members: 'Kim, You',
    time: '18:20',
    body: (
      <>
        <span className="kp-day">Today</span>
        <Bub me time="17:02">Been meaning to text you. Keep me honest this month?</Bub>
        <Bub who="Kim" time="17:09">Only if you keep me honest too <span className="kp-e">😍</span></Bub>
        <WorkoutCard who="Kim" date="Dec 4" count="1/8" source="Concept2" duration="40 min" type="Rowing" map={false} compact />
        <Bub me time="18:20">Saturday on the river?</Bub>
      </>
    ),
  },
  {
    label: 'A friend',
    title: 'Stride or Die 🏃',
    members: 'Rui, You · Lisbon ↔ NYC',
    time: '12:11',
    body: (
      <>
        <span className="kp-day">Today</span>
        <WorkoutCard who="Rui" date="Dec 4" count="6/12" source="Strava" duration="41 min" type="Running" compact caption="NYC, 6:40am" />
        <Bub who="Rui" time="11:52">Done before you’re even up <span className="kp-e">☀️</span></Bub>
        <Bub me time="12:10">Lunch run. Watch me</Bub>
        <Bub who="Rui" time="12:11"><span className="kp-e">👀</span></Bub>
      </>
    ),
  },
];

/* From the app's group-name suggestions; the ones in the carousel and the
   "skip" ones (landing copy rule) are left out. */
const MORE_NAMES = [
  'In Our Fit Era', 'Netflix & Lift 🍿', 'No Flake Zone', 'Cardio & Chill', 'Hot Girl Walk Club 🚶‍♀️',
  'Cheaper Than Therapy 🛋️', 'Definitely Just Gym Friends', 'Bae Watch', 'An Excuse to Hang Out',
  'The Show Up Club', 'Boo Camp', 'Skin in the Game', 'Sweat Equity', 'Dad Bods Anonymous',
];

function Social() {
  const track = useRef(null);
  const [active, setActive] = useState(0);
  const [edges, setEdges] = useState({ start: true, end: false });

  useEffect(() => {
    const el = track.current;
    if (!el) return undefined;
    const update = () => {
      const slides = [...el.querySelectorAll('.kp-slide')];
      const left = el.scrollLeft;
      let best = 0;
      let bestD = Infinity;
      slides.forEach((s, i) => {
        const d = Math.abs(s.offsetLeft - el.offsetLeft - parseFloat(getComputedStyle(el).scrollPaddingLeft || 0) - left);
        if (d < bestD) { bestD = d; best = i; }
      });
      setActive(best);
      setEdges({ start: left <= 4, end: left + el.clientWidth >= el.scrollWidth - 4 });
    };
    update();
    el.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      el.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  const go = (i) => {
    const el = track.current;
    const slides = el ? el.querySelectorAll('.kp-slide') : [];
    const target = slides[Math.max(0, Math.min(slides.length - 1, i))];
    if (!target) return;
    const pad = parseFloat(getComputedStyle(el).scrollPaddingLeft || 0);
    const left = target.offsetLeft - el.offsetLeft - pad;
    if (typeof el.scrollTo === 'function') {
      el.scrollTo({ left, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    } else {
      el.scrollLeft = left;
    }
  };

  return (
    <section className="kp-s3 kp-sheet" aria-labelledby="s3-h">
      <div className="kp-wrap kp-center">
        <h2 className="kp-h2" id="s3-h" data-reveal>It’s all about who is in the chat with you.</h2>
        <p className="kp-lede" data-reveal style={at(120, { '--rise': '10px' })}>
          Accountability works best with people you care about. Make your workouts a side quest you share with them.
        </p>
      </div>
      <div className="kp-carousel">
        <div className="kp-band" style={{ backgroundImage: `url(${asset('photos/stretch.webp')})` }} aria-hidden="true" />
        <div className="kp-ctrack" ref={track} tabIndex={0} role="region" aria-roledescription="carousel" aria-label="Example group chats">
          {CHATS.map((c, i) => (
            <figure className="kp-slide" key={c.title} aria-label={`${i + 1} of ${CHATS.length}: ${c.label}`}>
              <figcaption className="kp-slabel">{c.label}</figcaption>
              <Phone title={c.title} sub={c.members} time={c.time}>{c.body}</Phone>
            </figure>
          ))}
        </div>
        <div className="kp-wrap kp-cnav">
          <button type="button" className="kp-cbtn" onClick={() => go(active - 1)} disabled={edges.start} aria-label="Previous chat">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M12.5 4.5 7 10l5.5 5.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <div className="kp-dots">
            {CHATS.map((c, i) => (
              <button key={c.title} type="button" className={i === active ? 'is-on' : ''} onClick={() => go(i)} aria-label={`Show ${c.label}`} aria-current={i === active ? 'true' : undefined} />
            ))}
          </div>
          <button type="button" className="kp-cbtn" onClick={() => go(active + 1)} disabled={edges.end} aria-label="Next chat">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M7.5 4.5 13 10l-5.5 5.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </div>
      </div>
      <div className="kp-names">
        <p className="kp-wrap kp-names-h" id="s3-names" data-reveal>Give yours a name. Need one? The app has ideas.</p>
        <ul className="kp-name-list" aria-labelledby="s3-names" data-reveal="tile" style={at(100, { '--rise': '10px' })}>
          {MORE_NAMES.map((n) => <li key={n}>{n}</li>)}
        </ul>
      </div>
    </section>
  );
}

function Health() {
  return (
    <section className="kp-s4 kp-field" aria-labelledby="s4-h">
      <div className="kp-wrap kp-split">
        <div className="kp-split-copy">
          <h2 className="kp-h2" id="s4-h" data-reveal>Your workouts, in the chat. Automatically.</h2>
          <p className="kp-lede" data-reveal style={at(120, { '--rise': '10px' })}>
            Connect Apple Health and your workouts come in on their own, from whatever app or watch you use. Share your proof with the group.
          </p>
        </div>
        <div className="kp-split-vis" data-reveal="stage" style={at(160)}>
          <Stage w={460} h={640} label="Workout apps pour into Apple Health, which becomes a shared workout card: Running, 35 minutes, from adidas Running, 2 of 12 done." className="kp-stage-health">
            <img className="kp-montage kp-beat" style={at(120, { '--rise': '16px' })} src={asset('img/health-montage.webp')} alt="" />
            {/* the card comes out of the Health icon, so it moves down */}
            <div className="kp-callout kp-co-work kp-beat" style={at(560, { '--rise': '-18px' })}>
              <WorkoutCard who="You" date="Dec 4" count="2/12" source="adidas Running" duration="35 min" type="Running" caption="Second workout innnnn!" reactions={<><span className="kp-e">🔥</span> 2</>} />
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
        <h2 className="kp-h2" id="s5-h" data-reveal>Consistency is where all the gains are. It’s also where most people fall off.</h2>
        <p className="kp-lede" data-reveal style={at(120, { '--rise': '10px' })}>
          Life happens: busy months, colds, rainy days, bad days. Some months you need an extra push. Accountability keeps you on top of it, and a new round every month lets you fit your goal to your life without letting the habit fade.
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
        <h2 className="kp-h2" id="s6-h" data-reveal>Being consistently active is a miracle drug.</h2>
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
    items.forEach((n) => io.observe(n));
    return () => io.disconnect();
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
