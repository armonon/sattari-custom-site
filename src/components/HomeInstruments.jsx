import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Hand,
  Infinity as Sustain,
  Volume2,
} from 'lucide-react';
import './HomeInstruments.css';

const INSTRUMENTS = {
  synth: {
    name: 'G Funk',
    kind: 'Patchable synth',
    hint: 'Press the keys. Push any fader to change the sound.',
    touchHint: 'Play the keys. Push any fader on the synth to change the sound.',
    full: 'https://thecreatingco.com/music/g-funk/',
  },
  bowl: {
    name: 'Sound Bowl',
    kind: 'Singing metal',
    hint: 'Tap to strike. Hold to make it sing, then drag to change the speed and pressure.',
    touchHint: 'Tap to strike. Hold to make it sing, then slide your finger.',
    full: 'https://thecreatingco.com/music/sound-bowl/',
  },
};
const FINISHES = [
  ['bronze', 'Bronze'],
  ['silver', 'Silver'],
  ['dark', 'Dark bronze'],
];
const TYPED = 'awsedftgyhujk';
const BLACK = new Set([1, 3, 6, 8, 10]);
const NOTES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
const noteName = (note) => `${NOTES[note % 12]}${Math.floor(note / 12) - 1}`;
const isTyping = (target) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    /^(TEXTAREA|SELECT)$/.test(target.tagName) ||
    (target.tagName === 'INPUT' && target.type !== 'range'));

// One octave of keys for phones, where the ones on the model are too small.
function TouchKeys({ low, held, onPress, onRelease }) {
  const pointers = useRef(new Map());
  const notes = Array.from({ length: 13 }, (_, i) => low + i);
  const whites = notes.filter((note) => !BLACK.has(note % 12));
  const under = (event) => {
    const key = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-note]');
    return key ? Number(key.dataset.note) : null;
  };
  const to = (id, note) => {
    const before = pointers.current.get(id);
    if (before === note) return;
    if (note !== null) onPress(note, id);
    if (before !== undefined && before !== null) onRelease(before, id);
    pointers.current.set(id, note);
  };
  const lift = (event) => {
    const note = pointers.current.get(event.pointerId);
    pointers.current.delete(event.pointerId);
    if (note !== undefined && note !== null) onRelease(note, event.pointerId);
  };
  return (
    <div
      className="play-keys"
      role="group"
      aria-label="Keyboard"
      onPointerDown={(event) => {
        if (event.button > 0) return;
        event.currentTarget.setPointerCapture?.(event.pointerId);
        to(event.pointerId, under(event));
      }}
      onPointerMove={(event) => {
        if (pointers.current.has(event.pointerId)) to(event.pointerId, under(event));
      }}
      onPointerUp={lift}
      onPointerCancel={lift}
    >
      {notes.map((note) => {
        const black = BLACK.has(note % 12);
        const place = whites.indexOf(black ? note - 1 : note);
        const width = 100 / whites.length;
        return (
          <button
            type="button"
            key={note}
            data-note={note}
            aria-label={noteName(note)}
            className={`play-key${black ? ' is-black' : ''}${held.includes(note) ? ' is-held' : ''}`}
            style={
              black
                ? { left: `${(place + 1) * width - width * 0.31}%`, width: `${width * 0.62}%` }
                : { left: `${place * width}%`, width: `${width}%` }
            }
            onKeyDown={(event) => {
              if (event.repeat || (event.key !== 'Enter' && event.key !== ' ')) return;
              event.preventDefault();
              onPress(note, 'button');
            }}
            onKeyUp={() => onRelease(note, 'button')}
            onBlur={() => onRelease(note, 'button')}
          >
            {note % 12 === 0 && <span>{noteName(note)}</span>}
          </button>
        );
      })}
    </div>
  );
}

