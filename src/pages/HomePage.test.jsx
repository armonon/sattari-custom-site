import { render, screen } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import HomePage from './HomePage';

vi.mock('../components/HomeHeroBackground', () => ({
  default: () => <div data-testid="hero-video-background" />,
}));

const renderHome = () =>
  render(
    <HelmetProvider>
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    </HelmetProvider>
  );

it('layers the transparent instrument artwork over the dynamic hero background', () => {
  const { container } = renderHome();
  expect(screen.getByTestId('hero-video-background')).toBeInTheDocument();
  expect(container.querySelector('.home-hero-art')).toHaveAttribute(
    'src',
    '/images/home/sattari-instruments-cutout.png'
  );
});

it('features only the Stem Separator and Song Key & BPM in the homepage Hub', () => {
  renderHome();
  expect(screen.queryByRole('link', { name: 'Open Sattari Studio' })).toBeNull();
  expect(screen.queryByRole('link', { name: 'Open Sattari Learn' })).toBeNull();
  expect(screen.getByRole('link', { name: 'Open Sattari Song Key & BPM' })).toHaveAttribute(
    'href',
    '/studio/keybpm'
  );
  expect(screen.getByRole('link', { name: 'Open Sattari Stem Separator' })).toHaveAttribute(
    'href',
    '/stem-separator'
  );
  expect(screen.getByRole('link', { name: 'Enter the Hub' })).toHaveAttribute('href', '/hub');
});

it('prioritizes local shopping and repairs while preserving worldwide tools', () => {
  const { container } = renderHome();
  expect(screen.getByText('Woodland Hills shop · Music tools worldwide')).toBeInTheDocument();
  expect(container.querySelector('.home-hero-description')).toHaveTextContent(
    'Shop guitars, violins, cymbals and accessories.'
  );
  expect(container.textContent).not.toMatch(/worldwide shipping|global delivery/i);
  expect(screen.getByRole('link', { name: 'Request a repair' })).toHaveAttribute(
    'href',
    '/services/instrument-repair-los-angeles'
  );
  expect(screen.getByRole('link', { name: 'Shop instruments' })).toHaveAttribute('href', '/shop');
  expect(screen.getByRole('link', { name: /Instrument repair/ })).toHaveAttribute(
    'href',
    '/services/instrument-repair-los-angeles'
  );
});

it('lets visitors call to arrange an appointment without implying shop opening hours', () => {
  renderHome();
  expect(
    screen.getByRole('link', { name: 'By appointment only. Call to arrange your visit.' })
  ).toHaveAttribute('href', 'tel:+14244653020');
  expect(screen.getByText('Studio & rehearsal / Every day, 6 PM to midnight')).toBeInTheDocument();
});

it('omits the listening desk, extra promotions, development row and listening shortcut', () => {
  const { container } = renderHome();
  expect(container.querySelector('audio')).toBeNull();
  expect(container.querySelector('a[href="#hub-listening-desk"]')).toBeNull();
  expect(container.querySelector('a[href="/guides"]')).toBeNull();
  expect(container.querySelector('a[href="/downloads"]')).toBeNull();
  for (const label of [
    'Listening desk',
    'Inside the groove',
    'In development',
    'Radio',
    'Community',
    'Instrument market',
  ]) {
    expect(screen.queryByText(label)).not.toBeInTheDocument();
  }
});

it('links the current Key & BPM tool to its matching reference page', () => {
  renderHome();
  expect(screen.getByRole('link', { name: 'Open Sattari Song Key & BPM' })).toHaveAttribute(
    'href',
    '/studio/keybpm'
  );
  expect(document.querySelector('a[href="/tools/key-bpm"]')).toBeInTheDocument();
  expect(document.querySelector('a[href="/tools/studio/keybpm"]')).not.toBeInTheDocument();
});

it('offers the instruments and free plugins after the Hub', () => {
  const { container } = renderHome();
  const order = [...container.querySelectorAll('section[id]')].map(({ id }) => id);
  expect(order.slice(-3)).toEqual(['home-hub', 'home-play', 'home-downloads']);
  for (const name of ['G Funk', 'Sound Bowl', 'Sub Conjurer', 'Auto Pitch + POLY'])
    expect(
      screen.getByRole('link', { name: `Download ${name} for Mac` }).getAttribute('href')
    ).toMatch(/^https:\/\/(thecreatingco\.com|github\.com\/armonon)\/.+\.dmg$/);
});
