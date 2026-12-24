// How each guide appears on /guides: its group, what it helps with, a short
// title and line, and the photograph its thumbnail is cut from.
// Thumbnails are written by scripts/render-guide-thumbnails.mjs.
import { musicGuides } from './musicGuides.js';

export const guideTasks = [
  { id: 'tuning', label: 'Tune' },
  { id: 'string-replacement', label: 'Change strings' },
  { id: 'choosing', label: 'Choose' },
  { id: 'practice-and-care', label: 'Play and care' },
  { id: 'instrument-history', label: 'History and sound' },
];

export const guideInstruments = [
  { id: 'guitar', label: 'Guitar' },
  { id: 'bass', label: 'Bass' },
  { id: 'ukulele', label: 'Ukulele' },
  { id: 'violin', label: 'Violin' },
  { id: 'viola', label: 'Viola' },
  { id: 'cello', label: 'Cello' },
  { id: 'tar-setar', label: 'Tar and setar' },
  { id: 'oud', label: 'Oud' },
  { id: 'drums', label: 'Drums' },
  { id: 'songs', label: 'Songs' },
];

const tune = 'tuning';
const restring = 'string-replacement';
const choose = 'choosing';
const care = 'practice-and-care';
const history = 'instrument-history';
const photos = '/images/guides/';
const shop = '/sattari site/';
const gallery = '/images/local-gallery/';

