import { act, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import LandingV3, { HERO, HERO_SCENES, heroStanding } from './LandingV3';

const renderPage = (props = {}) =>
  render(
    <MemoryRouter>
      <LandingV3 {...props} />
    </MemoryRouter>,
  );

// matches: true/false for every query, or a function of the query
const setMatchMedia = (matches) => {
  window.matchMedia = (query) => ({
    matches: typeof matches === 'function' ? matches(query) : matches,
    media: query,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  });
};

afterEach(() => {
  delete window.IntersectionObserver;
  setMatchMedia(false);
  jest.useRealTimers();
  jest.restoreAllMocks();
});

// An observer that reports every element as on screen as soon as it's observed.
const seeEverything = () => {
  window.IntersectionObserver = class {
    constructor(cb) { this.cb = cb; }
    observe(el) { this.cb([{ isIntersecting: true, target: el }]); }
    unobserve() {}
    disconnect() {}
  };
};

test('renders the headline and every App Store link points at the app', () => {
  renderPage();
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/10x better at sticking to your workout goals/i);
  const store = screen.getAllByRole('link', { name: /app store|get the app/i });
  expect(store.length).toBeGreaterThanOrEqual(3);
  store.forEach((a) => expect(a).toHaveAttribute('href', 'https://apps.apple.com/app/id6471142186'));
});

test('without IntersectionObserver, everything is shown at once', () => {
  delete window.IntersectionObserver;
  const { container } = renderPage();
  const hidden = container.querySelectorAll('[data-reveal]:not(.is-in)');
  expect(hidden).toHaveLength(0);
});

test('with IntersectionObserver, content waits until it scrolls into view', () => {
  const observed = [];
  window.IntersectionObserver = class {
    constructor(cb) { this.cb = cb; }
    observe(el) { observed.push(el); }
    unobserve() {}
    disconnect() {}
  };
  const { container } = renderPage();
  expect(observed.length).toBeGreaterThan(0);
  expect(container.querySelectorAll('[data-reveal].is-in')).toHaveLength(0);
});

const wideOnly = (q) => q.includes('min-width: 960px');

test('section 3 is a real phone, close up: who the chat is with, then the names people give it', () => {
  jest.useFakeTimers();
  seeEverything();
  renderPage();
  const s3 = screen.getByRole('heading', { level: 2, name: /who’s in the chat with you/i }).closest('section');
  // the same device as section 2, with the app's header: the name over the round
  expect(s3.querySelector('.kp-dev .kp-scr-head')).not.toBeNull();
  const name = s3.querySelector('.kp-scr-head b');
  // the label shown (the bar also holds a hidden copy of the longest one, to keep its room)
  const who = () => s3.querySelector('.kp-big-who .kp-swap');
  expect(who()).toHaveTextContent('Your partner');
  expect(s3.querySelector('.kp-big-who-room')).toHaveTextContent('Someone you’ve been meaning to text');
  expect(name).toHaveTextContent('Boo Camp');
  expect(within(s3).getByText('Round 1 · 9 days left')).toBeInTheDocument();
  act(() => { jest.advanceTimersByTime(2100); });
  expect(name).toHaveTextContent('Netflix & Gym');
  expect(who()).toHaveTextContent('Your partner');
  // after the partner's names, the next kind of person and their names
  // (one name per tick: each timer is set after the name it follows renders)
  [3, 4, 5, 6].forEach(() => act(() => { jest.advanceTimersByTime(2000); }));
  expect(who()).toHaveTextContent('Someone you’ve been meaning to text');
  expect(name).toHaveTextContent('Long Time No Gym');
  // it cycles on its own: no pause button
  expect(within(s3).queryByRole('button')).toBeNull();
});

