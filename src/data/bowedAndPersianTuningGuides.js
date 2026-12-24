// Hands-on tuning lessons for violin, viola, cello, Persian tar and setar, and oud.
// Tool claims here must match src/labs/keybpm/InstrumentTuner.jsx and instrumentTheory.js.
import { tuningPhoto } from './tuningPhotos.js';

const liveTuner = '/studio/keybpm#live-tuner';
const images = '/images/guides/tuning/';

export const violinTuningGuide = {
  slug: 'how-to-tune-a-violin',
  title: 'How to tune a violin: pegs, fine tuners and fiddle tunings',
  linkLabel: 'How to tune a violin or fiddle',
  category: 'Tuning',
  description:
    'Tune a violin to G D A E step by step. Learn when to use the fine tuners, how to turn a peg without breaking a string, and the tunings fiddlers use.',
  answer:
    'A violin is tuned G, D, A, E from the lowest string to the highest. Tune the A string first, then D, G and E. Use the small fine tuners on the tailpiece whenever you can. Use the pegs only when a string is far out, and turn them a tiny amount at a time.',
  image: images + 'violin-tuning.jpg',
  imageAlt:
    'Violin tuning from the lowest string: G3 196 Hz, D4 293.66 Hz, A4 440 Hz, E5 659.26 Hz, with the A string marked to tune first',
  tuner: {
    preset: 'violin',
    string: 2,
    presets: ['violin', 'chromatic'],
    heading: 'Tune your violin here',
    intro:
      'The A string is selected. Tap Hear to listen to it. Then tap Start live tuner, bow or pluck the open A string and adjust until the dial turns green.',
  },
  action: { label: 'Open the violin tuner on its own page', path: '/tuner/violin' },
  sections: [
    {
      title: '1. Know your four strings',
      paragraphs: [
        'Hold the violin facing you with the scroll at the top. The thickest string, on the left, is G. Then come D, A and the thin E on the right.',
      ],
      table: {
        headers: ['String', 'Note', 'Good to know'],
        rows: [
          ['4 (thickest)', 'G3', 'The lowest note'],
          ['3', 'D4', 'Just above middle C'],
          ['2', 'A4', 'Tune this one first'],
          ['1 (thinnest)', 'E5', 'The easiest to break. Go gently'],
        ],
      },
      after: ['A fiddle is the same instrument with the same tuning.'],
    },
    {
      title: '2. Start with the fine tuners',
      paragraphs: [
        'Fine tuners are the small screws on the tailpiece. Student violins usually have four. Other violins often have one, on the E string.',
      ],
      steps: [
        'Turn a fine tuner clockwise to raise the note and counterclockwise to lower it.',
        'Use them whenever the string is close to its note. They move it only a little, so they are the safe choice.',
        'If a fine tuner is screwed almost all the way down, unscrew it most of the way. Then bring the string back up with the peg.',
      ],
      photosFirst: true,
      photos: [
        tuningPhoto(
          'violin',
          'fine-tuning-screws.webp',
          'Four fine tuners, one at the end of each string. These do most of the day-to-day tuning.'
        ),
      ],
    },
    {
      title: '3. Turn a peg safely',
      paragraphs: [
        'Pegs are held only by friction, and they change the note a lot with a small turn. Use them only when a string is more than about a semitone out.',
      ],
      steps: [
        'Rest the violin upright on your lap, facing you. Hold the neck with one hand and the peg with the other.',
        'Follow the string into the pegbox so you turn the right peg. With the scroll at the top and the strings facing you, the usual layout is G lower left, D upper left, A upper right and E lower right.',
        'Pluck the string and turn the peg a hair while it rings. If the note drops, that is the loosening direction. Make this small loosening move first. It frees the peg.',
        'Then turn the other way in very small movements, pushing the peg gently into the pegbox as you turn so that it grips.',
        'Pluck the string after each movement. Stop just under the note and finish with the fine tuner.',
        'Never wind far past the note. The E string snaps first. Keep your face away from the strings.',
        'Do not force a peg that will not turn. A shop can free it in minutes.',
      ],
      photosFirst: true,
      photos: [
        tuningPhoto(
          'violin',
          'trace-the-peg.webp',
          'The scroll and its four pegs, two on each side. Each string winds onto one of them.'
        ),
      ],
    },
    {
      title: '4. Tune each string with the tuner',
      tunerLink: true,
      steps: [
        'In the tuner above, A is already selected. Tap Hear A4 and listen.',
        'Tap Start live tuner and allow the microphone. The reference sound stops by itself.',
        'Bow the open A string with a slow, even stroke. Plucking works too. Keep to one string.',
        'Read the steady part of the note. Flat: raise it. Sharp: lower it.',
        'Adjust the fine tuner until the dial turns green. If that string has no fine tuner, use its peg in tiny movements.',
        'Tap D and tune the D string. Then G, then E.',
        'Go back to A and check all four again. Tightening one string lets the others drop.',
        'Look at the bridge from the side. It should stand straight up. If its top is leaning toward the fingerboard, have a teacher or shop straighten it.',
      ],
    },
    {
      title: '5. Check it by ear',
      paragraphs: [
        'Bow the A and D strings together with a long, slow stroke. When they are right, the two notes sound smooth and open. If you hear a rough wobble, adjust the D a tiny amount until it goes away.',
        'Do the same with D and G, then A and E.',
      ],
    },
    {
      title: '6. Other tunings and the music that uses them',
      table: {
        headers: ['Tuning', 'Low to high', 'Where you hear it'],
        rows: [
          ['Standard', 'G3  D4  A4  E5', 'Classical music and most fiddle tunes'],
          ['Cross A', 'A3  E4  A4  E5', 'American old-time tunes in A'],
          ['Cross G', 'G3  D4  G4  D5', 'Old-time tunes in G. Also common in Arabic music'],
        ],
      },
      after: [
        'Use Chromatic in the tuner for these, and tune each string to the note and octave shown. Read the letter before you trust the green dial.',
        'Lowering a string is safe. Raising one adds tension, so go slowly, and ask your teacher before raising strings on a student violin.',
        'Most players in the United States tune to A = 440 Hz or close to it. Some orchestras use 442 or 443. If your teacher or orchestra gives a number, set Concert A in the tuner before you start.',
      ],
    },
    {
      title: '7. If it will not stay in tune',
      paragraphs: [
        'New strings stretch for a few days. Retune each time you play.',
        'A peg that slips back needs more inward pressure as you turn it. Dry weather makes slipping worse.',
        'A peg that sticks or jumps needs peg compound from a shop. Do not use chalk, rosin or glue.',
        'If all four strings drop at once, the bridge may have moved. Have it checked.',
      ],
      link: { path: '/guides/beginner-violin-care', label: 'Beginner violin care' },
    },
  ],
  related: [
    '/tuner/violin',
    '/guides/how-to-use-the-sattari-live-tuner',
    '/guides/how-to-tune-a-viola',
    '/guides/how-to-tune-a-cello',
    '/guides/how-to-change-a-violin-string',
  ],
};