// [slug, task, instruments, short title, line, photograph]
const groups = [
  {
    id: 'guitar-and-bass',
    title: 'Guitar',
    guides: [
      [
        'how-to-tune-a-guitar',
        tune,
        ['guitar'],
        'Tune a guitar',
        'Standard, drop D and open tunings, with the tuner on the page.',
        photos + 'acoustic-string-change/loosen-the-key.webp',
      ],
      [
        'how-to-change-acoustic-guitar-strings',
        restring,
        ['guitar'],
        'Change acoustic strings',
        'Take off, fit and wind each string, with close-ups.',
        photos + 'acoustic-string-change/ball-and-pin.webp',
      ],
      [
        'how-to-change-electric-guitar-strings',
        restring,
        ['guitar'],
        'Change electric strings',
        'Find your bridge type, then thread and wind.',
        photos + 'electric-string-change/tuning-post-wraps.webp',
      ],
      [
        'choose-a-beginner-acoustic-guitar',
        choose,
        ['guitar'],
        'Choose an acoustic guitar',
        'A simple fit check and a three-note test.',
        shop + 'guitars/steel-acoustic-3.jpg',
      ],
      [
        'how-to-change-classical-guitar-strings',
        restring,
        ['guitar'],
        'Change classical strings',
        'Tie the bridge knot and wind each string.',
        photos + 'classical-string-change/trace-the-roller.webp',
      ],
      [
        'how-to-choose-an-electric-guitar',
        choose,
        ['guitar'],
        'Choose an electric guitar',
        'Compare necks, pickups and bridges in one short test.',
        shop + 'guitars/flame-stratocaster.jpg',
      ],
      [
        'learn-guitar-from-a-song',
        care,
        ['guitar', 'songs'],
        'Learn a song on guitar',
        'Tabs, chord charts and one phrase at a time.',
        shop + 'guitars/nylon-guitar-6.jpg',
      ],
      [
        'nylon-vs-steel-string-guitar',
        choose,
        ['guitar'],
        'Nylon or steel strings?',
        'Hear both, and see why they do not swap.',
        shop + 'guitars/nylon-guitar-7.jpg',
      ],
      [
        'when-does-my-guitar-need-a-setup',
        care,
        ['guitar'],
        'Does it need a setup?',
        'Buzz, high strings and sour notes explained.',
        gallery + 'owner-45.webp',
      ],
      [
        'how-to-care-for-a-guitar',
        care,
        ['guitar'],
        'Care for a guitar',
        'Cleaning, storage and string checks.',
        gallery + 'owner-23.webp',
      ],
      [
        'history-of-the-guitar',
        history,
        ['guitar'],
        'A history of the guitar',
        'From paired strings to electric pickups.',
        '/images/shop/guitar-wall-hero.jpg',
      ],
    ],
  },
  {
    id: 'bass-and-ukulele',
    title: 'Bass and ukulele',
    guides: [
      [
        'how-to-tune-a-bass-guitar',
        tune,
        ['bass'],
        'Tune a bass',
        'Four and five strings, and how to read low notes.',
        photos + 'bass-string-change/trace-the-old-string.webp',
      ],
      [
        'how-to-tune-a-ukulele',
        tune,
        ['ukulele'],
        'Tune a ukulele',
        'High G, low G and baritone.',
        photos + 'ukulele-string-change/follow-the-string.webp',
      ],
      [
        'how-to-change-bass-guitar-strings',
        restring,
        ['bass'],
        'Change bass strings',
        'Cut to length, seat and wind each string.',
        photos + 'bass-string-change/top-load-bridge.webp',
      ],
      [
        'how-to-change-ukulele-strings',
        restring,
        ['ukulele'],
        'Change ukulele strings',
        'Tie or slot each string, then wind it on.',
        photos + 'ukulele-string-change/slotted-bridge.webp',
      ],
      [
        'how-to-choose-a-bass-guitar',
        choose,
        ['bass'],
        'Choose a bass',
        'Scale length, string count and comfort.',
        shop + 'guitars/bass-guitar-3.jpg',
      ],
      [
        'practice-bass-with-isolated-stems',
        care,
        ['bass', 'songs'],
        'Practice with a bassless track',
        'Solo the bass, learn it, then play over the band.',
        photos + 'bass-string-change/pluck-one-string.webp',
      ],
    ],
  },
  {
    id: 'bowed-strings',
    title: 'Violin, viola and cello',
    guides: [
      [
        'how-to-tune-a-violin',
        tune,
        ['violin'],
        'Tune a violin',
        'Fine tuners first, then the pegs, safely.',
        photos + 'violin-string-change/fine-tuning-screws.webp',
      ],
      [
        'how-to-change-a-violin-string',
        restring,
        ['violin'],
        'Change a violin string',
        'One string at a time, so the bridge stays up.',
        photos + 'violin-string-change/trace-the-peg.webp',
      ],
      [
        'choose-a-violin-for-beginners',
        choose,
        ['violin'],
        'Choose a first violin',
        'Fit, sound, and whether to rent or buy.',
        shop + 'violins/brescia-acoustic.jpg',
      ],
      [
        'how-to-tune-a-cello',
        tune,
        ['cello'],
        'Tune a cello',
        'Four fine tuners, and help with the low C.',
        photos + 'cello-string-change/fine-tuners.webp',
      ],
      [
        'how-to-tune-a-viola',
        tune,
        ['viola'],
        'Tune a viola',
        'C, G, D and A, one string at a time.',
        photos + 'viola-string-change/follow-to-the-peg.webp',
      ],
      [
        'how-to-change-a-viola-string',
        restring,
        ['viola'],
        'Change a viola string',
        'Pick the right string, fit it and wind the peg.',
        photos + 'viola-string-change/tailpiece-ends.webp',
      ],
      [
        'how-to-change-a-cello-string',
        restring,
        ['cello'],
        'Change a cello string',
        'Steady the cello and swap one string at a time.',
        photos + 'cello-string-change/bridge-grooves.webp',
      ],
      [
        'how-to-choose-a-viola',
        choose,
        ['viola'],
        'Choose a viola that fits',
        'Body size, reach and response.',
        photos + 'italian-viola.webp',
      ],
      [
        'beginner-violin-care',
        care,
        ['violin'],
        'Care for a violin',
        'Rosin dust, bow, strings and storage.',
        gallery + 'owner-25.webp',
      ],
      [
        'violin-vs-viola',
        history,
        ['violin', 'viola'],
        'Violin or viola?',
        'Hear and see how they differ.',
        '/images/showroom/violin-wall-reference.jpg',
      ],
      [
        'acoustic-vs-electric-violin',
        choose,
        ['violin'],
        'Acoustic or electric violin?',
        'For lessons, quiet practice and the stage.',
        shop + 'violins/matilde-electric.jpg',
      ],
    ],
  },
  {
    id: 'persian-and-oud',
    title: 'Persian tar, setar and oud',
    guides: [
      [
        'how-to-tune-a-persian-tar-or-setar',
        tune,
        ['tar-setar'],
        'Tune a tar or setar',
        'A common first tuning and safe peg handling.',
        photos + 'persian-tar-string-change/wound-peg.webp',
      ],
      [
        'how-to-tune-an-oud',
        tune,
        ['oud'],
        'Tune an oud',
        'Arabic and Turkish tunings, pair by pair.',
        photos + 'oud-string-change/trace-the-string.webp',
      ],
      [
        'how-to-change-persian-tar-strings',
        restring,
        ['tar-setar'],
        'Change tar strings',
        'Hook the loop, thread the peg and wind the wire.',
        photos + 'persian-tar-string-change/bowl-and-six-strings.webp',
      ],
      [
        'how-to-change-oud-strings',
        restring,
        ['oud'],
        'Change oud strings',
        'Tie the bridge knot and wind the pegs.',
        photos + 'oud-string-change/tie-at-the-bridge.webp',
      ],
      [
        'how-to-change-setar-strings',
        restring,
        ['tar-setar'],
        'Change setar strings',
        'Seat the loop, follow the grooves, wind the peg.',
        photos + 'setar-string-change/identify-the-setar.webp',
      ],
      [
        'instruments-of-iran',
        history,
        ['tar-setar'],
        'Instruments of Iran by ear',
        'Tar, kamancheh, santur, ney and more.',
        gallery + 'owner-41.webp',
      ],
      [
        'tar-setar-and-sitar',
        history,
        ['tar-setar'],
        'Tar, setar or sitar?',
        'Tell them apart by sight and sound.',
        photos + 'instrument-comparisons/miraj-sitar.webp',
      ],
      [
        'history-of-the-persian-tar',
        history,
        ['tar-setar'],
        'The story of the Persian tar',
        'The instrument and the musicians who shaped it.',
        photos + 'persian-tar.webp',
      ],
    ],
  },
  {
    id: 'drums',
    title: 'Drums',
    guides: [
      [
        'how-to-tune-a-snare-drum',
        tune,
        ['drums'],
        'Tune a snare drum',
        'Hear two tunings, then match the lugs by ear.',
        gallery + 'owner-07.webp',
      ],
      [
        'choose-a-practice-drum-pad',
        choose,
        ['drums'],
        'Choose a practice pad',
        'Size, surface and noise.',
        shop + 'drums/practice-pad-12-2.jpg',
      ],
      [
        'drumsticks-for-beginners',
        choose,
        ['drums'],
        'Choose first drumsticks',
        'Size, wood and tip, in plain words.',
        shop + 'sticks.png',
      ],
      [
        'choose-your-first-cymbals',
        choose,
        ['drums'],
        'Choose first cymbals',
        'Hi-hats, crash and ride.',
        shop + 'hihat.png',
      ],
      [
        'make-drumless-practice-tracks',
        care,
        ['drums', 'songs'],
        'Practice with a drumless track',
        'Take the drums out and play them yourself.',
        gallery + 'owner-16.webp',
      ],
    ],
  },
  {
    id: 'songs',
    title: 'Songs, keys and stems',
    guides: [
      [
        'how-to-separate-vocals-drums-bass',
        care,
        ['songs'],
        'Split a song into parts',
        'Vocals, drums, bass and the rest, in your browser.',
        gallery + 'owner-31.webp',
      ],
      [
        'remove-vocals-for-karaoke',
        care,
        ['songs'],
        'Make a karaoke track',
        'Mute the singer and keep the band.',
        '/images/tools/studio.jpg',
      ],
      [
        'how-to-find-the-key-of-a-song',
        care,
        ['songs'],
        'Find a song’s key by ear',
        'Hum the home note, then check the chords.',
        '/images/home/instruments.webp',
      ],
      [
        'find-song-key-and-bpm',
        care,
        ['songs'],
        'Find key and tempo from a file',
        'Get an estimate, then check it by ear.',
        '/images/tools/key-bpm-hero-brass.jpg',
      ],
      [
        'batch-separate-audio-stems',
        care,
        ['songs'],
        'Split up to 20 songs at once',
        'File limits, privacy and downloads.',
        '/images/tools/separator.jpg',
      ],
    ],
  },
  {
    id: 'basics',
    title: 'Tuning basics and shop help',
    guides: [
      [
        'how-to-use-the-sattari-live-tuner',
        tune,
        ['guitar', 'bass', 'ukulele', 'violin', 'viola', 'cello', 'tar-setar', 'oud'],
        'Use the free live tuner',
        'Hear a note, then check your string.',
        photos + 'tuning/live-tuner-dial.jpg',
      ],
      [
        'how-to-tune-an-instrument',
        tune,
        ['guitar', 'bass', 'ukulele', 'violin', 'viola', 'cello'],
        'Standard tunings at a glance',
        'Note names and frequencies for six instruments.',
        photos + 'electric-string-change/check-the-tuner.webp',
      ],
      [
        'instrument-repairs-near-encino',
        care,
        ['guitar', 'violin', 'drums'],
        'Get a repair near Encino',
        'What to bring and how to ask.',
        gallery + 'owner-19.webp',
      ],
    ],
  },
];

