import { useCallback, useEffect, useState } from 'react';
import './InstagramShowreel.css';

const SLIDE_MS = 4500;

// The same posts the Instagram grid shows, as an auto-advancing slideshow.
// It pauses while the pointer or keyboard focus is inside it, and does not
// advance on its own for visitors who prefer reduced motion. With no posts
// (feed unavailable or not configured) it renders nothing.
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
  const go = useCallback(
    (step) => setIndex((current) => (current + step + count) % Math.max(count, 1)),
    [count]
  );

  useEffect(() => {
    if (count < 2 || paused || reducedMotion) return undefined;
    const timer = setInterval(() => go(1), SLIDE_MS);
    return () => clearInterval(timer);
  }, [count, paused, reducedMotion, go]);

  if (count === 0) return null;

  const reel = (
    <section
      className="showreel"
      aria-roledescription="carousel"
      aria-label="Sattari Instagram showreel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="showreel-stage" aria-live={paused || reducedMotion ? 'polite' : 'off'}>
        {posts.map((post, slide) => (
          <a
            key={post.id}
            href={post.permalink}
            target="_blank"
            rel="noopener noreferrer"
            className={`showreel-slide${slide === index ? ' is-active' : ''}`}
            aria-roledescription="slide"
            aria-label={`Post ${slide + 1} of ${count}: open on Instagram`}
            aria-hidden={slide === index ? undefined : 'true'}
            tabIndex={slide === index ? 0 : -1}
          >
            <img
              src={post.image}
              alt={post.caption || `Sattari Instagram post ${slide + 1}`}
              loading={slide === 0 ? 'eager' : 'lazy'}
            />
          </a>
        ))}
      </div>
      {count > 1 ? (
        <div className="showreel-controls">
          <button type="button" onClick={() => go(-1)} aria-label="Previous post">
            ‹
          </button>
          <div className="showreel-dots">
            {posts.map((post, slide) => (
              <button
                type="button"
                key={post.id}
                className={slide === index ? 'is-active' : ''}
                aria-label={`Show post ${slide + 1}`}
                aria-current={slide === index ? 'true' : undefined}
                onClick={() => setIndex(slide)}
              />
            ))}
          </div>
          <button type="button" onClick={() => go(1)} aria-label="Next post">
            ›
          </button>
        </div>
      ) : null}
    </section>
  );

  // The heading travels with the slideshow, so it never appears over nothing.
  return heading ? (
    <section className="container showreel-section">
      {heading}
      {reel}
    </section>
  ) : (
    reel
  );
}