test('behind section 3, chat bubbles rise in facing pairs, at different depths, out of the way of screen readers', () => {
  seeEverything();
  renderPage();
  const s3 = screen.getByRole('heading', { level: 2, name: /who’s in the chat with you/i }).closest('section');
  expect(s3.querySelector('.kp-s3-grid')).toBeNull();
  const field = s3.querySelector('.kp-dfz');
  expect(field).toHaveAttribute('aria-hidden', 'true');
  const pairs = [...field.querySelectorAll('.kp-dfz-a')];
  expect(pairs.length).toBeGreaterThanOrEqual(24);
  // each one is two bubbles, one facing the other, like a thread
  pairs.forEach((p) => expect(p.textContent).toBe('💬💬'));
  // nearer ones are bigger and sharper; the far ones blur
  const scales = pairs.map((p) => Math.abs(parseFloat(p.style.transform.match(/scale\((-?[\d.]+)/)[1])));
  expect(Math.max(...scales) - Math.min(...scales)).toBeGreaterThan(0.3);
  expect(pairs.some((p) => /blur\(/.test(p.style.filter))).toBe(true);
  expect(pairs.some((p) => !p.style.filter || p.style.filter === 'none')).toBe(true);
  // some pairs face the other way
  expect(pairs.some((p) => /scale\(-/.test(p.style.transform))).toBe(true);
});

test('the plan line says the group chat, not a group chat', () => {
  renderPage();
  expect(screen.getByText('In the group chat, it’s a commitment')).toBeInTheDocument();
  expect(screen.queryByText(/In a group chat/)).toBeNull();
});

// how long each hero photo stays (the first waits for the page to come in)
const heroMs = (hero = HERO) => hero.slides.map((sl, k) => sl.ms + (k === 0 ? 900 : 0));
const heroAlt = (container) => container.querySelector('.kp-hero-card img.is-on').getAttribute('alt');

test('the photos and chats advance on their own, with no controls under them', () => {
  jest.useFakeTimers();
  seeEverything();
  const { container } = renderPage();
  const ms = heroMs();
  expect(heroAlt(container)).toMatch(/bikes/i);
  act(() => { jest.advanceTimersByTime(ms[0] - 200); });
  expect(heroAlt(container)).toMatch(/bikes/i);
  act(() => { jest.advanceTimersByTime(200); });
  expect(heroAlt(container)).toMatch(/run in the rain/i);
  expect(container.querySelector('.kp-hero-ctl')).toBeNull();
  expect(screen.queryByRole('button', { name: /photo/i })).toBeNull();
  act(() => { jest.advanceTimersByTime(ms[1]); });
  expect(heroAlt(container)).toMatch(/bench/i);
  expect(screen.queryByRole('button', { name: /group names/i })).toBeNull();
});

test('with reduced motion nothing advances on its own', () => {
  jest.useFakeTimers();
  setMatchMedia(true);
  seeEverything();
  const { container } = renderPage();
  act(() => { jest.advanceTimersByTime(20000); });
  expect(heroAlt(container)).toMatch(/bikes/i);
  expect(container.querySelector('.kp-s3 .kp-scr-head b')).toHaveTextContent('Boo Camp');
  expect(container.querySelector('.kp-s3 .kp-big-who .kp-swap')).toHaveTextContent('Your partner');
});

test('no headline, subtitle or body line ends with a full stop', () => {
  setMatchMedia(wideOnly);
  const { container } = renderPage();
  const lines = container.querySelectorAll('h1, h2, h3, .kp-lede, .kp-hero-sub, blockquote, .kp-kicker, .kp-stat-src');
  expect(lines.length).toBeGreaterThan(10);
  lines.forEach((el) => expect(el.textContent.trim()).not.toMatch(/\.$/));
});

// Puts section 2's runway at progress p (0 to 1; below 0 is before it pins) and
// lets the scroll handler run.
const scrollS2To = (container, p) => {
  const run = container.querySelector('.kp-s2-run');
  const h = 3000;
  jest.spyOn(run, 'getBoundingClientRect').mockReturnValue({ top: -p * (h - window.innerHeight), height: h, bottom: 0, left: 0, right: 0, width: 0 });
  act(() => { window.dispatchEvent(new Event('scroll')); });
};

test('section 2 has its headline on top and the chat in the app’s own header', () => {
  setMatchMedia(wideOnly);
  renderPage();
  const h = screen.getByRole('heading', { level: 2, name: /in your head, it’s a plan/i });
  const s2 = h.closest('section');
  expect(h.closest('.kp-s2-head')).not.toBeNull();
  expect(within(s2).getByText('No Flake Zone')).toBeInTheDocument();
  // the app's subtitle is the round, never a member list
  expect(within(s2).getAllByText('Round 1 · 9 days left').length).toBeGreaterThan(0);
  expect(within(s2).queryByText(/bea, tom/i)).not.toBeInTheDocument();
  expect(within(s2).queryByText(/future you/i)).not.toBeInTheDocument();
  // the Harvard claim has its own section, right after "who's in the chat"
  expect(within(s2).queryByText(/harvard health publishing/i)).not.toBeInTheDocument();
  const s3 = screen.getByRole('heading', { level: 2, name: /who’s in the chat with you/i }).closest('section');
  expect(within(s3.nextElementSibling).getByText(/harvard health publishing/i)).toBeInTheDocument();
});

test('your workout is part of the chat scroll, and the separate Health section is gone', () => {
  setMatchMedia(wideOnly);
  const { container } = renderPage();
  const s2 = container.querySelector('.kp-s2');
  expect(within(s2).getByRole('heading', { level: 3, name: /everybody’s workouts come with proof/i })).toBeInTheDocument();
  // "with proof" is the emphasis
  expect(s2.querySelector('.kp-em')).toHaveTextContent(/^with proof$/);
  expect(s2.querySelectorAll('.kp-scr-msgs .kp-wcard')).toHaveLength(1);
  expect(s2.querySelector('.kp-bo.is-proof .kp-wcard')).toHaveTextContent(/apple watch/i);
  expect(within(s2).getByText('From Apple Health')).toBeInTheDocument();
  expect(screen.queryByRole('heading', { level: 2, name: /your workouts/i })).toBeNull();
  // the apps pour onto the workout itself, not into a section of their own
  expect(s2.querySelector('.kp-bo.is-proof .kp-bo-pour')).not.toBeNull();
  expect(container.querySelector('.kp-pour, .kp-hcard')).toBeNull();
});

// A 1400px thread in a 700px list, whose reply to your goal ends 940px down:
// 460px of it (your workout) sits under that reply.
const sizeThread = (container) => {
  const s2 = container.querySelector('.kp-s2');
  const msgs = s2.querySelector('.kp-scr-msgs');
  Object.defineProperty(msgs, 'offsetHeight', { configurable: true, value: 1400 });
  Object.defineProperty(s2.querySelector('.kp-scr-list'), 'clientHeight', { configurable: true, value: 700 });
  const end = s2.querySelector('.kp-goal-end');
  Object.defineProperty(end, 'offsetTop', { configurable: true, value: 900 });
  Object.defineProperty(end, 'offsetHeight', { configurable: true, value: 40 });
  return { s2, msgs };
};
const shift = (msgs) => parseFloat(msgs.style.translate.split(' ')[1]);

test('scrolling section 2: the thread reaches your goal as the phone pins, then the goal, its standards, the goal in the chat, your workout and the board take turns', () => {
  jest.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => { cb(0); return 0; });
  setMatchMedia(wideOnly);
  const { container } = renderPage();
  const { s2, msgs } = sizeThread(container);

  // still rising into view: the start of the thread
  scrollS2To(container, -0.5);
  expect(s2).toHaveClass('is-p0');
  expect(shift(msgs)).toBe(700);

  // pinned: most of the way to the goal already
  scrollS2To(container, 0);
  expect(shift(msgs)).toBeGreaterThan(460);
  expect(shift(msgs)).toBeLessThan(560);

  // the goal steps out, with the workout still under the fold
  scrollS2To(container, 0.2);
  expect(s2).toHaveClass('is-p1');
  expect(shift(msgs)).toBe(460);
  expect(s2.querySelector('.kp-hwidget')).not.toHaveClass('is-open');

  // the goal turns over to what counts; the thread holds still
  scrollS2To(container, 0.3);
  expect(s2).toHaveClass('is-p2');
  expect(shift(msgs)).toBe(460);

  // the goal is back in the chat, for all to see
  scrollS2To(container, 0.5);
  expect(s2).toHaveClass('is-p3');
  expect(shift(msgs)).toBe(460);
  expect(s2.querySelector('.kp-hwidget')).not.toHaveClass('is-open');

  // the workout steps out, and the thread has scrolled to it
  scrollS2To(container, 0.7);
  expect(s2).toHaveClass('is-p4');
  expect(shift(msgs)).toBe(0);
  expect(s2.querySelector('.kp-hwidget')).not.toHaveClass('is-open');

  scrollS2To(container, 0.9);
  expect(s2).toHaveClass('is-p5');
  expect(s2.querySelector('.kp-hwidget')).toHaveClass('is-open');
});

const stepOn = (s2) => s2.querySelector('.kp-s2-step.is-on');

test('section 2 says what each phase shows: a specific goal, your standards, posted for all to see, with proof, on display', () => {
  jest.useFakeTimers();
  jest.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => { cb(0); return 0; });
  setMatchMedia(wideOnly);
  const { container } = renderPage();
  const s2 = container.querySelector('.kp-s2');
  const plaque = s2.querySelector('.kp-bo.is-goal .kp-plq');

  scrollS2To(container, 0.2);
  const goalStep = stepOn(s2);
  expect(goalStep.querySelector('h3')).toHaveTextContent('A specific goal by a specific deadline');
  expect(goalStep.querySelector('.kp-lede.is-on')).toHaveTextContent(/put off/);
  expect(plaque).not.toHaveClass('is-back');
  expect(within(s2.querySelector('.kp-bo.is-goal')).getByText('An explicit deadline')).toBeInTheDocument();

  // the plaque turns over to what counts, under the same heading
  scrollS2To(container, 0.3);
  expect(stepOn(s2)).toBe(goalStep);
  expect(goalStep.querySelector('.kp-lede.is-on')).toHaveTextContent('You set your own standards, but you commit to them');
  act(() => { jest.advanceTimersByTime(600); });
  expect(plaque).toHaveClass('is-back');
  expect(plaque).toHaveTextContent(/Round 1.*What counts for me.*High intensity.*35\+ min.*Mid to low intensity.*60\+ min.*Daily step count.*10,000\+/);
  expect(within(s2.querySelector('.kp-bo.is-goal')).getByText('What you count as a workout')).toBeInTheDocument();

  // back in the chat, face up, and the group has seen it
  scrollS2To(container, 0.5);
  act(() => { jest.advanceTimersByTime(600); });
  expect(plaque).not.toHaveClass('is-back');
  expect(stepOn(s2).querySelector('h3')).toHaveTextContent('Posted in the chat for all to see');
  expect(stepOn(s2).querySelector('.kp-lede')).toHaveTextContent('It’s all about accountability');
  expect(s2.querySelector('.kp-plq-react')).toHaveTextContent('👀 7');
  // every 👀 looks in at the goal: the ones on its left are turned round
  const eyes = [...s2.querySelectorAll('.kp-eyes > i')];
  expect(eyes.length).toBeGreaterThan(2);
  eyes.forEach((e) => expect(e.classList.contains('is-flip')).toBe(parseFloat(e.style.getPropertyValue('--x')) < 50));
  expect(eyes.filter((e) => e.classList.contains('is-flip'))).toHaveLength(3);

  scrollS2To(container, 0.7);
  expect(stepOn(s2).querySelector('h3')).toHaveTextContent('Everybody’s workouts come with proof');

  // the aside is set apart for rhythm
  scrollS2To(container, 0.9);
  const board = stepOn(s2).querySelector('h3');
  expect(board).toHaveTextContent('Everybody’s progress, or lack thereof, always on display');
  expect(board.querySelector('.kp-soft')).toHaveTextContent(/^or lack thereof,$/);
});

test('with reduced motion the plaque shows its back at once, with no turn', () => {
  jest.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => { cb(0); return 0; });
  setMatchMedia(true);
  const { container } = renderPage();
  const plaque = container.querySelector('.kp-bo.is-goal .kp-plq');
  scrollS2To(container, 0.3);
  expect(plaque).toHaveClass('is-back');
  expect(container.querySelector('.kp-turn').style.transform).toBe('');
});

