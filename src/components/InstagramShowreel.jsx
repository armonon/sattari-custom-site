import { useCallback, useEffect, useState } from 'react';
import './InstagramShowreel.css';

const SLIDE_MS = 4000;
const VISIBLE = 3;

// The site's Instagram posts as a sliding strip, three in view at a time. It
// advances one post at a time, pauses while the pointer or keyboard focus is
// inside it, and does not move on its own for visitors who prefer reduced
// motion. With no posts (feed unavailable or not configured) it renders nothing.
export default function InstagramShowreel({ heading = null }) {
  const [posts, setPosts] = useState([]);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    let mounted = true;
    fetch('/.netlify/functions/instagram-feed')
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((data) => {
        if (mounted) setPosts(Array.isArray(data.posts) ? data.posts : []);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const query = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!query) return undefined;
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener?.('change', update);
    return () => query.removeEventListener?.('change', update);
  }, []);

  const count = posts.length;
  // The furthest the strip can slide while still showing three posts.
  const last = Math.max(0, count - VISIBLE);
  const go = useCallback(
    (step) =>
      setIndex((current) => {
        const next = current + step;
        if (next > last) return 0;
        if (next < 0) return last;
        return next;
      }),
    [last]
  );

  useEffect(() => {
    if (last === 0 || paused || reducedMotion) return undefined;
    const timer = setInterval(() => go(1), SLIDE_MS);
    return () => clearInterval(timer);
  }, [last, paused, reducedMotion, go]);

  if (count === 0) return null;

  const reel = (
    <section
      className="showreel"
      aria-roledescription="carousel"
      aria-label="Sattari Instagram posts"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="showreel-stage">
        <div
          className="showreel-track"
          style={{ transform: `translateX(calc(${-index} * (100% + var(--showreel-gap)) / 3))` }}
        >
          {posts.map((post, slide) => {
            const visible = slide >= index && slide < index + VISIBLE;
            return (
              <a
                key={post.id}
                href={post.permalink}
                target="_blank"
                rel="noopener noreferrer"
                className="showreel-slide"
                aria-label={`Post ${slide + 1} of ${count}: open on Instagram`}
                aria-hidden={visible ? undefined : 'true'}
                tabIndex={visible ? 0 : -1}
              >
                <img
                  src={post.image}
                  alt={post.caption || `Sattari Instagram post ${slide + 1}`}
                  loading={slide < VISIBLE ? 'eager' : 'lazy'}
                />
              </a>
            );
          })}
        </div>
      </div>
      {last > 0 ? (
        <div className="showreel-controls">
          <button type="button" onClick={() => go(-1)} aria-label="Previous posts">
            ‹
          </button>
          <button type="button" onClick={() => go(1)} aria-label="Next posts">
            ›
          </button>
        </div>
      ) : null}
    </section>
  );

  // The heading travels with the strip, so it never appears over nothing.
  return heading ? (
    <section className="container showreel-section">
      {heading}
      {reel}
    </section>
  ) : (
    reel
  );
}