export const violaTuningGuide = {
  slug: 'how-to-tune-a-viola',
  title: 'How to tune a viola, step by step',
  linkLabel: 'How to tune a viola',
  category: 'Tuning',
  description:
    'Tune a viola to C, G, D and A step by step. Learn when to use the fine tuner, how to turn a peg safely and how to get a clear reading on the low C string.',
  answer:
    'A viola is tuned C, G, D, A from the lowest string to the highest. Tune the A string first, then D, G and C. Use the fine tuner for small changes. Use the pegs for larger ones, a tiny amount at a time, always bringing the string up to the note.',
  image: images + 'viola-tuning.jpg',
  imageAlt:
    'Viola tuning from the lowest string: C3 130.81 Hz, G3 196 Hz, D4 293.66 Hz, A4 440 Hz, with the A string marked to tune first',
  tuner: {
    preset: 'viola',
    string: 3,
    presets: ['viola', 'chromatic'],
    heading: 'Tune your viola here',
    intro:
      'The A string is selected. Tap Hear to listen to it. Then tap Start live tuner, bow or pluck the open A string and adjust until the dial turns green.',
  },
  action: { label: 'Open the viola tuner on its own page', path: '/tuner/viola' },
  sections: [
    {
      title: '1. Know your four strings',
      paragraphs: [
        'With the viola facing you, the thickest string on the left is C. Then come G, D and A.',
      ],
      table: {
        headers: ['String', 'Note', 'Good to know'],
        rows: [
          ['4 (thickest)', 'C3', 'One octave below middle C'],
          ['3', 'G3', 'Same as a violin’s G string'],
          ['2', 'D4', 'Same as a violin’s D string'],
          ['1 (thinnest)', 'A4', 'Tune this one first'],
        ],
      },
    },
    {
      title: '2. Start with the fine tuner',
      paragraphs: [
        'Many violas have one fine tuner, on the A string. Some have four. It is the small screw on the tailpiece.',
      ],
      steps: [
        'Turn it clockwise to raise the note and counterclockwise to lower it.',
        'Use it whenever the string is close to its note.',
        'If the screw is almost all the way down, unscrew it most of the way and bring the string back up with the peg.',
      ],
      photosFirst: true,
      photos: [
        tuningPhoto(
          'viola',
          'fine-tuner.webp',
          'A fine tuner seen from the side. The brass screw is the part you turn.'
        ),
      ],
    },
    {
      title: '3. Turn a peg safely',
      paragraphs: [
        'Viola pegs are large and the strings are heavy, so a small turn moves the note a long way.',
      ],
      steps: [
        'Rest the viola upright on your lap, facing you. Steady the scroll with one hand.',
        'Follow the string into the pegbox so you turn the right peg. With the scroll at the top and the strings facing you, the usual layout is C lower left, G upper left, D upper right and A lower right.',
        'Pluck the string and turn the peg a hair while it rings. If the note drops, that is the loosening direction. Make this small loosening move first. It frees the peg.',
        'Then turn the other way in very small movements, pushing the peg gently into the pegbox as you turn so that it grips.',
        'Pluck after each movement and stop just under the note. Finish with the fine tuner if the string has one.',
        'Never wind far past the note, and keep your face away from the strings.',
        'Do not force a stuck peg. Take it to a shop.',
      ],
      photosFirst: true,
      photos: [
        tuningPhoto(
          'viola',
          'follow-to-the-peg.webp',
          'Four strings enter the pegbox and each winds onto its own peg. Trace the string before you turn anything.'
        ),
      ],
    },
    {
      title: '4. Tune each string with the tuner',
      tunerLink: true,
      steps: [
        'In the tuner above, A is already selected. Tap Hear A4 and listen.',
        'Tap Start live tuner and allow the microphone. The reference sound stops by itself.',
        'Bow the open A string with a slow, even stroke, or pluck it.',
        'Flat: raise it. Sharp: lower it. Use the fine tuner if the string has one, and stop when the dial turns green.',
        'Tap D and tune the D string. Then G.',
        'Tap C. Bow a little closer to the fingerboard with a slower, heavier stroke so the thick string sounds clearly. Give the reading a moment to settle.',
        'Go back to A and check all four. Tuning the C string often moves the A.',
        'Check that the bridge still stands straight up.',
      ],
    },
    {
      title: '5. Check it by ear',
      paragraphs: [
        'Bow A and D together with a long, slow stroke. When they are right the sound is smooth and open. A rough wobble means one of them is slightly out.',
        'Do the same with D and G, then G and C.',
        'When you play with a piano, tune every string to the tuner. Strings tuned only by ear can leave the low C a little flat against the keyboard.',
      ],
    },
    {
      title: '6. Other tunings and the music that uses them',
      paragraphs: [
        'Almost all viola music uses standard tuning: orchestra, chamber music, folk, film and pop.',
        'If your orchestra tunes to 442 or 443 Hz, set Concert A in the tuner before you start.',
      ],
    },
    {
      title: '7. If it will not stay in tune',
      paragraphs: [
        'New strings need a few days to settle.',
        'A peg that slips needs firmer inward pressure, or peg compound from a shop. Dry air makes slipping more likely.',
        'If every string drops at once, the bridge may be leaning. Have it looked at before it warps.',
      ],
      link: {
        path: '/guides/how-to-change-a-viola-string',
        label: 'Change one viola string, step by step',
      },
    },
  ],
  related: [
    '/tuner/viola',
    '/guides/how-to-use-the-sattari-live-tuner',
    '/guides/how-to-tune-a-violin',
    '/guides/how-to-tune-a-cello',
    '/guides/violin-vs-viola',
    '/guides/how-to-choose-a-viola',
  ],
};