test('a thread shorter than the screen hangs from the bottom of the list and does not scroll to the goal', () => {
  jest.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => { cb(0); return 0; });
  setMatchMedia(wideOnly);
  const { container } = renderPage();
  const { msgs } = sizeThread(container);
  Object.defineProperty(msgs, 'offsetHeight', { configurable: true, value: 1100 });
  // 1100 - 940 = 160 under the reply; only 400 overflows, so nothing moves until the workout
  scrollS2To(container, -0.5);
  expect(shift(msgs)).toBe(400);
  scrollS2To(container, 0.2);
  expect(shift(msgs)).toBe(160);
});

test('the chats in section 3 are about workouts people did, never about planning one', () => {
  jest.useFakeTimers();
  seeEverything();
  const { container } = renderPage();
  const lines = new Set();
  for (let k = 0; k < 24; k += 1) {
    container.querySelectorAll('.kp-s3 .kp-bub p').forEach((p) => lines.add(p.textContent));
    act(() => { jest.advanceTimersByTime(2000); });
  }
  expect(lines.size).toBe(12);
  lines.forEach((l) => expect(l).not.toMatch(/tomorrow|tonight\?|lunch\?|same time|saturday|7am|booked|after work|then gym|who’s in/i));
});

test('consistency shows a goal plaque per month, labelled by when, not a pacer', () => {
  setMatchMedia(wideOnly);
  renderPage();
  const s5 = screen.getByRole('heading', { level: 2, name: /consistency is where all the gains are/i }).closest('section');
  const rounds = [...s5.querySelectorAll('.kp-round')];
  expect(rounds.map((r) => r.querySelector('.kp-round-when').textContent.replace(/[^\w ]/g, '').trim())).toEqual(['Today', 'Month 2', 'Month 3', 'Month 4']);
  rounds.forEach((r) => expect(r.querySelector('.kp-plq')).not.toBeNull());
  expect(rounds[0].querySelector('.kp-plq')).toHaveTextContent(/12.*by 31 December/);
  expect(s5.querySelector('.kp-pace, .kp-arc')).toBeNull();
});

