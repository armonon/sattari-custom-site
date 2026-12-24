// Search for the /guides page: one result per guide, in plain words.
import { normalizePhrase } from './guideFinder';

const fillers = new Set(
  (
    'a about am an and any are as at be best by can cant did do does doesnt dont easy for from get ' +
    'good guide guides have help how i in is isnt it its keep keeps learn make me much music musical my need ' +
    'new of off on one or our out please safely should show some that the their them there these they this to too use ' +
    'want was way we what when where which why will with work wont would you your instrument instruments step'
  ).split(' ')
);
const meanings = {
  restring: ['change', 'string'],
  replace: ['change'],
  swap: ['change'],
  install: ['change'],
  broken: ['change'],
  broke: ['change'],
  break: ['change'],
  snap: ['change'],
  fix: ['repair'],
  buy: ['choose'],
  first: ['choose'],
  kid: ['choose'],
  child: ['choose'],
  children: ['choose'],
  pick: ['choose'],
  price: ['choose'],
  cost: ['choose'],
  cheap: ['choose'],
  select: ['choose'],
  uke: ['ukulele'],
  fiddle: ['violin'],
  drumstick: ['drum', 'stick'],
  bpm: ['tempo'],
  // Open strings, as people type them.
  eadgbe: ['tune', 'guitar'],
  dadgad: ['tune', 'guitar'],
  eadg: ['tune', 'bass'],
  gcea: ['tune', 'ukulele'],
  gdae: ['tune', 'violin'],
  cgda: ['tune', 'viola', 'cello'],
};
const lessons = /\b(lessons?|class|classes|teacher|teachers)\b/;
const prices = /\b(price|prices|cost|costs|how much|cheap|buy|sale|sell|shop|store)\b/;
const instrumentWords = {
  guitar: 'guitar',
  acoustic: 'guitar',
  bass: 'bass',
  ukulele: 'ukulele',
  violin: 'violin',
  viola: 'viola',
  cello: 'cello',
  tar: 'tar-setar',
  setar: 'tar-setar',
  oud: 'oud',
  drum: 'drums',
  snare: 'drums',
  cymbal: 'drums',
};

function stem(word) {
  if (word.length < 4) return word;
  let base = word;
  for (const ending of ['ing', 'ed', 'es', 's']) {
    if (word.endsWith(ending) && !word.endsWith('ss') && word.length - ending.length >= 3) {
      base = word.slice(0, -ending.length);
      // snapped, slipping
      if (/([bdgmnprt])\1$/.test(base)) base = base.slice(0, -1);
      break;
    }
  }
  // tuning, tunes and tune meet at "tun"; string and bring keep their endings.
  if (/^(str|br|sw)$/.test(base) || word === 'string') return word;
  return base.replace(/e$/, '');
}
const meaningOf = new Map(
  Object.entries(meanings).map(([word, means]) => [stem(word), means.map(stem)])
);
const instrumentOf = new Map(Object.entries(instrumentWords).map(([word, id]) => [stem(word), id]));
const wordsIn = (text) =>
  normalizePhrase(text)
    .split(' ')
    .filter((word) => word && !fillers.has(word));
const termsIn = (text) =>
  wordsIn(text).flatMap((word) => {
    const base = stem(word);
    return meaningOf.get(base) || [base];
  });

export function buildGuideSearch(phrases, cards, guides) {
  const bySlug = new Map(guides.map((guide) => [guide.slug, guide]));
  const exact = new Map();
  const spellings = new Map(Object.keys({ ...meanings, ...instrumentWords }).map((w) => [w, 50]));
  const entries = cards.map((card) => {
    const path = '/guides/' + card.slug;
    const guide = bySlug.get(card.slug);
    const asked = phrases[path] || [];
    const sections = guide.sections.map((section, index) => {
      const target = path + '#' + (section.id || 'guide-section-' + (index + 1));
      const questions = phrases[target] || [];
      for (const question of questions) {
        exact.set(normalizePhrase(question), { path: target, card, section: section.title });
      }
      return { path: target, title: section.title, texts: [section.title, ...questions] };
    });
    for (const question of asked) exact.set(normalizePhrase(question), { path, card });
    const sectionTexts = sections.flatMap((section) => section.texts);
    for (const text of [card.title, card.line, guide.title, ...asked, ...sectionTexts]) {
      for (const word of wordsIn(text)) spellings.set(word, (spellings.get(word) || 0) + 1);
    }
    return {
      card,
      path,
      name: new Set(termsIn(card.title)),
      title: new Set(termsIn(card.title + ' ' + guide.title)),
      main: new Set(termsIn([card.line, ...asked].join(' '))),
      detail: new Set(termsIn(sectionTexts.join(' '))),
      sections,
    };
  });
  const uses = new Map();
  for (const entry of entries) {
    for (const term of new Set([...entry.title, ...entry.main, ...entry.detail])) {
      uses.set(term, (uses.get(term) || 0) + 1);
    }
  }
  return { entries, exact, spellings, uses };
}