export const celloTuningGuide = {
  slug: 'how-to-tune-a-cello',
  title: 'How to tune a cello with fine tuners and pegs',
  linkLabel: 'How to tune a cello',
  category: 'Tuning',
  description:
    'Tune a cello to C, G, D and A step by step with the fine tuners. Learn how to use a peg safely, check with harmonics and get a steady reading on the low C.',
  answer:
    'A cello is tuned C, G, D, A from the lowest string to the highest. Tune the A string first, then D, G and C. Do nearly all your tuning with the four fine tuners on the tailpiece. Use a peg only when a string is far from its note.',
  image: images + 'cello-tuning.jpg',
  imageAlt:
    'Cello tuning from the lowest string: C2 65.41 Hz, G2 98 Hz, D3 146.83 Hz, A3 220 Hz, with the A string marked to tune first',
  tuner: {
    preset: 'cello',
    string: 3,
    presets: ['cello', 'chromatic'],
    heading: 'Tune your cello here',
    intro:
      'The A string is selected. Tap Hear to listen to it. Then tap Start live tuner, bow the open A string and adjust until the dial turns green.',
  },
  action: { label: 'Open the cello tuner on its own page', path: '/tuner/cello' },
  sections: [
    {
      title: '1. Know your four strings',
      table: {
        headers: ['String', 'Note', 'Good to know'],
        rows: [
          ['4 (thickest)', 'C2', 'Two octaves below middle C'],
          ['3', 'G2', 'The next string up'],
          ['2', 'D3', 'Just below the A string'],
          ['1 (thinnest)', 'A3', 'Tune this one first'],
        ],
      },
      after: [
        'The cello’s A is one octave below the A that an orchestra tunes to. The tuner’s cello setting already allows for this.',
      ],
    },
    {
      title: '2. Use the fine tuners',
      steps: [
        'Find the screws on the tailpiece. Most cellos have four, one for each string. If yours has fewer, tune the other strings with the pegs.',
        'Turn a screw clockwise to raise the note and counterclockwise to lower it.',
        'Use the fine tuners for all normal tuning. They are slow and safe.',
        'If a screw is almost all the way in, unscrew it most of the way and take up the difference with the peg.',
      ],
      photosFirst: true,
      photos: [
        tuningPhoto(
          'cello',
          'fine-tuners.webp',
          'One fine tuner for each string. Reach down and turn these for everyday tuning.'
        ),
      ],
    },
    {
      title: '3. Turn a peg safely',
      paragraphs: [
        'Cello strings are under high tension. You need a peg mainly after a string change or when a peg has slipped.',
      ],
      steps: [
        'Stand the cello upright in front of you. Steady the scroll with one hand.',
        'Follow the string into the pegbox so you turn the right peg. Seen from the front, the usual layout is C lower left, G upper left, D upper right and A lower right.',
        'Pluck the string and turn the peg a hair while it rings. If the note drops, that is the loosening direction. Make this small loosening move first. It frees the peg.',
        'Then turn the other way in very small movements, pushing the peg gently into the pegbox as you turn so that it grips.',
        'Pluck after each movement. Stop slightly below the note and finish with the fine tuner.',
        'Never wind well past the note. A cello string can snap with force, so keep your face away.',
        'Afterward, look at the bridge from the side. It should stand straight up.',
      ],
      photosFirst: true,
      photos: [
        tuningPhoto(
          'cello',
          'trace-the-peg.webp',
          'The strings cross the nut and wind onto separate pegs. Follow the one you are tuning before you turn.'
        ),
      ],
    },
    {
      title: '4. Tune each string with the tuner',
      tunerLink: true,
      steps: [
        'Put your device a short distance in front of the cello. In the tuner above, A is already selected. Tap Hear A3 and listen.',
        'Tap Start live tuner and allow the microphone. The reference sound stops by itself.',
        'Bow the open A string with a slow, full stroke. Rest your left hand across the other strings.',
        'Turn the A string’s fine tuner until the dial turns green.',
        'Tap D, then G, then C, and tune each with its fine tuner.',
        'On the C string, wait for the note to settle before you adjust. A heavy string takes a moment.',
        'Check all four once more.',
      ],
    },
    {
      title: '5. If the tuner struggles with the low C',
      paragraphs: [
        'Small microphones hear the low C poorly. Bow closer to the fingerboard, slowly and firmly, and move the device nearer.',
        'If the reading still wanders, switch the tuner to Chromatic. Touch the C string lightly at its midpoint, without pressing down, and bow. A clear note rings one octave higher. Tune until it reads C3, then go back to the cello setting and check the open string.',
      ],
    },
    {
      title: '6. Check it by ear',
      paragraphs: [
        'Bow A and D together with a long, slow stroke. When they are right the sound is smooth and open. A rough wobble means one is slightly out. Do the same with D and G, then G and C.',
        'When you play with a piano, tune every string to the tuner.',
      ],
    },
    {
      title: '7. Other tunings and the music that uses them',
      paragraphs: [
        'Nearly all cello music uses standard tuning, from orchestra and chamber music to film scores, folk and pop.',
        'A few solo pieces change one or two strings. The best known is Bach’s Fifth Cello Suite, written with the A string lowered to G. Lowering a string is safe. Use Chromatic in the tuner and give the string time to settle.',
        'If your orchestra tunes to 442 or 443 Hz, set Concert A in the tuner before you start.',
      ],
    },
    {
      title: '8. If it will not stay in tune',
      paragraphs: [
        'Check the endpin first. If it slides, the cello moves while you tune.',
        'A peg that creeps back needs to be pushed in more firmly. In dry weather it may need peg compound from a shop.',
        'After travel or a change of season, retune gently over a day or two. Have the bridge checked if the change is large.',
      ],
      link: {
        path: '/guides/how-to-change-a-cello-string',
        label: 'Change one cello string, step by step',
      },
    },
  ],
  related: [
    '/tuner/cello',
    '/guides/how-to-use-the-sattari-live-tuner',
    '/guides/how-to-tune-a-viola',
    '/guides/how-to-tune-a-violin',
    '/guides/how-to-change-a-cello-string',
  ],
};