test('the groups and their names are the ones Fernando picked: the girls, the boys, no cringe', () => {
  const { container } = renderPage();
  const sr = container.querySelector('.kp-s3 .kp-sr');
  ['The girls: Hot Girl Walk Club', 'Bae Watch', 'The boys: Dad Bod Exit Strategy', 'Never Skip Leg Day', 'Netflix & Gym', 'Mission: Hot Couple', 'Your gym crush: Definitely Just Gym Friends, Cardio & Chill'].forEach((n) => expect(sr).toHaveTextContent(n));
  ['Sweathearts', 'Netflix & Lift', 'An Excuse to Hang Out', 'Fellow dads', 'Your friend group', 'Dad Bods Anonymous'].forEach((n) => expect(sr).not.toHaveTextContent(n));
});

test('every group name is in the page for screen readers, with no visible list or marquee', () => {
  const { container } = renderPage();
  expect(container.querySelector('.kp-name-list, [class*="marquee"]')).toBeNull();
  const sr = container.querySelector('.kp-s3 .kp-sr');
  ['Dad Bod Exit Strategy', 'Long Time No Gym', 'Definitely Just Gym Friends'].forEach((n) => expect(sr).toHaveTextContent(n));
});

test('when the goal steps out, it drifts for a few seconds without a pointer, then rests flat and stops', () => {
  jest.useFakeTimers();
  let now = 0;
  jest.spyOn(performance, 'now').mockImplementation(() => now);
  setMatchMedia(wideOnly);
  seeEverything();
  const { container } = renderPage();
  const raf = jest.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) =>
    setTimeout(() => { now += 16; cb(now); }, 16));
  jest.spyOn(window, 'cancelAnimationFrame').mockImplementation((id) => clearTimeout(id));
  const plaque = container.querySelector('.kp-bo .kp-plq');
  scrollS2To(container, 0.2);
  act(() => { jest.advanceTimersByTime(20); });
  expect(container.querySelector('.kp-s2')).toHaveClass('is-p1');
  act(() => { jest.advanceTimersByTime(1500); });
  expect(Math.abs(parseFloat(plaque.style.getPropertyValue('--ry')))).toBeGreaterThan(0.5);

  act(() => { jest.advanceTimersByTime(12000); });
  expect(Math.abs(parseFloat(plaque.style.getPropertyValue('--rx')))).toBeLessThan(0.05);
  expect(Math.abs(parseFloat(plaque.style.getPropertyValue('--ry')))).toBeLessThan(0.05);
  const calls = raf.mock.calls.length;
  act(() => { jest.advanceTimersByTime(2000); });
  expect(raf.mock.calls.length).toBe(calls);
});

