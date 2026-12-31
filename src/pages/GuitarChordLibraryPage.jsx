import { memo, useCallback, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CHORD_TYPES, FLATS, ROOTS, buildChordIndex, chordMatches } from '../data/guitarChordIndex';
import { absoluteUrl, organizationSchema, websiteSchema } from '../data/siteSeo';
import { StructuredData } from '../utils/seo';
import { Page } from './MusicResources';
import './GuitarChordLibraryPage.css';

const LIMIT = 48;
const STRINGS = ['E', 'A', 'D', 'G', 'B', 'e'];

const url = absoluteUrl('/guides/guitar-chords');
const image = '/images/guitar-chord-library.png';
const title = 'Guitar Chord Library: 756 Free Diagrams';
const description =
  'Find guitar chords by name, root or type. Compare three positions for each of 252 chords, read fret numbers and switch to left-handed diagrams in standard tuning.';
const families = ROOTS.map((root) => ({
  root,
  id: 'chords-' + root.toLowerCase().replace('#', '-sharp'),
  name: (FLATS[root] ? root + ' / ' + FLATS[root] : root) + ' guitar chords',
}));
const schema = {
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  '@id': url + '#webpage',
  url,
  name: title,
  description,
  inLanguage: 'en',
  isAccessibleForFree: true,
  isPartOf: { '@id': websiteSchema['@id'] },
  publisher: { '@id': organizationSchema['@id'] },
  primaryImageOfPage: { '@type': 'ImageObject', url: absoluteUrl(image), width: 1200, height: 630 },
  mainEntity: {
    '@type': 'ItemList',
    name: 'Guitar chords by root note',
    numberOfItems: families.length,
    itemListElement: families.map(({ id, name }, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      url: url + '#' + id,
    })),
  },
};

// Keep the full chart in the initial HTML without mounting hundreds of hidden SVGs.
const ChordChart = memo(function ChordChart({ groups, onChoose }) {
  return (
    <section className="chord-chart" id="chord-chart" aria-labelledby="chart-title">
      <h2 id="chart-title">Guitar chord chart by root note</h2>
      <p>
        Open a root to compare 21 chord types. Each line gives one shape from low E to high E.
        Choose a chord name to see all three diagrams.
      </p>
      {families.map(({ root, id, name }) => (
        <details key={root} id={id}>
          <summary>{name}</summary>
          <ul>
            {groups
              .filter((group) => group.root === root)
              .map((group) => (
                <li key={group.name}>
                  <button type="button" onClick={() => onChoose(group)}>
                    {group.name}
                    {FLATS[root] && ' / ' + FLATS[root] + group.suffix}
                    <small>{group.label}</small>
                  </button>
                  {group.shapes.map(({ frets }) => (
                    <code key={frets.join(',')}>
                      {frets.map((f) => (f < 0 ? '×' : f)).join(' ')}
                    </code>
                  ))}
                </li>
              ))}
          </ul>
        </details>
      ))}
    </section>
  );
});

function Diagram({ chord, shape, leftHanded }) {
  const start = shape.position;
  const x = (string) => 27 + (leftHanded ? 5 - string : string) * 20;
  return (
    <svg
      className="chord-index-diagram"
      viewBox="0 0 154 151"
      role="img"
      aria-label={`${chord}: frets from low E to high E: ${shape.frets
        .map((fret) => (fret < 0 ? 'mute' : fret === 0 ? 'open' : fret))
        .join(', ')}`}
    >
      {STRINGS.map((string, i) => (
        <line key={i} x1={x(i)} x2={x(i)} y1="27" y2="127" />
      ))}
      {Array.from({ length: 5 }, (_, i) => (
        <line
          key={i}
          x1="27"
          x2="127"
          y1={27 + i * 25}
          y2={27 + i * 25}
          strokeWidth={i === 0 && start === 1 ? 3 : 1}
        />
      ))}
      <text x="12" y="43" textAnchor="middle">
        {start}
      </text>
      {shape.frets.map((fret, i) => (
        <g key={i}>
          {fret < 0 ? (
            <text className="chord-index-mute" x={x(i)} y="19" textAnchor="middle">
              ×
            </text>
          ) : fret === 0 ? (
            <circle className="chord-index-open" cx={x(i)} cy="13" r="4.5" />
          ) : (
            <circle
              className="chord-index-dot"
              cx={x(i)}
              cy={27 + (fret - start + 0.5) * 25}
              r="7"
            />
          )}
          <text x={x(i)} y="144" textAnchor="middle">
            {STRINGS[i]}
          </text>
        </g>
      ))}
    </svg>
  );
}