const nassehpoor = {
  label:
    'Tar player Parham Nassehpoor on the six strings, their gauges and tunings for different dastgahs',
  url: 'https://parhamnassehpoor.com/persian-tar.html',
};
const farabi = {
  label:
    'Farabi School of Music shows the setar’s string names, peg layouts and examples of several tunings',
  url: 'https://www.farabisoft.com/Pages/FarabiSchool/InstrumentsDetails.aspx?PID=4&SID=31&lang=en',
};

export const tarSetarTuningGuide = {
  slug: 'how-to-tune-a-persian-tar-or-setar',
  title: 'How to tune a Persian tar or setar',
  category: 'Tuning',
  description:
    'Tune a Persian tar or setar step by step: a common C–G–C tuning, how to turn friction pegs without breaking a wire, and why tunings change with the dastgah.',
  answer:
    'A common first tuning for the tar is C on the white pair, G on the yellow pair, and a low C on the bass string with its thin partner an octave higher. A setar in the same tuning is C, G, C and low C. Tune one string at a time with the tuner below. If your teacher gave you a tuning, use that one.',
  image: images + 'tar-setar-tuning.jpg',
  imageAlt:
    'A common tuning for Persian tar and setar. Tar: white pair C4, yellow pair G3, third course C4 and bass C3. Setar: C4, G3, drone C4 and bass C3',
  tuner: {
    preset: 'chromatic',
    targets:
      'Common tuning: white pair C4 · yellow pair G3 · thin string C4 · bass string C3. Play one string at a time.',
    heading: 'Tune your tar or setar here',
    intro:
      'Tap Start live tuner and pluck one open string. The tuner shows the note you played and how close you are. Read the letter and number first, then the dial.',
  },
  action: { label: 'Open the tuner on its own page', path: liveTuner },
  sections: [
    {
      title: '1. Know your strings',
      table: {
        headers: ['String', 'Made of', 'Common note'],
        rows: [
          ['Tar · white pair', 'Plain steel', 'C4 and C4'],
          ['Tar · yellow pair', 'Brass or bronze', 'G3 and G3'],
          ['Tar · third pair, thin string', 'Plain steel', 'C4'],
          ['Tar · bass string (bam)', 'Thicker bass string', 'C3'],
          ['Setar · first string', 'Plain steel', 'C4'],
          ['Setar · second string', 'Brass or bronze', 'G3'],
          ['Setar · third string (drone)', 'Thin steel', 'C4'],
          ['Setar · fourth string (bam)', 'Brass or bronze', 'C3'],
        ],
      },
      after: [
        'C4 is middle C. C3 is one octave lower. The number matters: a string wound an octave too high will break.',
        'Many players keep this pattern but set everything a little lower. If your teacher gave you a tuning, use that one.',
      ],
      sourceUrl: nassehpoor.url,
    },
    {
      title: '2. Turn the pegs safely',
      paragraphs: [
        'Tar and setar pegs are plain wood with no gears. They hold by friction, and a tiny turn changes the note a lot.',
      ],
      steps: [
        'Rest the instrument on your lap or on a folded towel. Hold the neck near the pegs with one hand.',
        'Follow the string from the nut to its peg. On a tar the two strings of a pair can go to pegs on opposite sides.',
        'Pluck the string and turn the peg a hair while it rings. If the note drops, that is the loosening direction. Make this small loosening move first. It frees the peg.',
        'Then turn the other way in very small movements, pushing the peg gently into the pegbox as you turn so that it grips.',
        'Pluck after every movement. Come up to the note from below.',
        'Brass strings are soft. If a yellow string feels very tight before it reaches its note, stop and check the octave.',
        'Keep your face away from the strings, and never force a peg.',
      ],
      photosFirst: true,
      photoRow: true,
      photos: [
        tuningPhoto(
          'tar',
          'trace-the-peg.webp',
          'Six pegs on a Persian tar. Follow each string into the pegbox to find its peg before you turn.'
        ),
        tuningPhoto(
          'setar',
          'follow-the-wire-to-the-peg.webp',
          'Four pegs on a setar: two on top and two on the side. Turn them a hair at a time.'
        ),
      ],
    },
    {
      title: '3. Tune each string with the tuner',
      tunerLink: true,
      steps: [
        'In the tuner above, tap Start live tuner and allow the microphone.',
        'Begin with one white string on the tar, or the first string on the setar. Touch every other string lightly to keep it silent.',
        'Pluck the open string once and let it ring.',
        'Read the letter and the number. You want C4. If you see C3 or C5, you are an octave away.',
        'Turn the peg a little and pluck again, until the tuner reads C4 and the dial turns green. If the letter changes, you have gone past the note. Come back.',
        'On the tar, tune the second white string the same way. Then play both together. A slow pulse means they are close. Adjust one until the pulse stops.',
        'Tune the yellow strings to G3, then the thin string of the third pair to C4, then the bass string to C3.',
        'Go round every string again. The first ones will have dropped a little.',
      ],
      photosFirst: true,
      photos: [
        tuningPhoto(
          'setar',
          'pluck-one-open-string.webp',
          'A setar plucked near the body. To tune, lift your left hand off the neck so the string rings open.'
        ),
      ],
    },
    {
      title: '4. Why the tuning changes with the dastgah',
      paragraphs: [
        'Persian classical music is organized into modal systems called dastgah-ha, such as Shur, Mahur, Homayoun, Segah and Chahargah. Each has its own home note.',
        'Players retune the lower strings so the open strings support that note. The white strings usually stay put. The yellow pair may go down from G to F, and the bass string may move to another note of the mode.',
        'Tunings differ between teachers, so this guide does not list one for every dastgah. Write down the tuning for each piece you learn, and record your open strings when they are right.',
      ],
    },
    {
      title: '5. Koron, sori and the tuner',
      paragraphs: [
        'Persian music uses notes between the Western ones. A koron lowers a note by about a quarter tone, and a sori raises it by about the same.',
        'These notes come from the movable frets, not from the open strings. If you play one into the tuner, it will show the nearest note and a large number of cents, and it may flip between two letters. That reading is correct.',
        'Use the tuner for the open strings. Set the frets by ear with your teacher.',
      ],
    },
    {
      title: '6. If it will not stay in tune',
      paragraphs: [
        'The tar’s bridge stands on a thin skin. Damp air loosens the skin and every string goes flat. Dry, warm air does the opposite. Tune in the room where you will play.',
        'Both instruments have light bridges held only by the strings. If the tuning changes suddenly, check that the bridge has not slid or tipped before you touch a peg.',
      ],
      link: {
        path: '/guides/how-to-change-persian-tar-strings',
        label: 'Change a Persian tar string, step by step',
      },
    },
  ],
  sources: [nassehpoor, farabi],
  related: [
    '/guides/how-to-use-the-sattari-live-tuner',
    '/guides/how-to-change-setar-strings',
    '/guides/how-to-tune-an-oud',
    '/guides/tar-setar-and-sitar',
    '/guides/history-of-the-persian-tar',
    '/guides/instruments-of-iran',
  ],
};

