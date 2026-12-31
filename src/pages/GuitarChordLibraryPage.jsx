import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CHORD_TYPES, FLATS, ROOTS, buildChordIndex, chordMatches } from '../data/guitarChordIndex';
import { Page } from './MusicResources';
import './GuitarChordLibraryPage.css';

const LIMIT = 48;
const STRINGS = ['E', 'A', 'D', 'G', 'B', 'e'];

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
  function reset() {
    setQuery('');
    setRoot('');
    setType('all');
    setLimit(LIMIT);
  }
  return (
    <Page
      title="Guitar chord library"
      seoTitle="Guitar Chord Library: 756 Free Chord Diagrams"
      category="Music Guides / Guitar"
      description="Browse 756 guitar chord diagrams in standard tuning. Search 252 chords by root and type, explore alternate positions, and mirror shapes for left-handed guitar."
      guidesBreadcrumb
    >
      <div className="chord-index">
        <p className="resource-lead">
          {total} chord diagrams · {groups.length} chord names · Standard tuning (E A D G B E)
        </p>
        <div className="chord-index-controls">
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
        <p className="chord-index-note">
          The number at the left of each diagram is its starting fret. Shapes are generated for
          standard tuning and checked against the notes of each chord. Alternate fingerings depend
          on hand size and technique; extended chords may omit the tones indicated in their labels.
        </p>
        <Link to="/learn">Practice guitar with Sattari Learn</Link>
      </div>
    </Page>
  );
}