export default function HomeInstruments() {
  const sectionRef = useRef(null);
  const mountRef = useRef(null);
  const stageRef = useRef(null);
  const activeRef = useRef(false);
  const visibleRef = useRef(false);
  const [near, setNear] = useState(false);
  const [status, setStatus] = useState('waiting');
  const [current, setCurrent] = useState('synth');
  const [sounds, setSounds] = useState([]);
  const [sound, setSound] = useState(0);
  const [held, setHeld] = useState([]);
  const [octave, setOctave] = useState(48);
  const [told, setTold] = useState(null);
  const [finish, setFinish] = useState('bronze');
  const [sustain, setSustain] = useState(false);
  const [singing, setSinging] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const instrument = INSTRUMENTS[current];

  // The models are a few megabytes, so they load only as the section comes near.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !window.IntersectionObserver) return undefined;
    if (navigator.connection?.saveData) setStatus('ask');
    else {
      const approach = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          approach.disconnect();
          setNear(true);
        },
        { rootMargin: '700px 0px' }
      );
      approach.observe(section);
      return () => approach.disconnect();
    }
    return undefined;
  }, []);

  useEffect(() => {
    if (!near) return undefined;
    let cancelled = false;
    let stage = null;
    setStatus('loading');
    const fail = () => {
      if (!cancelled) setStatus('failed');
    };
    import('../instruments/createInstrumentStage')
      .then(({ createInstrumentStage }) =>
        cancelled
          ? null
          : createInstrumentStage({
              mount: mountRef.current,
              reducedMotion: Boolean(
                window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
              ),
              onReady: (ready) => {
                if (cancelled) return;
                setSounds(ready.sounds);
                setStatus('ready');
              },
              onError: fail,
              onTell: (label, value) => setTold(label ? { label, value } : null),
              onSelect: (name) => pickRef.current(name),
              onKeys: setHeld,
              onBowl: (view) => setSinging(view.locked),
            })
      )
      .then((made) => {
        if (!made) return;
        if (cancelled) {
          made.dispose();
          return;
        }
        stage = made;
        stageRef.current = made;
        made.setVisible(visibleRef.current && !document.hidden);
      })
      .catch(fail);
    return () => {
      cancelled = true;
      stage?.dispose();
      stageRef.current = null;
    };
  }, [near]);

  useEffect(() => {
    const section = mountRef.current;
    if (!section || !window.IntersectionObserver) return undefined;
    const sync = () => {
      const on = visibleRef.current && !document.hidden;
      if (!on) setSustain(false);
      stageRef.current?.setVisible(on);
    };
    const watch = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
        if (!entry.isIntersecting) activeRef.current = false;
        sync();
      },
      { threshold: 0.05 }
    );
    watch.observe(section);
    document.addEventListener('visibilitychange', sync);
    return () => {
      watch.disconnect();
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  const pick = useCallback((name) => {
    setCurrent(name);
    setTold(null);
    setSustain(false);
    stageRef.current?.select(name);
  }, []);
  const pickRef = useRef(pick);
  pickRef.current = pick;

  // Letter keys play once the visitor has touched the section, and only while
  // it is on screen, so they never surprise someone reading the page.
  useEffect(() => {
    if (status !== 'ready') return undefined;
    const down = new Map();
    const onDown = (event) => {
      if (!activeRef.current || event.repeat || event.metaKey || event.ctrlKey || event.altKey)
        return;
      if (isTyping(event.target)) return;
      const step = event.key.length === 1 ? TYPED.indexOf(event.key.toLowerCase()) : -1;
      if (step < 0) return;
      if (current === 'bowl') {
        if (step === 0) stageRef.current?.strike();
        return;
      }
      const note = octave + step;
      down.set(event.key.toLowerCase(), note);
      stageRef.current?.press(note, 'typed');
    };
    const lift = (key) => {
      if (!down.has(key)) return;
      stageRef.current?.release(down.get(key), 'typed');
      down.delete(key);
    };
    const onUp = (event) => lift(event.key.toLowerCase());
    const onBlur = () => [...down.keys()].forEach(lift);
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    window.addEventListener('blur', onBlur);
    return () => {
      onBlur();
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [status, current, octave]);

  const ready = status === 'ready';
  const choose = (next) => {
    const index = (next + sounds.length) % sounds.length;
    setSound(index);
    stageRef.current?.setSound(index);
  };
  const changeOctave = (step) => {
    stageRef.current?.releaseAll();
    setOctave((low) => Math.min(72, Math.max(36, low + step)));
  };
  const toggleSustain = () => {
    stageRef.current?.setLock(!sustain);
    setSustain(!sustain);
  };

  return (
    <section
      id="home-play"
      ref={sectionRef}
      className="home-play home-section"
      data-instrument={current}
      aria-labelledby="home-play-title"
      onPointerDown={() => {
        activeRef.current = true;
      }}
      onFocus={() => {
        activeRef.current = true;
      }}
    >
      <div className="home-width">
        <div className="home-section-heading">
          <div>
            <p className="home-eyebrow">04 / Play it right here</p>
            <h2 id="home-play-title">Go on, make some noise.</h2>
            <p className="home-section-description">
              A patchable synth and a singing bowl, live in your browser. Nothing to install.
            </p>
          </div>
          <div className="play-tabs" role="group" aria-label="Choose an instrument">
            {Object.entries(INSTRUMENTS).map(([id, { name, kind }]) => (
              <button type="button" key={id} aria-pressed={current === id} onClick={() => pick(id)}>
                <strong>{name}</strong>
                <small>{kind}</small>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="play-stage" data-status={status}>
        <picture className="play-poster">
          <source media="(max-width: 760px)" srcSet="/images/home/instruments-phone.webp" />
          <img
            src="/images/home/instruments.webp"
            alt="The G Funk synth with patch cables, beside a hammered bronze Sound Bowl"
            width="1600"
            height="756"
            loading="lazy"
            decoding="async"
          />
        </picture>
        <div
          ref={mountRef}
          className="play-canvas"
          role="img"
          aria-label={`${instrument.name} in 3D. ${instrument.hint}`}
        />
        {status === 'loading' && (
          <p className="play-note" role="status">
            Setting up the instruments…
          </p>
        )}
        {status === 'ask' && (
          <button type="button" className="play-note is-button" onClick={() => setNear(true)}>
            Load the instruments (about 3 MB)
          </button>
        )}
        {status === 'failed' && (
          <p className="play-note" role="status">
            The 3D stage can’t run in this browser.{' '}
            <a href={instrument.full}>Open {instrument.name} on its own page</a>.
          </p>
        )}
        {ready && told && (
          <p className="play-note is-value" aria-hidden="true">
            {told.label} <strong>{told.value}</strong>
          </p>
        )}
      </div>

      <div className="home-width">
        {ready && current === 'synth' && (
          <TouchKeys
            low={octave}
            held={held}
            onPress={(note, who) => stageRef.current?.press(note, `touch-${who}`)}
            onRelease={(note, who) => stageRef.current?.release(note, `touch-${who}`)}
          />
        )}
        <div className="play-bar">
          {current === 'synth' ? (
            <>
              <div className="play-picker" role="group" aria-label="Sound">
                <button
                  type="button"
                  aria-label="Previous sound"
                  disabled={!ready}
                  onClick={() => choose(sound - 1)}
                >
                  <ChevronLeft size={18} />
                </button>
                <label>
                  <small>{sounds[sound]?.kind || 'Sound'}</small>
                  <select
                    aria-label="Sound"
                    disabled={!ready}
                    value={sound}
                    onChange={(event) => choose(Number(event.target.value))}
                  >
                    {(sounds.length ? sounds : [{ name: 'Triple Glide' }]).map(({ name }, i) => (
                      <option key={name} value={i}>
                        {name}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  type="button"
                  aria-label="Next sound"
                  disabled={!ready}
                  onClick={() => choose(sound + 1)}
                >
                  <ChevronRight size={18} />
                </button>
              </div>
              <div className="play-octave" role="group" aria-label="Octave">
                <button
                  type="button"
                  aria-label="Lower octave"
                  disabled={!ready || octave <= 36}
                  onClick={() => changeOctave(-12)}
                >
                  −
                </button>
                <span>
                  <kbd>A</kbd>–<kbd>K</kbd> <small>{noteName(octave)}</small>
                </span>
                <button
                  type="button"
                  aria-label="Higher octave"
                  disabled={!ready || octave >= 72}
                  onClick={() => changeOctave(12)}
                >
                  +
                </button>
              </div>
            </>
          ) : (
            <>
              <button
                type="button"
                className="play-strike"
                disabled={!ready}
                onClick={() => stageRef.current?.strike()}
              >
                <Hand size={16} /> Strike
              </button>
              <button
                type="button"
                className="play-toggle"
                aria-pressed={sustain}
                disabled={!ready}
                onClick={toggleSustain}
              >
                <Sustain size={16} /> {singing ? 'Singing on its own' : 'Keep singing'}
              </button>
              <div className="play-finish" role="group" aria-label="Metal">
                {FINISHES.map(([id, name]) => (
                  <button
                    type="button"
                    key={id}
                    data-metal={id}
                    aria-label={name}
                    title={name}
                    aria-pressed={finish === id}
                    disabled={!ready}
                    onClick={() => {
                      setFinish(id);
                      stageRef.current?.setMetal(id);
                    }}
                  />
                ))}
              </div>
            </>
          )}
          <label className="play-volume">
            <Volume2 size={16} aria-hidden="true" />
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              aria-label="Volume"
              disabled={!ready}
              onChange={(event) => {
                setVolume(Number(event.target.value));
                stageRef.current?.setVolume(Number(event.target.value));
              }}
            />
          </label>
          <a className="play-full" href={instrument.full} target="_blank" rel="noreferrer">
            Full version & Mac plugin <ArrowUpRight size={16} />
          </a>
        </div>
        <p className="play-hint">
          <span className="is-mouse">
            {sustain && current === 'bowl' && !singing
              ? 'Hold the bowl, then let go. It keeps singing.'
              : instrument.hint}
          </span>
          <span className="is-touch">
            {sustain && current === 'bowl' && !singing
              ? 'Hold the bowl, then let go. It keeps singing.'
              : instrument.touchHint}
          </span>
        </p>
      </div>
    </section>
  );
}