test('grouped entrances spread their delays as a wave: gaps shrink, never uniform', () => {
  const { container } = renderPage();
  const delays = (sel) => [...container.querySelectorAll(sel)].map((el) => parseInt(el.style.getPropertyValue('--at'), 10));
  const gaps = (d) => d.slice(1).map((v, i) => v - d[i]);
  [delays('.kp-cloud li'), delays('.kp-round')].forEach((d) => {
    const g = gaps(d);
    expect(g.every((x) => x > 0)).toBe(true);
    expect(g[g.length - 1]).toBeLessThan(g[0]);
  });
});

test('with reduced motion the goal holds still and the thread jumps instead of scrolling', () => {
  jest.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => { cb(0); return 0; });
  setMatchMedia(true);
  seeEverything();
  const { container } = renderPage();
  const plaque = container.querySelector('.kp-bo .kp-plq');
  const { msgs } = sizeThread(container);
  scrollS2To(container, 0.02);
  expect(shift(msgs)).toBe(700);
  scrollS2To(container, 0.2);
  expect(shift(msgs)).toBe(460);
  scrollS2To(container, 0.5);
  expect(shift(msgs)).toBe(460);
  scrollS2To(container, 0.7);
  expect(shift(msgs)).toBe(0);
  expect(plaque).toHaveTextContent('I commit to');
  expect(plaque.style.getPropertyValue('--rx')).toBe('0deg');
});