export const guideThumbnail = (slug) => `/images/guides/index/${slug}.webp`;

export const guideGroups = groups.map((group) => ({
  ...group,
  guides: group.guides.map(([slug, task, instruments, title, line, photo]) => ({
    slug,
    task,
    instruments,
    title,
    line,
    photo,
  })),
}));

// Credits for photographs by other people. Sattari’s own photographs need none.
const otherCredits = {
  '/images/guides/persian-tar.webp': {
    author: 'The Metropolitan Museum of Art',
    sourceUrl: 'https://www.metmuseum.org/art/collection/search/502242',
    license: 'Public domain',
  },
  '/images/guides/italian-viola.webp': {
    author: 'The Metropolitan Museum of Art',
    sourceUrl: 'https://www.metmuseum.org/art/collection/search/503401',
    license: 'Public domain',
  },
  '/images/guides/instrument-comparisons/miraj-sitar.webp': {
    author: 'Jan Kraus',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Sitar_full.jpg',
    license: 'Public domain',
  },
};
const credited = new Map(
  musicGuides
    .flatMap((guide) => guide.sections.flatMap((section) => section.photos || []))
    .map((photo) => [photo.src, photo])
);
export const guidePhotoCredits = guideGroups
  .flatMap((group) => group.guides)
  .map((guide) => ({
    title: guide.title,
    ...(credited.get(guide.photo) || otherCredits[guide.photo]),
  }))
  .filter((credit) => credit.author);
