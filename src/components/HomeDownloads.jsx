import { ArrowDownToLine, ArrowRight, ArrowUpRight } from 'lucide-react';
import './HomeDownloads.css';

const STORE = 'https://thecreatingco.com';
const PLUGINS = [
  {
    name: 'G Funk',
    line: 'The patchable synth you just played, for your own songs.',
    image: 'g-funk',
    height: 815,
    alt: 'G Funk plugin window with its synth panel, a patch cable and keyboard',
    file: `${STORE}/downloads/mac/g-funk-0.8.1-installer.dmg`,
    page: `${STORE}/music/g-funk/`,
    facts: ['0.8.1', '123 MB', 'macOS 11+'],
  },
  {
    name: 'Sattari Sound',
    line: 'A singing bowl and two gongs, struck, sung or played from your keyboard.',
    image: 'sattari-sound',
    height: 1024,
    alt: 'Sattari Sound plugin window with a large bronze gong and its sound controls',
    file: `${STORE}/downloads/mac/sattari-sound-0.8.0-installer.dmg`,
    page: `${STORE}/music/sattari-sound/`,
    facts: ['0.8.0', '47 MB', 'macOS 11+'],
  },
  {
    name: 'RetroVox',
    line: 'Type a line, pick a voice, and give each word its own note.',
    image: 'retrovox',
    height: 830,
    alt: 'RetroVox plugin window with rows of voices, a text box and a pink Talk button',
    file: 'https://retrovox-thecreatingco.netlify.app/RetroVox-WIP-0.8.0.pkg',
    page: 'https://retrovox-thecreatingco.netlify.app/',
    facts: ['0.8.0 test build', '196 MB', 'macOS 11+'],
  },
  {
    name: 'Sound Bowl',
    line: 'Strike it, sing it, or set it moving with the built-in sequencer.',
    image: 'sound-bowl',
    height: 1024,
    alt: 'Sound Bowl plugin window with a bronze bowl, shape controls and an eight-step sequencer',
    file: `${STORE}/downloads/mac/sound-bowl-0.7.0-installer.dmg`,
    page: `${STORE}/music/sound-bowl/`,
    facts: ['0.7.0', '47 MB', 'macOS 11+'],
  },
  {
    name: 'Sub Conjurer',
    line: 'Body, warmth and punch for drums and bass, or a sub layer of its own.',
    image: 'sub-conjurer',
    height: 700,
    alt: 'Sub Conjurer plugin window with Body and Punch dials beside a speaker cone',
    file: `${STORE}/downloads/mac/sub-conjurer-0.1.6-macos-universal.dmg`,
    page: `${STORE}/music/sub-conjurer/`,
    facts: ['0.1.6 beta', '27 MB', 'macOS 13.3+'],
  },
  {
    name: 'Auto Pitch + POLY',
    line: 'Tune a vocal with one dial. POLY does the same for chords.',
    image: 'auto-pitch',
    height: 879,
    alt: 'Auto Pitch plugin window with its tuning dial ringed by the twelve notes',
    file: 'https://github.com/armonon/studio-downloads/releases/download/sattari-tuning-v0.1.0-alpha.2/Sattari-Tuning-Alpha-0.1.0-alpha.2-mac.dmg',
    page: `${STORE}/auto-pitch-poly/`,
    facts: ['0.1.0 alpha', '129 MB', 'macOS 13.3+'],
  },
];

export default function HomeDownloads() {
  return (
    <section
      id="home-downloads"
      className="home-downloads home-section"
      aria-labelledby="home-downloads-title"
    >
      <div className="home-width">
        <div className="home-section-heading">
          <div>
            <p className="home-eyebrow">05 / Take them home</p>
            <h2 id="home-downloads-title">Free plugins for your Mac.</h2>
            <p className="home-section-description">
              For Logic, Ableton Live and other music apps. No account needed.
            </p>
          </div>
          <a
            className="home-text-link"
            href={`${STORE}/music/`}
            target="_blank"
            rel="noopener noreferrer"
          >
            See every plugin <ArrowUpRight size={18} />
          </a>
        </div>
        <ul className="home-plugins">
          {PLUGINS.map(({ name, line, image, height, alt, file, page, facts }) => (
            <li key={name}>
              <img
                src={`/images/plugins/${image}.webp`}
                alt={alt}
                width={image === 'sub-conjurer' ? 1050 : image === 'retrovox' ? 900 : 1200}
                height={height}
                loading="lazy"
                decoding="async"
              />
              <div className="home-plugin-text">
                <h3>{name}</h3>
                <p>{line}</p>
                <small>{facts.join(' · ')}</small>
              </div>
              <div className="home-plugin-links">
                <a className="home-plugin-get" href={file} aria-label={`Download ${name} for Mac`}>
                  <ArrowDownToLine size={17} /> Download
                </a>
                <a
                  href={page}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Details about ${name}`}
                >
                  Details <ArrowRight size={14} />
                </a>
              </div>
            </li>
          ))}
        </ul>
        <p className="home-plugins-note">
          Audio Unit and VST3, for Apple silicon and Intel. Signed and notarized by Apple, except
          RetroVox: macOS may ask you to allow its installer once, and its details page shows how.
          These are early versions, so work on a copy of your project.
        </p>
      </div>
    </section>
  );
}
