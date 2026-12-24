import { Fragment, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import {
  guideGroups,
  guideInstruments,
  guidePhotoCredits,
  guideTasks,
  guideThumbnail,
} from '../data/guideIndex';
import { toolDetails, toolReferencePath } from '../data/toolDetails';

const FIRST_SHOWN = 4;
const allGuides = guideGroups.flatMap((group) => group.guides);
const fits = (guide, instrument, task) =>
  (!instrument || guide.instruments.includes(instrument)) && (!task || guide.task === task);
const taskLabel = (id) => guideTasks.find((task) => task.id === id)?.label;
const instrumentLabel = (id) => guideInstruments.find((item) => item.id === id)?.label;
const pictures = {
  guitar: 'how-to-tune-a-guitar',
  bass: 'how-to-choose-a-bass-guitar',
  ukulele: 'how-to-tune-a-ukulele',
  violin: 'how-to-change-a-violin-string',
  viola: 'how-to-tune-a-viola',
  cello: 'how-to-change-a-cello-string',
  'tar-setar': 'how-to-change-persian-tar-strings',
  oud: 'how-to-change-oud-strings',
  drums: 'choose-your-first-cymbals',
  songs: 'how-to-find-the-key-of-a-song',
};

function GuideCard({ guide, hidden }) {
  return (
    <li className="guide-card" hidden={hidden}>
      <Link to={'/guides/' + guide.slug}>
        <img
          src={guideThumbnail(guide.slug)}
          alt=""
          loading="lazy"
          decoding="async"
          width="480"
          height="360"
        />
        <span className="guide-card-text">
          <span className="guide-card-task">{taskLabel(guide.task)}</span>
          <strong>{guide.title}</strong>
          <span className="guide-card-line">{guide.line}</span>
        </span>
      </Link>
    </li>
  );
}

function GuideGroup({ group }) {
  const [open, setOpen] = useState(false);
  const list = useRef(null);
  // The new cards appear above the button, so move there.
  useEffect(() => {
    if (open) list.current.children[FIRST_SHOWN].querySelector('a').focus({ preventScroll: true });
  }, [open]);
  const extra = group.guides.length > FIRST_SHOWN;
  return (
    <section className="guide-group" aria-labelledby={group.id}>
      <h2 id={group.id}>{group.title}</h2>
      <ul ref={list} className="guide-cards" id={group.id + '-guides'}>
        {group.guides.map((guide, index) => (
          <GuideCard key={guide.slug} guide={guide} hidden={!open && index >= FIRST_SHOWN} />
        ))}
      </ul>
      {extra && (
        <button
          type="button"
          className="guide-more"
          aria-expanded={open}
          aria-controls={group.id + '-guides'}
          onClick={() => setOpen(!open)}
        >
          {open ? 'Show fewer' : `Show all ${group.guides.length}`}
          <span className="guide-visually-hidden"> guides for {group.title}</span>
        </button>
      )}
    </section>
  );
}

const shopHelp = (
  <aside className="guide-strip" aria-label="Shop help">
    <p>
      <strong>Need a hand or a part?</strong> Ask about setups and repairs at our Woodland Hills
      shop, by appointment.
    </p>
    <div>
      <Link to="/services">Shop services</Link>
      <Link to="/shop">Browse the shop</Link>
    </div>
  </aside>
);

export default function GuideBrowser() {
  const location = useLocation();
  const [instrument, setInstrument] = useState('');
  const [task, setTask] = useState('');
  const [chosen, setChosen] = useState(null);
  const tasks = useRef(null);
  const matches = useRef(null);

  // Read the choice after the first render so it matches the prerendered page.
  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    if (instrumentLabel(query.get('for'))) setInstrument(query.get('for'));
    if (allGuides.some((guide) => fits(guide, query.get('for'), query.get('to'))))
      setTask(query.get('to') || '');
  }, []);
  // Links such as /guides#tuning open that task.
  useEffect(() => {
    const id = location.hash.slice(1);
    if (taskLabel(id)) {
      setTask(id);
      setInstrument('');
    }
  }, [location]);

  // On a phone the answer can land below the screen; bring it into view.
  useEffect(() => {
    if (!chosen || !matches.current) return;
    if (matches.current.getBoundingClientRect().top < window.innerHeight * 0.6) return;
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    tasks.current.scrollIntoView?.({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  }, [chosen]);

  function choose(nextInstrument, wantedTask) {
    // Changing instrument drops a task that has no guide for it.
    const nextTask = allGuides.some((guide) => fits(guide, nextInstrument, wantedTask))
      ? wantedTask
      : '';
    setInstrument(nextInstrument);
    setTask(nextTask);
    setChosen({});
    // Keep the choice in the address, so Back from a guide returns to it.
    // This is not a navigation: the page must not jump to the top.
    const query = new URLSearchParams(window.location.search);
    if (nextInstrument) query.set('for', nextInstrument);
    else query.delete('for');
    if (nextTask) query.set('to', nextTask);
    else query.delete('to');
    const search = query.toString();
    window.history.replaceState(
      window.history.state,
      '',
      window.location.pathname + (search ? '?' + search : '')
    );
  }

  const filtering = Boolean(instrument || task);
  const shown = allGuides.filter((guide) => fits(guide, instrument, task));
  const heading = [instrumentLabel(instrument), taskLabel(task)].filter(Boolean).join(': ');
  const count = `${shown.length} ${shown.length === 1 ? 'guide' : 'guides'}`;

  return (
    <>
      <div className="guide-choices" id="guide-topics">
        <div role="group" aria-labelledby="guide-pick-instrument">
          <h2 id="guide-pick-instrument">Pick your instrument</h2>
          <div className="guide-instruments">
            {guideInstruments.map((item) => (
              <button
                type="button"
                key={item.id}
                aria-pressed={instrument === item.id}
                onClick={() => choose(instrument === item.id ? '' : item.id, task)}
              >
                <img src={guideThumbnail(pictures[item.id])} alt="" width="480" height="360" />
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <div role="group" aria-labelledby="guide-pick-task" className="guide-tasks" ref={tasks}>
          <p id="guide-pick-task">What do you want to do?</p>
          <button type="button" aria-pressed={!task} onClick={() => choose(instrument, '')}>
            Everything
          </button>
          {guideTasks.map((item) => (
            <button
              type="button"
              key={item.id}
              id={item.id}
              aria-pressed={task === item.id}
              hidden={!allGuides.some((guide) => fits(guide, instrument, item.id))}
              onClick={() => choose(instrument, task === item.id ? '' : item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <p role="status" className="guide-visually-hidden">
        {filtering ? `${heading}, ${count}` : ''}
      </p>
      {filtering && (
        <section className="guide-group" aria-labelledby="guide-matches">
          <div className="guide-matches-heading">
            <h2 id="guide-matches" ref={matches}>
              {heading}
            </h2>
            <span>{count}</span>
            <button type="button" className="guide-more" onClick={() => choose('', '')}>
              Show all guides
            </button>
          </div>
          <ul className="guide-cards">
            {shown.map((guide) => (
              <GuideCard key={guide.slug} guide={guide} />
            ))}
          </ul>
          {shopHelp}
        </section>
      )}
      <div hidden={filtering}>
        {guideGroups.map((group, index) => (
          <Fragment key={group.id}>
            <GuideGroup group={group} />
            {index === 1 && shopHelp}
          </Fragment>
        ))}
      </div>
      <section className="guide-group" aria-labelledby="free-tools">
        <h2 id="free-tools">Free tools to use with the guides</h2>
        <div className="guide-tools">
          {Object.values(toolDetails).map((tool) => (
            <Link to={toolReferencePath(tool)} key={tool.key}>
              {tool.name}
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>
      <details className="guide-credits">
        <summary>Photo credits</summary>
        <p>Cropped for this page. Other photographs are by Sattari Music.</p>
        <ul>
          {guidePhotoCredits.map((credit) => (
            <li key={credit.title}>
              {credit.title}: <a href={credit.sourceUrl}>{credit.author}</a>
              {credit.license && (
                <>
                  {', '}
                  {credit.licenseUrl ? (
                    <a href={credit.licenseUrl}>{credit.license}</a>
                  ) : (
                    credit.license
                  )}
                </>
              )}
            </li>
          ))}
        </ul>
      </details>
    </>
  );
}
