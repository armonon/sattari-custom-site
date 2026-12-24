import { expect, it } from 'vitest';
import { guideGroups } from '../data/guideIndex';
import { musicGuides } from '../data/musicGuides';
import phrases from '../data/guideSearchPhrases.json';
import { buildGuideSearch, correctSpelling, searchGuides } from './guideSearch';

const cards = guideGroups.flatMap((group) => group.guides);
const index = buildGuideSearch(phrases, cards, musicGuides);
const slugs = (text) => searchGuides(index, text).results.map((result) => result.card.slug);

it('answers every mapped question with its own guide first, once', () => {
  for (const [path, questions] of Object.entries(phrases)) {
    if (!path.startsWith('/guides/')) continue;
    for (const question of questions) {
      const { results } = searchGuides(index, question);
      expect(results[0]?.path, question).toBe(path);
      expect(new Set(results.map((result) => result.card)).size).toBe(results.length);
    }
  }
});

it.each([
  ['tune a violin', 'how-to-tune-a-violin'],
  ['violin tuning', 'how-to-tune-a-violin'],
  ['tune guitar', 'how-to-tune-a-guitar'],
  ['restring electric guitar', 'how-to-change-electric-guitar-strings'],
  ['bass guitar strings', 'how-to-change-bass-guitar-strings'],
  ['my guitar buzzes', 'when-does-my-guitar-need-a-setup'],
  ['how much is a guitar', 'choose-a-beginner-acoustic-guitar'],
  ['guitar out of tune', 'how-to-tune-a-guitar'],
  ['fix my guitar', 'when-does-my-guitar-need-a-setup'],
  ['broken violin', 'instrument-repairs-near-encino'],
  ['action too high', 'when-does-my-guitar-need-a-setup'],
  ['first guitar for my kid', 'choose-a-beginner-acoustic-guitar'],
  ['my string snapped', 'how-to-change-acoustic-guitar-strings'],
  ['buy strings', 'how-to-change-acoustic-guitar-strings'],
  ['EADGBE', 'how-to-tune-a-guitar'],
  ['karaoke', 'remove-vocals-for-karaoke'],
  ['drumsticks', 'drumsticks-for-beginners'],
  ['setar strings', 'how-to-change-setar-strings'],
  ['buy a cello bow', undefined],
  ['clean my guitar', 'how-to-care-for-a-guitar'],
  ['tuner', 'how-to-use-the-sattari-live-tuner'],
])('puts the right guide first for “%s”', (typed, slug) => {
  if (slug) expect(slugs(typed)[0]).toBe(slug);
  else expect(slugs(typed).every((found) => found.includes('cello'))).toBe(true);
});

it.each([
  ['ukelele', 'ukulele'],
  ['vilon', 'violin'],
  ['violin for my 7 year old', 'violin for my 7 year old'],
  ['tune my voilin', 'tune my violin'],
  ['gutar strings', 'guitar strings'],
  ['chello', 'cello'],
  ['violin viola', 'violin viola'],
])('reads “%s” as “%s”', (typed, meant) => {
  expect(correctSpelling(index, typed)).toBe(meant);
  expect(slugs(typed).length).toBeGreaterThan(0);
});

it('covers the common instruments when no instrument is named', () => {
  for (const typed of ['restring', 'broken string']) {
    expect(slugs(typed)).toContain('how-to-change-acoustic-guitar-strings');
    expect(slugs(typed)).toContain('how-to-change-electric-guitar-strings');
  }
});

it('offers the shop for price questions and nothing for nonsense', () => {
  expect(searchGuides(index, 'how much is a guitar').offer).toBe('shop');
  expect(searchGuides(index, 'violin lessons').offer).toBe('lessons');
  expect(searchGuides(index, 'tune a guitar').offer).toBe('');
  for (const typed of ['zzzz', 'qxyzqxyz', 'the', '']) expect(slugs(typed)).toEqual([]);
});