export default function GuitarChordLibraryPage() {
  const groups = useMemo(buildChordIndex, []);
  const [query, setQuery] = useState('');
  const [root, setRoot] = useState('');
  const [type, setType] = useState('all');
  const [leftHanded, setLeftHanded] = useState(false);
  const [limit, setLimit] = useState(LIMIT);
  const total = groups.reduce((count, group) => count + group.shapes.length, 0);
  const cards = useMemo(
    () =>
      groups
        .filter(
          (group) =>
            (!root || root === group.root) &&
            (type === 'all' || type === group.suffix) &&
            chordMatches(group, query)
        )
        .flatMap((group) => group.shapes.map((shape, i) => ({ group, shape, i })))
        .sort(
          (a, b) =>
            a.i - b.i ||
            CHORD_TYPES.findIndex(([suffix]) => suffix === a.group.suffix) -
              CHORD_TYPES.findIndex(([suffix]) => suffix === b.group.suffix) ||
            ROOTS.indexOf(a.group.root) - ROOTS.indexOf(b.group.root)
        ),
    [groups, root, type, query]
  );
  const controls = useRef(null);
  const choose = useCallback((group) => {
    setQuery('');
    setRoot(group.root);
    setType(group.suffix);
    setLimit(LIMIT);
    controls.current.querySelector('input').focus({ preventScroll: true });
    controls.current.scrollIntoView({ block: 'start' });
  }, []);
  function reset() {
    setQuery('');
    setRoot('');
    setType('all');
    setLimit(LIMIT);
  }
  return (
    <Page
      title="Guitar chord library"
      seoTitle={title}
      image={image}
      imageWidth={1200}
      imageHeight={630}
      category="Music Guides / Guitar"
      description={description}
      guidesBreadcrumb
    >
      <StructuredData data={schema} />
      <div className="chord-index">
        <p className="resource-lead">
          {total} chord diagrams · {groups.length} chord names · Standard tuning (E A D G B E)
        </p>
        <nav className="chord-jumps" aria-label="Guitar chord reference">
          <a href="#read-diagrams">How to read chord diagrams</a>
          <a href="#chord-chart">Full guitar chord chart</a>
          <Link to="/tuner/guitar">Tune your guitar</Link>
        </nav>
        <div className="chord-index-controls" ref={controls}>
          <label>
            Find a chord
            <input
              type="search"
              placeholder="C, Am, F#maj7…"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setLimit(LIMIT);
              }}
            />
          </label>
          <label>
            Root
            <select
              value={root}
              onChange={(event) => {
                setRoot(event.target.value);
                setLimit(LIMIT);
              }}
            >
              <option value="">All roots</option>
              {ROOTS.map((note) => (
                <option key={note} value={note}>
                  {note}
                  {FLATS[note] ? ' / ' + FLATS[note] : ''}
                </option>
              ))}
            </select>
          </label>
          <label>
            Chord type
            <select
              value={type}
              onChange={(event) => {
                setType(event.target.value);
                setLimit(LIMIT);
              }}
            >
              <option value="all">All types</option>
              {CHORD_TYPES.map(([suffix, label]) => (
                <option key={suffix} value={suffix}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="chord-index-toolbar">
          <span role="status">{cards.length} diagrams</span>
          <span>● Press fret · ○ Open string · × Mute</span>
          <label>
            <input
              type="checkbox"
              checked={leftHanded}
              onChange={(event) => setLeftHanded(event.target.checked)}
            />{' '}
            Left-handed
          </label>
        </div>
        {(query || root || type !== 'all') && cards.length > 0 && (
          <button className="chord-clear" type="button" onClick={reset}>
            Show all chords
          </button>
        )}
        <ul className="chord-index-grid">
          {cards.slice(0, limit).map(({ group, shape, i }) => (
            <li className="chord-index-card" key={group.name + ':' + i}>
              <h2>{group.name}</h2>
              <p>{group.label}</p>
              <Diagram chord={group.name} shape={shape} leftHanded={leftHanded} />
              <span className="chord-index-frets">
                {(leftHanded ? [...shape.frets].reverse() : shape.frets)
                  .map((fret) => (fret < 0 ? '×' : fret))
                  .join(' · ')}
              </span>
            </li>
          ))}
        </ul>
        {!cards.length && (
          <div className="chord-index-empty">
            <p>No matching diagrams. Try another chord name or reset the filters.</p>
            <button type="button" onClick={reset}>
              Reset filters
            </button>
          </div>
        )}
        {limit < cards.length && (
          <button
            className="chord-index-more"
            type="button"
            onClick={() => setLimit(limit + LIMIT)}
          >
            Show more diagrams ({Math.min(limit, cards.length)} of {cards.length})
          </button>
        )}
        <section className="chord-help" id="read-diagrams">
          <h2>How to read a guitar chord diagram</h2>
          <p>
            Each vertical line represents a string. In the right-handed view, the thick low E is on
            the left. The number beside the grid marks the first fret shown. Press the strings at
            the dots, play open strings (○ or 0) and skip muted strings (×). The left-handed switch
            mirrors the grid and the numbers below it.
          </p>
          <h3>Try an open C major chord</h3>
          <p>
            Read <strong>× 3 2 0 1 0</strong> from the thickest string to the thinnest. Skip low E.
            Put your ring finger on the third fret of A, middle finger on the second fret of D and
            index finger on the first fret of B. Let G and high E ring open. Pick each string from A
            onward and listen for a clear note.
          </p>
          <h3>Which guitar chords should I learn first?</h3>
          <p>
            Start with E minor and A minor. Keep your middle finger on the second fret of D as you
            switch. For E minor, play all six strings. For A minor, start on the A string. Then try
            C, G and D in{' '}
            <Link to="/guides/learn-guitar-from-a-song">a song you want to learn</Link>.
          </p>
          <h3>Why are there three shapes for each chord?</h3>
          <p>
            Different positions can put the same chord tones in a different order or octave. Choose
            the shape closest to your next chord for a shorter move. Extended chords list any
            omitted tones beside the chord name.
          </p>
          <p>
            These shapes use <Link to="/guides/how-to-tune-a-guitar">standard guitar tuning</Link>.
            In drop D the lowest string sounds two semitones lower, so shapes that use it need
            adjustment.
          </p>
          <Link to="/learn">Practice guitar with Sattari Learn</Link>
        </section>
        <ChordChart groups={groups} onChoose={choose} />
      </div>
    </Page>
  );
}
