import { render, screen } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { expect, it } from 'vitest';
import { GuideArticle, ToolDetailsPage } from './MusicResources';

it.each(['how-to-separate-vocals-drums-bass', 'practice-bass-with-isolated-stems'])(
  'includes the original and real separation estimates in %s',
  (slug) => {
    const { container } = render(
      <HelmetProvider>
        <MemoryRouter initialEntries={[`/guides/${slug}`]}>
          <Routes>
            <Route path="/guides/:slug" element={<GuideArticle />} />
          </Routes>
        </MemoryRouter>
      </HelmetProvider>
    );
    const demo = container.querySelector('.resource-demo');
    expect([...demo.querySelectorAll('audio')].map((node) => node.getAttribute('src'))).toEqual([
      '/audio/sattari-practice-demo.wav',
      '/audio/sattari-demo-bass.wav',
      '/audio/sattari-demo-drums.wav',
    ]);
    expect(screen.getByText(/unedited HTDemucs estimates/)).toHaveTextContent(
      'not the clean synthesis sources'
    );
    expect(screen.getByRole('link', { name: 'Sattari Studio' })).toHaveAttribute('href', '/studio');
    for (const audio of container.querySelectorAll('audio')) {
      expect(audio).toHaveAttribute('preload', 'none');
      expect(audio).not.toHaveAttribute('autoplay');
    }
  }
);
it('keeps one original mix plus both estimates on the tool reference page', () => {
  const { container } = render(
    <HelmetProvider>
      <MemoryRouter initialEntries={['/tools/stem-separator']}>
        <Routes>
          <Route path="/tools/:tool" element={<ToolDetailsPage />} />
        </Routes>
      </MemoryRouter>
    </HelmetProvider>
  );
  expect(container.querySelectorAll('audio')).toHaveLength(3);
  expect(container.querySelectorAll('#stem-example-title')).toHaveLength(1);
});

it('puts a working tuner on every instrument tuning guide', async () => {
  const { musicGuides } = await import('../data/musicGuides.js');
  const tuning = musicGuides.filter((guide) => guide.tuner);
  expect(tuning.map((guide) => guide.slug)).toEqual([
    'how-to-use-the-sattari-live-tuner',
    'how-to-tune-a-guitar',
    'how-to-tune-a-bass-guitar',
    'how-to-tune-a-ukulele',
    'how-to-tune-a-violin',
    'how-to-tune-a-viola',
    'how-to-tune-a-cello',
    'how-to-tune-a-persian-tar-or-setar',
    'how-to-tune-an-oud',
  ]);
  const { INSTRUMENTS } = await import('../labs/keybpm/instrumentTheory.js');
  for (const guide of tuning) {
    expect(INSTRUMENTS[guide.tuner.preset], guide.slug).toBeTruthy();
    for (const preset of guide.tuner.presets || []) expect(INSTRUMENTS[preset]).toBeTruthy();
    expect(guide.tuner.presets || [guide.tuner.preset]).toContain(guide.tuner.preset);
    // Every tuning lesson shows a real instrument where the pegs are explained.
    expect(
      guide.slug === 'how-to-use-the-sattari-live-tuner' ||
        guide.sections.some((section) => section.photos?.length)
    ).toBe(true);
  }
});

it('renders the tuner inside a tuning guide under one page heading', () => {
  render(
    <HelmetProvider>
      <MemoryRouter initialEntries={['/guides/how-to-tune-a-violin']}>
        <Routes>
          <Route path="/guides/:slug" element={<GuideArticle />} />
        </Routes>
      </MemoryRouter>
    </HelmetProvider>
  );
  expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  expect(screen.getByRole('heading', { level: 2, name: 'Tune your violin here' })).toBeVisible();
  // The lesson starts on the A string, so the tuner opens there.
  expect(screen.getByText(/TARGET A4/)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Start live tuner/ })).toBeEnabled();
  expect(screen.getByRole('heading', { level: 2, name: '3. Turn a peg safely' })).toBeVisible();
});