// Edits needed to turn one word into another, counting a swapped pair as one.
function editDistance(a, b) {
  const rows = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) rows[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      rows[i][j] = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        rows[i][j] = Math.min(rows[i][j], rows[i - 2][j - 2] + 1);
      }
    }
  }
  return rows[a.length][b.length];
}

const known = (index, word) =>
  word.length < 4 || fillers.has(word) || meaningOf.has(stem(word)) || index.uses.has(stem(word));

// "ukelele" becomes "ukulele". Words the guides already use are left alone.
export function correctSpelling(index, text) {
  return normalizePhrase(text)
    .split(' ')
    .map((word) => {
      if (known(index, word)) return word;
      let best = null;
      for (const [candidate, count] of index.spellings) {
        // Instrument names are the words people misspell most, so allow one more slip.
        const named = Object.hasOwn(instrumentWords, candidate) && candidate.length > 4;
        const allowed = word.length >= 7 || (named && word.length >= 5) ? 2 : 1;
        if (candidate.length < 4 || Math.abs(candidate.length - word.length) > allowed) continue;
        const distance = editDistance(word, candidate);
        if (distance > allowed) continue;
        if (!best || distance < best.distance || (distance === best.distance && count > best.count))
          best = { candidate, distance, count };
      }
      return best ? best.candidate : word;
    })
    .join(' ');
}

export function searchGuides(index, text, limit = 6) {
  const typed = normalizePhrase(text);
  const spelled = correctSpelling(index, text);
  const plain = spelled.replace(/\bhow much\b/, 'price');
  // Shopping for strings leads to fitting them; a broken guitar is a repair.
  const sense = /\bstrings?\b/.test(plain)
    ? plain.replace(prices, 'change')
    : plain.replace(/\b(broken?|crack(ed)?|fix)\b/, /\bguitar\b/.test(plain) ? 'fix setup' : 'fix');
  const terms = [...new Set(termsIn(sense))];
  const offer = lessons.test(spelled) ? 'lessons' : prices.test(spelled) ? 'shop' : '';
  const match = index.exact.get(typed);
  const results = match ? [{ ...match, score: Infinity }] : [];
  const instruments = terms.map((term) => instrumentOf.get(term)).filter(Boolean);
  // "acoustic violin" and "bass guitar" name one instrument, not two.
  if (instruments.length > 1 && terms.includes(stem('acoustic')))
    instruments.splice(instruments.indexOf('guitar'), 1);
  if (instruments.includes('bass') && instruments.includes('guitar'))
    instruments.splice(instruments.indexOf('guitar'), 1);
  const weight = (term) => Math.log(1 + index.entries.length / (index.uses.get(term) || 0.5));
  const total = terms.reduce((sum, term) => sum + weight(term), 0);

  for (const [order, entry] of index.entries.entries()) {
    if (!terms.length || entry.card === match?.card) continue;
    if (instruments.length && !instruments.some((id) => entry.card.instruments.includes(id)))
      continue;
    let score = 0;
    let found = 0;
    for (const term of terms) {
      const place = entry.name.has(term)
        ? 3
        : entry.title.has(term)
          ? 2.2
          : entry.main.has(term)
            ? 1.5
            : entry.detail.has(term)
              ? 0.8
              : 0;
      if (place) found += weight(term);
      score += place * weight(term);
    }
    // Naming an instrument is enough: “violin for my 7 year old” still finds violins.
    if (!found || (!instruments.length && found < total * 0.6)) continue;
    // Send a detailed question to the step that answers it.
    const missing = terms.filter((term) => !entry.title.has(term) && !entry.main.has(term));
    const step =
      missing.length > 0 &&
      entry.sections.find((section) => {
        const has = new Set(section.texts.flatMap(termsIn));
        return missing.every((term) => has.has(term));
      });
    results.push({
      path: step ? step.path : entry.path,
      card: entry.card,
      section: step ? step.title : undefined,
      score: score / total - order / 1000,
    });
  }
  results.sort((a, b) => b.score - a.score);
  const best = results.find((result) => result.score !== Infinity)?.score || 0;
  return {
    results: results.filter((result) => result.score >= best * 0.55).slice(0, limit),
    meant: spelled !== typed && results.length ? spelled : '',
    offer,
  };
}
