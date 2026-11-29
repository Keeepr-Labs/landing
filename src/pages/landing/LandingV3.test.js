import { act, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import LandingV3 from './LandingV3';

const renderPage = () =>
  render(
    <MemoryRouter>
      <LandingV3 />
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

test('the chat carousel shows the five kinds of people, one at a time, starting at the first', () => {
  renderPage();
  const region = screen.getByRole('region', { name: /example group chats/i });
  ['Family', 'Your friend group', 'Your significant other', 'Someone you want to reach out to', 'The friend who moved away'].forEach((label) => {
    expect(within(region).getByText(label)).toBeInTheDocument();
  });
  expect(screen.getByRole('button', { name: /show family/i })).toHaveAttribute('aria-current', 'true');
  expect(region.querySelectorAll('.kp-scene.is-on')).toHaveLength(1);
});

test('a scene can be picked directly, and shows its own group names', () => {
  renderPage();
  act(() => { screen.getByRole('button', { name: /show your significant other/i }).click(); });
  expect(screen.getByRole('button', { name: /show your significant other/i })).toHaveAttribute('aria-current', 'true');
  const on = screen.getByRole('region', { name: /example group chats/i }).querySelector('.kp-scene.is-on');
  expect(within(on).getAllByText('Sweathearts').length).toBeGreaterThan(0);
});

test('the photos and chats advance on their own, and the pause buttons stop them', () => {
  jest.useFakeTimers();
  seeEverything();
  renderPage();
  const dot = (k) => screen.getByRole('button', { name: `Show photo ${k} of 6` });
  expect(dot(1)).toHaveAttribute('aria-current', 'true');
  act(() => { jest.advanceTimersByTime(6100); });
  expect(dot(2)).toHaveAttribute('aria-current', 'true');
  act(() => { screen.getByRole('button', { name: 'Pause the photos' }).click(); });
  act(() => { jest.advanceTimersByTime(20000); });
  expect(dot(2)).toHaveAttribute('aria-current', 'true');
  expect(screen.getByRole('button', { name: 'Play the photos' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Pause the chats' })).toBeInTheDocument();
});

test('with reduced motion nothing advances on its own', () => {
  jest.useFakeTimers();
  setMatchMedia(true);
  seeEverything();
  renderPage();
  expect(screen.getByRole('button', { name: 'Play the photos' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Play the chats' })).toBeInTheDocument();
  act(() => { jest.advanceTimersByTime(20000); });
  expect(screen.getByRole('button', { name: 'Show photo 1 of 6' })).toHaveAttribute('aria-current', 'true');
});

test('no headline, subtitle or body line ends with a full stop', () => {
  setMatchMedia(wideOnly);
  const { container } = renderPage();
  const lines = container.querySelectorAll('h1, h2, h3, .kp-lede, .kp-hero-sub, blockquote, .kp-kicker, .kp-stat-src');
  expect(lines.length).toBeGreaterThan(10);
  lines.forEach((el) => expect(el.textContent.trim()).not.toMatch(/\.$/));
});

test('section 2 opens on the group chat itself, next to its headline', () => {
  setMatchMedia(wideOnly);
  renderPage();
  const s2 = screen.getByRole('heading', { level: 2, name: /in your head, it’s a plan/i }).closest('section');
  expect(within(s2).getByText('No Flake Zone')).toBeInTheDocument();
  expect(within(s2).getByText(/harvard health publishing/i)).toBeInTheDocument();
  expect(within(s2).queryByText(/future you/i)).not.toBeInTheDocument();
});

test('group names come from the app list and leave out the "skip" ones', () => {
  renderPage();
  expect(screen.getAllByText('Sweathearts').length).toBeGreaterThan(0);
  expect(screen.queryByText(/never skip/i)).not.toBeInTheDocument();
});

test('group names change in place inside each scene: no separate list, no marquee', () => {
  const { container } = renderPage();
  expect(screen.queryByText(/give yours a name/i)).not.toBeInTheDocument();
  expect(container.querySelector('.kp-name-list, [class*="marquee"]')).toBeNull();
  const family = container.querySelector('.kp-scene.is-on .kp-scene-name');
  expect(family).toHaveTextContent('Dad Bod Exit Strategy');
});

test('without a pointer, the plaque drifts for a few seconds, then rests flat and stops', () => {
  jest.useFakeTimers();
  let now = 0;
  jest.spyOn(performance, 'now').mockImplementation(() => now);
  const raf = jest.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) =>
    setTimeout(() => { now += 16; cb(now); }, 16));
  jest.spyOn(window, 'cancelAnimationFrame').mockImplementation((id) => clearTimeout(id));
  setMatchMedia(wideOnly);
  seeEverything();
  const { container } = renderPage();
  const plaque = container.querySelector('.kp-thread .kp-plq');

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

test('with reduced motion the plaque holds still', () => {
  setMatchMedia(true);
  seeEverything();
  const { container } = renderPage();
  const plaque = container.querySelector('.kp-thread .kp-plq');
  expect(plaque).toHaveTextContent('I commit to');
  expect(plaque.style.getPropertyValue('--rx')).toBe('0deg');
});
