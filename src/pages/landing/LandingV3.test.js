import { act, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import LandingV3, { HERO_SCENES } from './LandingV3';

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

test('section 3 is one big group header whose name changes, with the round under it', () => {
  jest.useFakeTimers();
  seeEverything();
  const { container } = renderPage();
  const s3 = screen.getByRole('heading', { level: 2, name: /who’s in the chat with you/i }).closest('section');
  const name = s3.querySelector('.kp-big-name');
  expect(name).toHaveTextContent('Sweathearts');
  expect(within(s3).getByText('Round 1 · 9 days left')).toBeInTheDocument();
  act(() => { jest.advanceTimersByTime(2100); });
  expect(name).toHaveTextContent('Dad Bod Exit Strategy');
  // no labels, pills or member lists: only the name and the round
  expect(within(s3).queryByText(/family|significant other/i)).not.toBeInTheDocument();
  expect(container.querySelector('.kp-scene, .kp-slabel')).toBeNull();
});

test('the photos and chats advance on their own, and the pause buttons stop them', () => {
  jest.useFakeTimers();
  seeEverything();
  renderPage();
  const dot = (k) => screen.getByRole('button', { name: `Show photo ${k} of 5` });
  expect(dot(1)).toHaveAttribute('aria-current', 'true');
  act(() => { jest.advanceTimersByTime(6100); });
  expect(dot(2)).toHaveAttribute('aria-current', 'true');
  act(() => { screen.getByRole('button', { name: 'Pause the photos' }).click(); });
  act(() => { jest.advanceTimersByTime(20000); });
  expect(dot(2)).toHaveAttribute('aria-current', 'true');
  expect(screen.getByRole('button', { name: 'Play the photos' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Pause the group names' })).toBeInTheDocument();
});

test('with reduced motion nothing advances on its own', () => {
  jest.useFakeTimers();
  setMatchMedia(true);
  seeEverything();
  renderPage();
  expect(screen.getByRole('button', { name: 'Play the photos' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Play the group names' })).toBeInTheDocument();
  act(() => { jest.advanceTimersByTime(20000); });
  expect(screen.getByRole('button', { name: 'Show photo 1 of 5' })).toHaveAttribute('aria-current', 'true');
});

test('no headline, subtitle or body line ends with a full stop', () => {
  setMatchMedia(wideOnly);
  const { container } = renderPage();
  const lines = container.querySelectorAll('h1, h2, h3, .kp-lede, .kp-hero-sub, blockquote, .kp-kicker, .kp-stat-src');
  expect(lines.length).toBeGreaterThan(10);
  lines.forEach((el) => expect(el.textContent.trim()).not.toMatch(/\.$/));
});

// Puts section 2's runway at progress p (0 to 1) and lets the scroll handler run.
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
  expect(within(s2).getByText(/harvard health publishing/i)).toBeInTheDocument();
  expect(within(s2).queryByText(/future you/i)).not.toBeInTheDocument();
});

test('scrolling section 2 moves the thread, then spotlights the goal, then opens the board', () => {
  jest.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => { cb(0); return 0; });
  setMatchMedia(wideOnly);
  const { container } = renderPage();
  const s2 = container.querySelector('.kp-s2');
  const msgs = s2.querySelector('.kp-scr-msgs');
  Object.defineProperty(msgs, 'offsetHeight', { configurable: true, value: 1400 });
  Object.defineProperty(s2.querySelector('.kp-scr-list'), 'clientHeight', { configurable: true, value: 700 });

  scrollS2To(container, 0);
  expect(s2).toHaveClass('is-p0');
  expect(msgs.style.translate).toBe('0 700.0px');

  scrollS2To(container, 0.14);
  const mid = parseFloat(msgs.style.translate.split(' ')[1]);
  expect(mid).toBeGreaterThan(0);
  expect(mid).toBeLessThan(700);

  scrollS2To(container, 0.5);
  expect(s2).toHaveClass('is-p1');
  expect(msgs.style.translate).toBe('0 0.0px');
  expect(s2.querySelector('.kp-hwidget')).not.toHaveClass('is-open');

  scrollS2To(container, 0.9);
  expect(s2).toHaveClass('is-p2');
  expect(s2.querySelector('.kp-hwidget')).toHaveClass('is-open');
});

test('group names come from the app list and leave out the "skip" ones', () => {
  renderPage();
  expect(screen.getAllByText('Sweathearts').length).toBeGreaterThan(0);
  expect(screen.queryByText(/never skip/i)).not.toBeInTheDocument();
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
  scrollS2To(container, 0.5);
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
  const msgs = container.querySelector('.kp-s2 .kp-scr-msgs');
  Object.defineProperty(msgs, 'offsetHeight', { configurable: true, value: 1400 });
  Object.defineProperty(container.querySelector('.kp-s2 .kp-scr-list'), 'clientHeight', { configurable: true, value: 700 });
  scrollS2To(container, 0.2);
  expect(msgs.style.translate).toBe('0 700.0px');
  scrollS2To(container, 0.5);
  expect(msgs.style.translate).toBe('0 0.0px');
  expect(plaque).toHaveTextContent('I commit to');
  expect(plaque.style.getPropertyValue('--rx')).toBe('0deg');
});

test('the hero photos span several sports, not just running', () => {
  jest.useFakeTimers();
  seeEverything();
  const { container } = renderPage();
  const alts = [];
  for (let k = 1; k <= 5; k++) {
    act(() => { screen.getByRole('button', { name: `Show photo ${k} of 5` }).click(); });
    alts.push(container.querySelector('.kp-hero-card img.is-on').getAttribute('alt'));
  }
  [/tennis/i, /gravel bikes/i, /deadlift/i, /yoga/i, /pilates/i].forEach((sport) => expect(alts.some((a) => sport.test(a))).toBe(true));
  expect(alts.filter((a) => /run/i.test(a))).toHaveLength(0);
});

test('the /new-b twin swaps only the hero photos and their chats', () => {
  jest.useFakeTimers(); seeEverything(); const { container } = renderPage({ hero: HERO_SCENES });
  const imgs = [...container.querySelectorAll('.kp-hero-card img')];
  expect(imgs.map((im) => im.getAttribute('src'))).toEqual(HERO_SCENES.map((sl) => expect.stringContaining(`hero/${sl.key}.webp`)));
  expect(container.querySelector('.kp-hero-card img.is-on').getAttribute('alt')).toMatch(/coastal road/i);
  expect(screen.getAllByRole('button', { name: /Show photo \d of 4/ })).toHaveLength(4);
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Get 10x better at sticking to your workout goals');
});
