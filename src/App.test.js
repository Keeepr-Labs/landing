import { render, screen } from '@testing-library/react';
import App from './App';

test('the home page is the new landing, with its privacy and terms links', () => {
  render(<App />);
  expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
  expect(document.querySelector('.kp')).not.toBeNull();
  expect(screen.getAllByText(/privacy/i).length).toBeGreaterThan(0);
  expect(screen.getAllByText(/terms/i).length).toBeGreaterThan(0);
});

test('/new, where the landing was reviewed, goes to the home page', () => {
  window.history.pushState({}, '', '/new');
  render(<App />);
  expect(window.location.pathname).toBe('/');
  expect(document.querySelector('.kp')).not.toBeNull();
});

test('shows the cookie consent banner on the landing page', () => {
  render(<App />);
  expect(
    screen.getByText(/this website uses cookies/i)
  ).toBeInTheDocument();
});

test('hides the cookie consent banner on /admin routes', () => {
  window.history.pushState({}, '', '/admin/support/login');
  render(<App />);
  expect(
    screen.queryByText(/this website uses cookies/i)
  ).not.toBeInTheDocument();
  window.history.pushState({}, '', '/');
});