const aquila = {
  label: 'Aquila’s oud string chart, with tunings and individual course sizes',
  url: 'https://aquilacorde.com/en/oud-guide/',
};

export const oudTuningGuide = {
  slug: 'how-to-tune-an-oud',
  title: 'How to tune an oud: Arabic and Turkish tunings',
  category: 'Tuning',
  description:
    'Tune an Arabic oud to C F A D G C step by step. Learn to turn the friction pegs safely, match each pair of strings, and tell Arabic and Turkish tunings apart.',
  answer:
    'The most common Arabic oud tuning, from the lowest strings to the highest, is C, F, A, D, G, C. Five of these are pairs tuned to the same note, and the lowest is usually a single string. Tune one string at a time with the tuner below, then check that each pair sounds like one note.',
  image: images + 'oud-tuning.jpg',
  imageAlt:
    'Arabic oud tuning from the lowest course: single C2 65.41 Hz, then pairs at F2 87.31 Hz, A2 110 Hz, D3 146.83 Hz, G3 196 Hz and C4 261.63 Hz',
  tuner: {
    preset: 'chromatic',
    targets: 'Arabic oud, low to high: C2 · F2 · A2 · D3 · G3 · C4. Play one string at a time.',
    heading: 'Tune your oud here',
    intro:
      'Tap Start live tuner and pluck one open string. The tuner shows the note you played and how close you are. Read the letter and number first, then the dial.',
  },
  action: { label: 'Open the tuner on its own page', path: liveTuner },
  sections: [
    {
      title: '1. Know your strings',
      paragraphs: [
        'Most ouds have eleven strings. Ten of them are in five pairs, and each pair is tuned to one note. The eleventh is a single bass string. The oud has no frets.',
      ],
      table: {
        headers: ['Strings', 'Note', 'Good to know'],
        rows: [
          ['Single bass string', 'C2', 'Sometimes tuned to D'],
          ['Pair 5 (lowest pair)', 'F2', 'Sometimes tuned to G or E'],
          ['Pair 4', 'A2', 'The same A as a guitar’s fifth string'],
          ['Pair 3', 'D3', 'A good place to start tuning'],
          ['Pair 2', 'G3', 'The G below middle C'],
          ['Pair 1 (highest)', 'C4', 'Middle C'],
        ],
      },
      after: [
        'The two lowest notes change with the music and the player. Check the chart that came with your strings.',
      ],
      sourceUrl: aquila.url,
    },
    {
      title: '2. Turn the pegs safely',
      paragraphs: [
        'Oud pegs are plain wood with no gears, and the pegbox bends back sharply. A very small turn moves the note a long way.',
      ],
      steps: [
        'Rest the oud on your lap. Support the pegbox with one hand while the other turns.',
        'Pluck a string and follow it into the pegbox to find its peg. The pegs sit close together, so check twice.',
        'Pluck the string and turn the peg a hair while it rings. If the note drops, that is the loosening direction. Make this small loosening move first. It frees the peg.',
        'Then turn the other way in very small movements, pushing the peg gently into the pegbox as you turn so that it grips.',
        'Pluck after every movement, and come up to the note from below.',
        'If a string feels very tight before it reaches its note, stop. You may be an octave too high or on the wrong peg.',
        'Never force a tight peg. The pegbox walls are thin.',
      ],
      photosFirst: true,
      photos: [
        tuningPhoto(
          'oud',
          'trace-the-string.webp',
          'One peg for each string. Trace the string you are tuning all the way to its peg before you turn.'
        ),
      ],
    },
    {
      title: '3. Tune each string with the tuner',
      tunerLink: true,
      steps: [
        'In the tuner above, tap Start live tuner and allow the microphone.',
        'Start with pair 3, the D strings. Rest a fingertip on one string of the pair to silence it.',
        'Pluck the other string once with the risha or your thumb.',
        'Read the letter and the number. You want D3. D2 or D4 means you are an octave away.',
        'Turn the peg a tiny amount and pluck again, until the tuner reads D3 and the dial turns green. If the letter changes, you have gone past the note. Come back.',
        'Silence that string and tune its partner the same way.',
        'Play the pair together. If you hear a pulse or a sour shimmer, lower one string a touch and bring it back up until the two sound like one.',
        'Tune the other pairs the same way: G3, then C4, then A2, then F2. Tune the single bass string to C2 last. Then go round the whole instrument again.',
      ],
      photosFirst: true,
      photos: [
        tuningPhoto(
          'oud',
          'pluck-one-string.webp',
          'A single light stroke with the risha is enough for a reading. Start again if the neighboring string rings along.'
        ),
      ],
    },
    {
      title: '4. Check it by ear',
      paragraphs: [
        'Play the highest pair and the single bass string. Both are C, two octaves apart, and should sound settled together.',
        'Then play each pair in turn, from lowest to highest. No pair should sound sour or stand out.',
      ],
    },
    {
      title: '5. Arabic and Turkish tunings',
      table: {
        headers: ['Tuning', 'Notes, low to high', 'Good to know'],
        rows: [
          ['Arabic', 'C2  F2  A2  D3  G3  C4', 'The most common tuning'],
          [
            'Turkish',
            'E2  A2  B2  E3  A3  D4',
            'A whole step higher. The lowest strings vary by set',
          ],
        ],
      },
      after: [
        'Each tuning needs strings made for it. Do not tune an Arabic set up to Turkish pitch.',
        'If you buy a used oud and do not know which strings are on it, tune to Arabic pitch first. It is the lower and safer choice.',
        'The notes between Western notes that maqam music uses are made with your fingers, not with the open strings.',
      ],
    },
    {
      title: '6. If it will not stay in tune',
      paragraphs: [
        'New strings stretch for days. Tune before each practice and again after ten minutes of playing.',
        'A peg that will not hold needs to be pushed in more firmly as you turn. One that jumps or sticks needs peg compound from a shop.',
        'A pair that will not stay matched usually has one worn string. Replace both strings of a pair together.',
        'Keep the oud in its case, away from heaters and car trunks, and tune it where you will play.',
      ],
      link: {
        path: '/guides/how-to-change-oud-strings',
        label: 'Change an oud string, step by step',
      },
    },
  ],
  sources: [aquila],
  related: [
    '/guides/how-to-use-the-sattari-live-tuner',
    '/guides/how-to-change-oud-strings',
    '/guides/how-to-tune-a-persian-tar-or-setar',
    '/guides/instruments-of-iran',
    '/guides/how-to-tune-a-guitar',
  ],
};

export const bowedAndPersianTuningGuides = [
  violinTuningGuide,
  violaTuningGuide,
  celloTuningGuide,
  tarSetarTuningGuide,
  oudTuningGuide,
];