test('the hero photos span six sports, the ride first and the run second', () => {
  jest.useFakeTimers();
  seeEverything();
  const { container } = renderPage();
  const alts = [];
  heroMs().forEach((t) => {
    alts.push(heroAlt(container));
    act(() => { jest.advanceTimersByTime(t); });
  });
  expect(alts[0]).toMatch(/bikes/i);
  expect(alts[1]).toMatch(/\brun/i);
  [/bench/i, /bikes/i, /run/i, /back extension/i, /pilates/i, /bouldering/i].forEach((sport) => expect(alts.some((a) => sport.test(a))).toBe(true));
  expect(alts.filter((a) => /\brun/i.test(a))).toHaveLength(1);
  expect(HERO.slides.slice(0, 2).map((sl) => sl.post.type)).toEqual(['Cycling', 'Running']);
});

test('the /new-b twin swaps only the hero photos and their chats', () => {
  jest.useFakeTimers(); seeEverything(); const { container } = renderPage({ hero: HERO_SCENES });
  const imgs = [...container.querySelectorAll('.kp-hero-card img')];
  expect(imgs.map((im) => im.getAttribute('src'))).toEqual(HERO_SCENES.slides.map((sl) => expect.stringContaining(`hero/${sl.key}.webp`)));
  expect(container.querySelector('.kp-hero-card img.is-on').getAttribute('alt')).toMatch(/coastal road/i);
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Get 10x better at sticking to your workout goals');
});

test('the hero opens on a ride, and the group talks about it: reactions tick up one at a time between replies', () => {
  jest.useFakeTimers();
  seeEverything();
  const { container } = renderPage();
  const thread = () => container.querySelector('.kp-hero-chat .kp-ht');
  const row = (n) => container.querySelector(`.kp-hlb-r[data-name="${n}"]`);
  const pill = () => thread().querySelector('.kp-wcard .kp-react');
  const bubbles = () => [...thread().querySelectorAll('.kp-hb')].map((b) => b.textContent);
  // the photo comes first; the board waits for the first workout
  expect(container.querySelector('.kp-hero-card img.is-on').getAttribute('alt')).toMatch(/bikes/i);
  expect(thread().querySelector('.kp-wcard')).toBeNull();
  expect(container.querySelector('.kp-hlb')).not.toHaveClass('is-on');
  // you start in the green, second
  expect(row('You').dataset.rank).toBe('2');
  expect(row('You').querySelector('.kp-pdot')).toBeTruthy();
  act(() => { jest.advanceTimersByTime(300); });
  const ride = thread().querySelector('.kp-wcard');
  expect(ride).toHaveTextContent('Leo');
  expect(ride).toHaveTextContent('8/12');
  expect(ride).toHaveTextContent('Cycling');
  expect(ride.querySelector('.kp-wcard-bg').getAttribute('src')).toMatch(/wk-ride\.webp$/);
  // it lands bare; the first reaction comes on its own
  expect(pill()).toBeNull();
  expect(container.querySelector('.kp-hlb')).toHaveClass('is-on');
  expect(row('Leo').dataset.rank).toBe('4');
  act(() => { jest.advanceTimersByTime(1500); });
  expect(pill()).toHaveTextContent(/^🔥1$/);
  expect(row('Leo').dataset.rank).toBe('4');
  // the board moves: Leo goes green and passes you
  act(() => { jest.advanceTimersByTime(600); });
  expect(row('Leo').dataset.rank).toBe('2');
  expect(row('Leo')).toHaveTextContent('8/12');
  expect(row('Leo')).toHaveClass('is-up');
  expect(row('You').dataset.rank).toBe('3');
  // a reply, then the next reaction, and so on
  act(() => { jest.advanceTimersByTime(800); });
  expect(bubbles()).toEqual([expect.stringContaining('Huge ride')]);
  expect(pill()).toHaveTextContent(/^🔥1$/);
  act(() => { jest.advanceTimersByTime(400); });
  expect(pill()).toHaveTextContent(/^🔥👊2$/);
  act(() => { jest.advanceTimersByTime(800); });
  expect(pill()).toHaveTextContent(/^🔥👊3$/);
  act(() => { jest.advanceTimersByTime(700); });
  expect(bubbles()[1]).toMatch(/Where did you go\?/);
  act(() => { jest.advanceTimersByTime(1500); });
  expect(bubbles()[2]).toMatch(/^Leo/);
  act(() => { jest.advanceTimersByTime(700); });
  expect(pill()).toHaveTextContent(/^🔥👊👏4$/);
  expect(bubbles()).toHaveLength(3);
});

