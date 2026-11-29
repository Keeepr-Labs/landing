import { render, screen, within } from '@testing-library/react';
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
});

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

test('with reduced motion the plaque holds still', () => {
  setMatchMedia(true);
  const { container } = renderPage();
  const plaque = container.querySelector('.kp-stage-plq .kp-plq');
  expect(plaque.style.getPropertyValue('--rx')).toBe('0deg');
});
