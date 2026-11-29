import { act, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import LandingV3 from './LandingV3';

const renderPage = () =>
  render(
    <MemoryRouter>
      <LandingV3 />
    </MemoryRouter>,
  );

const setMatchMedia = (matches) => {
  window.matchMedia = (query) => ({
    matches,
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

test('the chat carousel shows the five kinds of people, starting at the first', () => {
  renderPage();
  const region = screen.getByRole('region', { name: /example group chats/i });
  ['Family', 'Your friend group', 'Your significant other', 'Someone you want to reach out to', 'A friend'].forEach((label) => {
    expect(within(region).getByText(label)).toBeInTheDocument();
  });
  expect(screen.getByRole('button', { name: /previous chat/i })).toBeDisabled();
  expect(screen.getByRole('button', { name: /show family/i })).toHaveAttribute('aria-current', 'true');
});

test('group names come from the app list and leave out the "skip" ones', () => {
  renderPage();
  expect(screen.getAllByText('Sweathearts').length).toBeGreaterThan(0);
  expect(screen.queryByText(/never skip/i)).not.toBeInTheDocument();
});

test('the name ideas are one static, labelled list (no auto-scrolling copy)', () => {
  const { container } = renderPage();
  const list = screen.getByRole('list', { name: /give yours a name/i });
  expect(within(list).getAllByText('In Our Fit Era')).toHaveLength(1);
  expect(container.querySelector('.kp-marquee, [class*="marquee"]')).toBeNull();
});

test('without a pointer, the plaque drifts for a few seconds, then rests flat and stops', () => {
  jest.useFakeTimers();
  let now = 0;
  jest.spyOn(performance, 'now').mockImplementation(() => now);
  const raf = jest.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) =>
    setTimeout(() => { now += 16; cb(now); }, 16));
  jest.spyOn(window, 'cancelAnimationFrame').mockImplementation((id) => clearTimeout(id));
  seeEverything();
  const { container } = renderPage();
  const plaque = container.querySelector('.kp-stage-plq .kp-plq');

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
  const { container } = renderPage();
  const plaque = container.querySelector('.kp-stage-plq .kp-plq');
  expect(plaque.style.getPropertyValue('--rx')).toBe('0deg');
});