test('the hero chats never set a time or a place to meet, and only use the app’s reactions', () => {
  const said = [];
  [HERO, HERO_SCENES].forEach((hero) => hero.slides.forEach((sl) => {
    sl.chat.forEach((e) => {
      if (e.react) expect(['fire', 'fist', 'clap', 'muscle', 'like']).toContain(e.react);
      else said.push(e);
    });
    expect(sl.chat.map((e) => e.at)).toEqual([...sl.chat.map((e) => e.at)].sort((a, b) => a - b));
    expect(sl.chat[sl.chat.length - 1].at).toBeLessThan(sl.ms - 1500);
  }));
  jest.useFakeTimers();
  seeEverything();
  const { container } = renderPage();
  heroMs().forEach((t) => {
    act(() => { jest.advanceTimersByTime(t - 10); });
    const text = container.querySelector('.kp-hero-chat').textContent;
    expect(text).not.toMatch(/\bat \d|tomorrow|tonight|meet|see you|\d ?(am|pm)\b|o’clock/i);
    act(() => { jest.advanceTimersByTime(10); });
  });
  expect(said.length).toBeGreaterThan(12);
});

test('a new photo never shows its post early, and the thread keeps going when the photos loop', () => {
  jest.useFakeTimers();
  seeEverything();
  const { container } = renderPage();
  const whos = () => [...container.querySelectorAll('.kp-hero-chat .kp-wcard-who')].map((e) => e.textContent);
  const rank = (n) => container.querySelector(`.kp-hlb-r[data-name="${n}"]`).dataset.rank;
  const count = (n) => container.querySelector(`.kp-hlb-r[data-name="${n}"] b`).textContent;
  const ms = heroMs();
  act(() => { jest.advanceTimersByTime(ms[0]); });
  // Bea's photo is up, but her run isn't posted yet and the board hasn't moved
  expect(heroAlt(container)).toMatch(/run in the rain/i);
  expect(whos()).toEqual(['Leo']);
  expect(count('Bea')).toBe('6/12');
  act(() => { jest.advanceTimersByTime(300); });
  expect(whos()).toEqual(['Leo', 'Bea']);
  act(() => { jest.advanceTimersByTime(1200); });
  expect(count('Bea')).toBe('7/12');
  expect(rank('Bea')).toBe('5');
  act(() => { jest.advanceTimersByTime(ms[1] - 1500); });
  ms.slice(2).forEach((t) => act(() => { jest.advanceTimersByTime(t); }));
  // back to the first photo: a new ride lands under the last round of posts
  act(() => { jest.advanceTimersByTime(300); });
  expect(heroAlt(container)).toMatch(/bikes/i);
  expect(whos().slice(-3)).toEqual(['Kim', 'Ria', 'Leo']);
  // a few more than fit, never the whole history
  expect(container.querySelectorAll('.kp-hero-chat .kp-ht-m').length).toBeLessThanOrEqual(8);
});

