import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { musicGuides } from '../data/musicGuides';
import { guideGroups } from '../data/guideIndex';
import { buildGuideSearch, searchGuides } from '../utils/guideSearch';

const cards = guideGroups.flatMap((group) => group.guides);

let loadedIndex;
function loadIndex() {
  if (!loadedIndex) {
    loadedIndex = import('../data/guideSearchPhrases.json')
      .then(({ default: phrases }) => buildGuideSearch(phrases, cards, musicGuides))
      .catch((error) => {
        loadedIndex = undefined;
        throw error;
      });
  }
  return loadedIndex;
}

export default function GuideFinder() {
  const [text, setText] = useState('');
  const [index, setIndex] = useState(null);
  const [failed, setFailed] = useState(false);
  const active = text.trim().length >= 2;
  useEffect(() => {
    if (!active || index) return;
    let mounted = true;
    loadIndex().then(
      (data) => {
        if (mounted) {
          setIndex(data);
          setFailed(false);
        }
      },
      () => {
        if (mounted) setFailed(true);
      }
    );
    return () => {
      mounted = false;
    };
  }, [active, index]);
  // Bring the search back when someone returns from a guide. It is kept with
  // this history entry only, so a fresh visit starts empty.
  useEffect(() => {
    const saved = window.history.state?.guideQuery;
    if (typeof saved === 'string') setText(saved);
  }, []);
  function search(value) {
    setText(value);
    window.history.replaceState({ ...window.history.state, guideQuery: value }, '');
  }
  const { results, meant, offer } = active && index ? searchGuides(index, text) : { results: [] };
  return (
    <div className="guide-finder" role="search" aria-label="Search the music guides">
      <label htmlFor="guide-query">Search the guides</label>
      <div className="guide-finder-input">
        <Search size={19} aria-hidden="true" />
        <input
          id="guide-query"
          type="search"
          value={text}
          maxLength={200}
          placeholder="Try “tune a violin” or “broken string”"
          onChange={(event) => search(event.target.value)}
        />
      </div>
      <div role="status" className={active ? 'guide-search-status' : undefined}>
        {active &&
          (index
            ? results.length
              ? meant
                ? `Showing results for “${meant}”`
                : 'Best matches'
              : 'No match yet. Try an instrument name, or pick one below.'
            : failed
              ? 'Guide search could not load. Pick an instrument below.'
              : 'Searching…')}
      </div>
      {active && offer && (
        <p className="guide-finder-shop">
          {offer === 'lessons' ? (
            <>
              Looking for a teacher?{' '}
              <Link to="/services/music-lessons-los-angeles">See music lessons</Link>
            </>
          ) : (
            <>
              Looking for prices? <Link to="/shop">Browse the shop</Link>
            </>
          )}
        </p>
      )}
      {active && index && !results.length && !offer && (
        <p className="guide-finder-shop">
          Not finding it? <Link to="/visit">Ask the shop</Link>
        </p>
      )}
      {active && results.length > 0 && (
        <ul className="guide-finder-results">
          {results.map(({ path, card, section }) => (
            <li key={path}>
              <Link to={path}>
                <strong>{card.title}</strong>
                <span>{section || card.line}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