test('the board leans green: you and two more on pace, two tight, one in the red, and nobody goes down', () => {
  [HERO, HERO_SCENES].forEach((hero) => {
    const start = heroStanding(hero, 0).rows;
    expect(start.find((r) => r.n === 'You').pace).toBe('g');
    expect(start.filter((r) => r.pace === 'o')).toHaveLength(1);
    expect(start.filter((r) => r.pace === 'g').length).toBeGreaterThanOrEqual(start.filter((r) => r.pace !== 'g').length - 1);
    hero.slides.forEach((sl, k) => {
      const rank = (upto) => heroStanding(hero, upto).rows.findIndex((r) => r.n === sl.post.who);
      expect(heroStanding(hero, k + 1).d[sl.post.who]).toBe(heroStanding(hero, k).d[sl.post.who] + 1);
      expect(rank(k + 1)).toBeLessThanOrEqual(rank(k));
    });
    // still one in the red at the end, and every state shows
    const end = heroStanding(hero, hero.slides.length).rows;
    expect(end.filter((r) => r.pace === 'o')).toHaveLength(1);
    expect(end.some((r) => r.pace === 'y')).toBe(true);
    // pace first, then workouts done
    const pr = { g: 3, y: 2, o: 1 };
    end.slice(1).forEach((r, j) => {
      const above = end[j];
      expect(pr[above.pace] > pr[r.pace] || (above.pace === r.pace && above.d >= r.d)).toBe(true);
    });
  });
  // the start: three green, two yellow, one red
  const paces = heroStanding(HERO, 0).rows.map((r) => r.pace).join('');
  expect(paces).toBe('gggyyo');
});

test('the ride and the run carry their own workout app screenshots', () => {
  const shots = HERO.slides.filter((sl) => sl.post.shot);
  expect(shots.map((sl) => sl.post.type)).toEqual(['Cycling', 'Running']);
  expect(new Set(shots.map((sl) => sl.post.shot)).size).toBe(2);
});

test('every hero card names its source as the app does: Strava for the ride, Nike Run Club for the run', () => {
  [HERO, HERO_SCENES].forEach((hero) => hero.slides.forEach((sl) => expect(sl.post.source).toBeTruthy()));
  const src = (key) => HERO.slides.find((sl) => sl.key === key).post.source;
  expect(src('ride-forest')).toBe('Strava');
  expect(src('run-rain')).toBe('Nike Run Club');
  jest.useFakeTimers();
  seeEverything();
  const { container } = renderPage();
  const ms = heroMs();
  const card = () => [...container.querySelectorAll('.kp-hero-chat .kp-wcard')].pop();
  const field = (c, name) => [...c.querySelectorAll('.kp-wcard-grid dt')].find((d) => d.textContent === name).nextElementSibling.textContent;
  act(() => { jest.advanceTimersByTime(300 + 900); });
  expect(field(card(), 'Source')).toBe('Strava');
  expect(field(card(), 'Type')).toBe('Cycling');
  expect(card().querySelector('.kp-devdata')).toHaveTextContent('Device Data');
  act(() => { jest.advanceTimersByTime(ms[0] - 1200); });
  act(() => { jest.advanceTimersByTime(300); });
  expect(card()).toHaveTextContent('Bea');
  expect(field(card(), 'Source')).toBe('Nike Run Club');
  expect(field(card(), 'Type')).toBe('Running');
});

test('the proof card follows the app’s NewWorkoutMessage: Source over Type, then Duration, and a message bar under the data', () => {
  seeEverything();
  const { container } = renderPage();
  const card = container.querySelector('.kp-bo.is-proof .kp-wcard');
  const cols = [...card.querySelectorAll('.kp-wcard-col')].map((c) => [...c.querySelectorAll('dt')].map((d) => d.textContent));
  expect(cols).toEqual([['Source', 'Type'], ['Duration']]);
  expect(card.querySelector('.kp-wcard-count')).toHaveTextContent('8/12workoutscompleted');
  const cap = card.querySelector('.kp-wcard-cap');
  expect(cap).toHaveTextContent('Eight down, four to go');
  expect(cap.previousElementSibling).toHaveClass('kp-wcard-in');
  expect(card.querySelector('.kp-wcard-bg').getAttribute('src')).toMatch(/run-route\.webp$/);
});

test('a workout card with no message still draws the app’s empty message bar', () => {
  seeEverything();
  const { container } = renderPage();
  container.querySelectorAll('.kp-wcard').forEach((c) => expect(c.querySelector('.kp-wcard-cap')).toBeTruthy());
});

test('the hero ground defaults to silk, follows ?bg= and ignores an unknown take', () => {
  const ground = () => {
    const { container, unmount } = renderPage();
    const kind = container.querySelector('.kp-hbg').className;
    unmount();
    return kind;
  };
  expect(ground()).toContain('is-silk');
  window.history.pushState({}, '', '/?bg=pulse');
  expect(ground()).toContain('is-pulse');
  window.history.pushState({}, '', '/?bg=rays');
  expect(ground()).toContain('is-silk');
  window.history.pushState({}, '', '/');
});
