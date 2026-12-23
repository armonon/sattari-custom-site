// Tuning articles for violin, viola, cello, Persian tar and setar, and oud.
// Tool claims here must match src/labs/keybpm/InstrumentTuner.jsx and instrumentTheory.js.
const liveTuner = '/studio/keybpm#live-tuner';

export const violinTuningGuide = {
  slug: 'how-to-tune-a-violin',
  title: 'How to tune a violin: pegs, fine tuners and fiddle tunings',
  linkLabel: 'How to tune a violin or fiddle',
  category: 'Tuning',
  description:
    'Tune a violin to G D A E with fine tuners and pegs, by tuner or by fifths. Covers orchestra pitch, baroque pitch, fiddle cross tunings and Arabic tuning.',
  answer:
    'A violin is tuned G3, D4, A4 and E5 from the lowest string to the highest. Tune the A string first, then D, G and E. Use the fine tuners on the tailpiece for small changes and the pegs only when a string is more than about a semitone out, always tightening slowly up to the note.',
  image: '/images/guides/tuning/violin-tuning.jpg',
  imageAlt:
    'Violin tuning from the lowest string: G3 196 Hz, D4 293.66 Hz, A4 440 Hz, E5 659.26 Hz, with the A string marked to tune first',
  action: { label: 'Open the online violin tuner', path: '/tuner/violin' },
  sections: [
    {
      title: 'The four strings and their notes',
      paragraphs: [
        'Hold the violin facing you with the scroll at the top. The thickest string, on the left, is G. Then come D, A and the thin E on the right. Each string is a fifth above the one before it.',
      ],
      table: {
        headers: ['String', 'Note', 'Frequency at A = 440', 'Where it sits'],
        rows: [
          ['4', 'G3', '196.00 Hz', 'The G below middle C'],
          ['3', 'D4', '293.66 Hz', 'Just above middle C'],
          ['2', 'A4', '440.00 Hz', 'The tuning note of the orchestra'],
          ['1', 'E5', '659.26 Hz', 'The highest open string'],
        ],
      },
      after: [
        'A fiddle is the same instrument with the same standard tuning. The word describes the music being played, not a different set of notes.',
      ],
    },
    {
      title: 'Fine tuners first, pegs when you must',
      paragraphs: [
        'Fine tuners are the small screws on the tailpiece. Turning one clockwise raises the pitch a little, and counterclockwise lowers it. Student violins usually have four. Many other violins have one, on the E string. Use them whenever the string is close to its note.',
        'Pegs make large changes and need care. They are held in the pegbox only by friction. Turn a peg a few millimeters at a time while pushing it gently inward so that it grips when you let go. First lower the string slightly, then bring it up to the note. A string wound far above its pitch can break, and the E string is the first to go.',
        'When a fine tuner is screwed nearly all the way down, loosen it most of the way, then retune that string with the peg. A tuner at the end of its travel can touch the top of the violin underneath the tailpiece and mark it.',
        'Rest the violin on your lap, facing you, to turn the pegs, and pluck the string with your thumb as you go. When you are close, put the violin under your chin and bow the string while you adjust the fine tuner.',
      ],
    },
    {
      title: 'Tune with the Sattari violin tuner',
      steps: [
        'Open the violin tuner. If your orchestra or teacher tunes to a pitch other than 440 Hz, choose it under Concert A first.',
        'Tap A to hear A4. Listen, then stop the reference.',
        'Select Start live tuner. Bow the open A string with a slow, even stroke in the middle of the bow, without vibrato. Keep the bow on one string.',
        'Read the steady part of the note, after the first scratch of the bow. Turn the fine tuner until the meter shows In tune.',
        'Select D on screen and tune the D string in the same way. Then G, then E.',
        'Return to A and check all four again. Raising one string presses the bridge down a little harder and lets the others go slightly flat.',
        'Look at the bridge from the side. It should stand upright, with the side facing the tailpiece at a right angle to the top. Tuning with the pegs slowly pulls the top of the bridge toward the fingerboard.',
      ],
      link: { path: '/tuner/violin', label: 'Tune each string with the violin tuner' },
    },
    {
      title: 'Tune in fifths by ear',
      paragraphs: [
        'Violinists traditionally take one A from a tuner, piano or oboe and tune the other strings by listening to pairs. Bow A and D together with a long, steady stroke. When the fifth is slightly out you hear a rough beating. As you adjust the D, the beating slows and the two notes lock into a smooth, hollow sound. Repeat with D and G, then with A and E.',
        'Fifths tuned this way are very slightly wider than the fifths a tuner uses. Starting from A, the D ends up about 2 cents below the tuner’s mark, the G about 4 cents below, and the E about 2 cents above. That is not an error. It is the difference between pure fifths and the equal temperament that pianos and tuners use.',
        'Which to choose depends on the company. With a piano or backing track, tuning each string to the tuner keeps your open G from sounding flat against the keyboard. In a string quartet or alone, many players prefer the ring of pure fifths. Either way, tune the A to the agreed reference.',
      ],
    },
    {
      title: 'Orchestra pitch and baroque pitch',
      paragraphs: [
        'In the United States, most orchestras and schools tune to A = 440 Hz. Many European orchestras tune a little higher, at 442 or 443 Hz. The tuner offers 440, 441, 442 and 443 under Concert A, and the other three strings move with the A.',
        'A piano cannot be retuned for a rehearsal, so when you play with one, take your A from the piano. If it does not agree with 440, find the Concert A setting where the tuner reads the piano’s A as in tune, then tune to that.',
        'Baroque music on period instruments is commonly played at A = 415 Hz, close to a semitone below modern pitch, on gut strings made for that tension. To check a baroque violin with this tuner, choose Chromatic with Concert A at 440. The four strings will read as F♯3, C♯4, G♯4 and D♯5. Do not tune a modern violin’s strings down for this purpose without advice; they are designed for modern pitch.',
      ],
    },
    {
      title: 'Fiddle cross tunings',
      paragraphs: [
        'In American old-time music, and in some Scottish and Scandinavian fiddling, players retune so that open strings ring as drones under the melody. These are called cross tunings.',
      ],
      table: {
        headers: ['Tuning', 'Strings, low to high', 'How it differs from standard'],
        rows: [
          ['Standard', 'G3  D4  A4  E5', 'Used for most fiddle tunes in every tradition'],
          ['Cross A', 'A3  E4  A4  E5', 'G and D strings raised a whole step. Tunes in A'],
          ['High bass', 'A3  D4  A4  E5', 'G string raised a whole step. Tunes in D'],
          ['Cross G', 'G3  D4  G4  D5', 'A and E strings lowered a whole step. Tunes in G'],
          [
            'Calico',
            'A3  E4  A4  C♯5',
            'As cross A, with the E string lowered to C♯ to complete an A major chord',
          ],
        ],
      },
      after: [
        'Raising a string a whole step adds tension. Go slowly, and stop if the string feels much stiffer than usual. Players who use cross A often keep a second fiddle in that tuning, because strings that are moved up and down repeatedly wear out sooner and take time to settle.',
        'Use Chromatic for cross tunings and tune each string to the note and octave shown. Then bow the pairs together. In cross A the two lower strings and the two upper strings are each a fifth apart, and the pairs are an octave apart, so everything should ring without beating.',
        'Cajun fiddlers often go the other way and lower all four strings a whole step, to F3, C4, G4 and D5, so that familiar fingerings fit the key of the accordion.',
      ],
    },
    {
      title: 'Violin tunings in Arabic, Turkish and Indian music',
      paragraphs: [
        'The violin was adopted into many traditions, and several of them changed the tuning to suit their scales and the way the instrument is held.',
        'Arabic violinists commonly tune G3, D4, G4 and D5. The top two strings are a whole step lower than in Western tuning, which puts the main notes of common maqams on open strings and under strong fingers. Turkish players often lower only the top string, giving G3, D4, A4 and D5.',
        'In South Indian Carnatic music the violin is tuned to the tonic and fifth of the performance, alternating up the strings as Sa, Pa, Sa, Pa. The actual pitch follows the singer or the lead instrument, so there is no single set of note names. In North Indian Hindustani playing the pattern often starts on the fifth instead: Pa, Sa, Pa, Sa.',
        'Persian classical violinists mostly keep the Western tuning and may retune single strings for a particular dastgah. In all of these traditions, the notes between the Western semitones are made with the fingers, not with the open strings. Use Chromatic to set the open strings, and learn the intervals from a teacher or recordings.',
      ],
    },
    {
      title: 'When a violin will not stay in tune',
      paragraphs: [
        'New strings stretch for several days, synthetic-core strings more than steel ones. Retune each time you play and avoid judging the instrument until they settle.',
        'A peg that slips back needs more inward pressure as you turn it. In dry weather the pegs shrink slightly and slip more. A peg that sticks or jumps needs peg compound, which a shop can apply in a few minutes. Do not use chalk, rosin or glue.',
        'A sudden drop on all four strings can mean the bridge has leaned or moved, or the tailpiece gut has stretched. If the bridge is tilting forward, loosen the strings slightly and have it straightened before it warps or falls.',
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
    '/services/violin-repair-los-angeles',
  ],
};

export const violaTuningGuide = {
  slug: 'how-to-tune-a-viola',
  title: 'How to tune a viola: C G D A, by tuner and by fifths',
  linkLabel: 'How to tune a viola',
  category: 'Tuning',
  description:
    'Tune a viola to C3, G3, D4 and A4 using fine tuners, pegs and bowed fifths. Learn why the C string needs extra care and how violists tune with a piano.',
  answer:
    'A viola is tuned C3, G3, D4 and A4 from the lowest string to the highest, a fifth below the violin. Tune the A string first, then D, G and C. Make small changes with the fine tuners and larger ones with the pegs, bringing each string slowly up to its note.',
  image: '/images/guides/tuning/viola-tuning.jpg',
  imageAlt:
    'Viola tuning from the lowest string: C3 130.81 Hz, G3 196 Hz, D4 293.66 Hz, A4 440 Hz, with the A string marked to tune first',
  action: { label: 'Open the online viola tuner', path: '/tuner/viola' },
  sections: [
    {
      title: 'The four strings and their notes',
      paragraphs: [
        'With the viola facing you, the thickest string on the left is C, followed by G, D and A. The top three strings are the same pitches as the lower three strings of a violin. The C string is the viola’s own, one octave below middle C.',
      ],
      table: {
        headers: ['String', 'Note', 'Frequency at A = 440', 'Shared with'],
        rows: [
          ['4', 'C3', '130.81 Hz', 'One octave above the cello’s C string'],
          ['3', 'G3', '196.00 Hz', 'The violin’s G string'],
          ['2', 'D4', '293.66 Hz', 'The violin’s D string'],
          ['1', 'A4', '440.00 Hz', 'The violin’s A string'],
        ],
      },
      after: [
        'The viola is tuned exactly one octave above the cello. Viola music is written mostly in alto clef, where middle C sits on the middle line, but the clef has no effect on how the strings are tuned.',
      ],
    },
    {
      title: 'Tune with the Sattari viola tuner',
      steps: [
        'Open the viola tuner and set Concert A if your ensemble uses a pitch other than 440 Hz.',
        'Tap A to hear the reference, then stop it and select Start live tuner.',
        'Bow the open A string with a slow, even stroke and no vibrato. Adjust the fine tuner until the meter shows In tune.',
        'Select D and tune the D string, then G.',
        'Select C. Bow closer to the fingerboard than usual with a slower, heavier stroke so the thick string speaks cleanly. Give the reading a moment to settle before you adjust.',
        'Go back to A and check all four. On a viola the C string pulls on the bridge more than the others, and tuning it often moves the A.',
        'Check that the bridge still stands upright and has not been pulled toward the fingerboard.',
      ],
      link: { path: '/tuner/viola', label: 'Tune each string with the viola tuner' },
    },
    {
      title: 'Pegs and fine tuners on a viola',
      paragraphs: [
        'Many violas have a fine tuner only on the A string, and some have four. Use a fine tuner when the string is within about a semitone. For anything larger, use the peg: loosen slightly, then turn upward a little at a time while pressing the peg gently into the pegbox.',
        'Viola pegs are larger than violin pegs and the strings are heavier, so a small turn makes a large change. Pluck the string as you turn so you can hear where you are, and stop just under the note. Finish with the fine tuner if there is one, or with the smallest peg movement you can manage.',
        'The C string peg is often the hardest to reach and to hold. Brace the scroll against your knee or your other hand so the turn is steady.',
      ],
    },
    {
      title: 'Tune in fifths and decide where to put the C',
      paragraphs: [
        'After tuning the A to a reference, bow A and D together and adjust the D until the rough beating between them slows and stops. Do the same with D and G, then G and C. Long, slow bows make the beating easier to hear, especially on the lower pair.',
        'Pure fifths are a little wider than the fifths on a piano or tuner. Stacking three of them downward from A leaves the D about 2 cents below the tuner’s mark, the G about 4 cents below and the C about 6 cents below.',
        'Six cents is enough to hear. An open C tuned this way sounds flat against a piano, and it makes a wide, restless third with a violinist’s open E. For that reason violists and cellists in chamber groups often tune the lower fifths slightly narrow, raising the C toward the tuner’s mark. With a piano, tune every string to the tuner. Alone, or for music that sits on the lower strings, pure fifths give the instrument its fullest resonance.',
      ],
    },
    {
      title: 'Viola in different kinds of music',
      paragraphs: [
        'Orchestral, chamber and solo classical viola all use standard tuning. So do folk, film and pop string parts. The differences are in bowing and tone, and the tuning stays C G D A.',
        'A few classical pieces ask for scordatura, a deliberate retuning. The best-known example is the solo viola part of Mozart’s Sinfonia Concertante, written for a viola with every string tuned a semitone higher so that it sounds brighter against the orchestra. Most violists today play it in standard tuning.',
        'Fiddlers who play viola use the cross tunings of the violin moved down a fifth. Cross A on the violin, A E A E, becomes D A D A on the viola: the C and G strings each go up a whole step. Raise strings slowly, and use Chromatic to check each note and octave.',
        'Five-string instruments combine violin and viola ranges with C, G, D, A and E strings. Tune one in Chromatic, in that order of notes: C3, G3, D4, A4 and E5.',
      ],
    },
    {
      title: 'Baroque pitch and other references',
      paragraphs: [
        'Period-instrument groups commonly tune to A = 415 Hz with gut strings. With the tuner in Chromatic at Concert A 440, a viola at that pitch reads B2, F♯3, C♯4 and G♯4. Modern strings are made for modern pitch, so keep a modern viola at its normal tuning unless a teacher or luthier advises otherwise.',
        'When playing with a piano, organ or accordion, take the A from that instrument, because it cannot move. Find the Concert A setting at which the tuner reads its A as in tune and use that for all four strings.',
      ],
    },
    {
      title: 'When a viola will not stay in tune',
      paragraphs: [
        'New strings need several days to settle. A peg that slips needs firmer inward pressure or a little peg compound, and dry air makes slipping more likely. If the A string keeps going flat while the peg stays put, check that the string is not caught on the edge of the pegbox.',
        'A viola that drops in pitch on every string at once may have a leaning bridge or a stretching tailpiece cord. Have it looked at before the bridge warps.',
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
  title: 'How to tune a cello: fine tuners, pegs and harmonics',
  linkLabel: 'How to tune a cello',
  category: 'Tuning',
  description:
    'Tune a cello to C2, G2, D3 and A3 using the fine tuners, the pegs and natural harmonics. Includes scordatura for Bach and Kodály and tips for low-string readings.',
  answer:
    'A cello is tuned C2, G2, D3 and A3 from the lowest string to the highest, one octave below the viola. Tune the A string first, then D, G and C. Use the four fine tuners on the tailpiece for nearly all tuning and the pegs only when a string is far from its note.',
  image: '/images/guides/tuning/cello-tuning.jpg',
  imageAlt:
    'Cello tuning from the lowest string: C2 65.41 Hz, G2 98 Hz, D3 146.83 Hz, A3 220 Hz, with the A string marked to tune first',
  action: { label: 'Open the online cello tuner', path: '/tuner/cello' },
  sections: [
    {
      title: 'The four strings and their notes',
      paragraphs: [
        'Sitting with the cello, the A string is the thinnest, on your left-hand side as you look down the fingerboard, and the C string is the thickest. Each string is a fifth below the one above it.',
      ],
      table: {
        headers: ['String', 'Note', 'Frequency at A = 440', 'Where it sits'],
        rows: [
          ['1', 'A3', '220.00 Hz', 'The A below middle C'],
          ['2', 'D3', '146.83 Hz', 'A fifth below the A string'],
          ['3', 'G2', '98.00 Hz', 'The same G as a bass guitar’s highest string'],
          ['4', 'C2', '65.41 Hz', 'Two octaves below middle C'],
        ],
      },
      after: [
        'The cello’s open A is 220 Hz, one octave below the A that orchestras tune to. When an oboe or piano gives a 440 Hz A, match your A string an octave lower, or compare it with the harmonic in the middle of your A string, which sounds at 440.',
      ],
    },
    {
      title: 'Tune with the Sattari cello tuner',
      steps: [
        'Open the cello tuner. Set Concert A if your ensemble has agreed on a pitch other than 440 Hz.',
        'Tap A to hear A3. Low reference notes are clearer on headphones than on a phone speaker.',
        'Select Start live tuner and place the device a short distance in front of the cello.',
        'Bow the open A string with a slow, full stroke. Rest your left hand across the other strings to stop them ringing.',
        'Turn the A string’s fine tuner until the meter shows In tune. Clockwise raises the pitch.',
        'Select D, then G, then C, tuning each with its fine tuner. On the C string, wait for the note to settle; a heavy string takes a moment to reach a steady pitch.',
        'Check the A again, then all four. If a fine tuner is nearly screwed all the way in, loosen it most of the way and take up the difference with the peg.',
      ],
      link: { path: '/tuner/cello', label: 'Tune each string with the cello tuner' },
    },
    {
      title: 'Using the pegs safely',
      paragraphs: [
        'Most cellos have steel or steel-core strings and a fine tuner for each, so the pegs are needed mainly after a string change or when a peg has slipped. Stand the cello upright in front of you, or lay it across your lap, so you can turn the peg with one hand and steady the scroll with the other.',
        'Loosen the string a little first. Then turn upward in small movements, pushing the peg into the pegbox as you go, and pluck to hear the pitch. Stop slightly below the note and finish with the fine tuner. Cello strings are under high tension, and a string wound well past its pitch can snap with force.',
        'After any tuning with the pegs, look at the bridge from the side. Its back face, the side toward the tailpiece, should be at a right angle to the top of the cello. Peg tuning drags the top of the bridge toward the fingerboard a little each time.',
      ],
    },
    {
      title: 'Tune with harmonics',
      paragraphs: [
        'Cellists often tune with natural harmonics because they are clear, steady and high enough to compare easily. Touch the A string lightly at its midpoint, without pressing it to the fingerboard, and bow. The note is A4, one octave above the open string.',
        'Now touch the D string lightly one third of the way from the nut to the bridge, at the place where the stopped note A lies a fifth above the open string, and bow. This harmonic is also A4. Play the two harmonics one after the other, or together, and adjust the D string until they match with no beating.',
        'Repeat the pattern downward: the midpoint harmonic on D against the one-third harmonic on G, then the midpoint harmonic on G against the one-third harmonic on C.',
        'Harmonics give pure fifths, which are slightly wider than a tuner’s. Tuned this way from the A, the C string ends up about 6 cents below the tuner’s mark. That is fine for solo playing. With a piano, or in a group that has agreed to tune to the tuner, raise the G and C a touch so they read in tune on the meter.',
      ],
    },
    {
      title: 'Help the tuner hear the C string',
      paragraphs: [
        'The open C is 65.4 Hz. Small microphones pick up its overtones more strongly than the note itself, and a reading can hesitate or jump.',
        'Bow nearer the fingerboard with a slow, heavy stroke, keep the other strings muted and move the device closer. If the reading still wanders, switch to Chromatic and play the midpoint harmonic on the C string. It sounds C3, one octave up. Tune until that reads in tune, then return to the cello preset and confirm on the open string.',
      ],
    },
    {
      title: 'Scordatura and other traditions',
      paragraphs: [
        'Nearly all cello music uses standard tuning, including orchestral and chamber music, film scores and the cello parts in pop, folk and rock arrangements.',
        'Two famous solo works change it. Bach’s Fifth Cello Suite was written for a cello with the A string lowered a whole step to G, giving C2, G2, D3 and G3, which makes its chords darker and easier to reach. Many cellists play it in standard tuning with adjusted fingerings. Kodály’s Sonata for Solo Cello lowers the two bottom strings by a semitone, to B1 and F♯2.',
        'Lowering a string is safe. Use Chromatic and tune to the note and octave required. Give the string time to settle, since a slackened string creeps for a while, and expect to retune again when you return to standard.',
        'Baroque cellists play at about A = 415 Hz on gut strings. With the tuner in Chromatic at Concert A 440, a cello at that pitch reads B1, F♯2, C♯3 and G♯3.',
      ],
    },
    {
      title: 'When a cello will not stay in tune',
      paragraphs: [
        'Check the endpin first. If it slides on the floor or slips in its clamp while you tune, the whole instrument moves and readings change. Then check the pegs: a peg that creeps back needs to be pushed in more firmly, and in dry weather it may need peg compound.',
        'New strings settle within a few days. If a string that has been stable starts drifting, look for a fine tuner at the end of its travel, a bridge that has begun to lean, or a string beginning to unravel where it crosses the bridge or nut.',
        'A cello that goes flat on all strings after travel or a change of season has usually responded to humidity. Retune gently over a day or two instead of forcing everything back at once, and have the bridge and soundpost checked if the change is large.',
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
    '/services/instrument-repair-los-angeles',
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
    'Tune the three courses of a Persian tar or the four strings of a setar. Learn the common C–G–C tuning, why it changes with the dastgah, and how to use a tuner.',
  answer:
    'A common starting tuning for the Persian tar is C4 on the white pair, G3 on the yellow pair, and C3 on the bass string with its thin partner at C4. A setar in the matching tuning is C4, G3, C4 and C3. These are starting points: players retune the lower strings for each dastgah and often set the whole instrument lower, so confirm the tuning with your teacher or the recording you are following.',
  image: '/images/guides/tuning/tar-setar-tuning.jpg',
  imageAlt:
    'A common tuning for Persian tar and setar. Tar: white pair C4, yellow pair G3, third course C4 and bass C3. Setar: C4, G3, drone C4 and bass C3',
  action: { label: 'Open the live tuner in chromatic mode', path: liveTuner },
  sections: [
    {
      title: 'Know the strings before you turn a peg',
      paragraphs: [
        'A tar has six strings in three courses. The first course is a pair of plain steel strings, usually called the white strings. The second is a pair of brass or bronze strings, the yellow strings. The third course is unlike the others: a thicker bass string, the bam, runs beside a thin steel string tuned an octave above it.',
        'A setar has four strings. The first is steel and carries most of the melody. The second is brass. The third is a thin steel drone, and the fourth is the bam. The third and fourth lie close together and are usually struck as one course.',
        'Trace each string from the bridge to its peg before you start, so that you turn the peg that belongs to the string you are plucking. On a tar the pegs for one pair can sit on opposite sides of the pegbox.',
      ],
    },
    {
      title: 'A common reference tuning',
      paragraphs: [
        'The tuning below is widely taught as a first tuning and is often described as do–sol–do. Note names are given at the pitch a tuner will show with Concert A at 440 Hz.',
      ],
      table: {
        headers: ['Instrument and string', 'Material', 'Note'],
        rows: [
          ['Tar · first course (white pair)', 'Plain steel', 'C4 and C4'],
          ['Tar · second course (yellow pair)', 'Brass or bronze', 'G3 and G3'],
          ['Tar · third course, thin string', 'Plain steel', 'C4'],
          ['Tar · third course, bam', 'Thicker or wound bass', 'C3'],
          ['Setar · first string', 'Plain steel', 'C4'],
          ['Setar · second string', 'Brass or bronze', 'G3'],
          ['Setar · third string (drone)', 'Thin steel', 'C4'],
          ['Setar · fourth string (bam)', 'Brass or bronze', 'C3'],
        ],
      },
      after: [
        'Many players keep the same pattern but set it lower, with the white strings at B, B♭ or A, to suit a singer, a lighter touch or an older instrument. What matters most is the relationship: the yellow strings a fourth below the white strings, and the bam an octave below the white strings.',
        'If you were given a tuning by a teacher or with a method book, use that one. The table is for readers who have no other reference.',
      ],
      sourceUrl: nassehpoor.url,
    },
    {
      title: 'Tune with the Sattari tuner in chromatic mode',
      steps: [
        'Open the live tuner and choose “Chromatic · any single note” under Instrument. Leave Concert A at 440 Hz unless your teacher uses another reference.',
        'Start with one white string on the tar, or the first string on the setar. Touch every other string lightly to keep it silent.',
        'Select Start live tuner and pluck the open string once, with no finger on the neck. Let it ring.',
        'Read the note name and the octave number first. C4 is middle C. If the tuner shows C3 or C5, you are an octave away, and a string wound an octave too high will break.',
        'Turn the peg in small movements, pressing it gently inward so it holds, and pluck again after each turn. Come up to the note from below until the meter shows In tune.',
        'On the tar, tune the second white string to the same note. Then play the pair together and listen for a slow pulse. Adjust one string until the pulse stops.',
        'Tune the yellow strings to G3 in the same way, then the thin string of the third course, then the bam.',
        'Play the open courses from high to low, then go round again. The skin on a tar and the thin top of a setar give a little as tension rises, so the first strings you tuned will have dropped.',
      ],
      link: { path: liveTuner, label: 'Open the live tuner and choose Chromatic' },
    },
    {
      title: 'Why the tuning changes with the dastgah',
      paragraphs: [
        'Persian classical music is organized into modal systems called dastgah-ha, among them Shur, Mahur, Homayoun, Segah, Chahargah, Nava and Rast-Panjgah. Each has its own resting note and its own notes of emphasis. Players retune the lower strings so that the open drones support those notes.',
        'The white strings usually stay where they are. The yellow pair may be lowered from G to F, and the bam and its partner may be set to a different note of the mode, such as D or B♭ in place of C. The same dastgah can also be played from different starting notes, each with its own tuning, which is why two teachers may give you different tunings for a piece with the same name.',
        'This guide does not list a tuning for every dastgah, because practice varies by teacher, school and repertoire. Write down the tuning for each piece you learn, and record the open strings when the instrument is in tune so you have something to match later.',
      ],
      sourceUrl: nassehpoor.url,
    },
    {
      title: 'Koron, sori and what a tuner shows',
      paragraphs: [
        'Persian music uses pitches between the Western semitones. A koron lowers a note by roughly a quarter tone and a sori raises it by about the same. The exact size is not fixed. It differs by dastgah and by player.',
        'These notes are made by the frets, which are tied gut or nylon and can be slid along the neck. They are not usually open strings. If you play a koron note into a chromatic tuner, it will name the nearest semitone and show you tens of cents flat or sharp. That reading is correct. It does not mean the fret is in the wrong place.',
        'Setting the frets is a separate skill from tuning the strings, and it is done by ear against the open strings and a teacher’s example. Use the tuner for the open strings and your ear for the frets.',
      ],
    },
    {
      title: 'Tar and setar are sensitive to weather',
      paragraphs: [
        'The tar’s bridge stands on a thin skin membrane. Damp air slackens the skin, the bridge sinks, and every string goes flat. Dry or warm air tightens it and the strings go sharp. Tune in the room where you will play, after the instrument has had a few minutes to adjust.',
        'Both instruments have light bridges that are held in place only by string pressure. If the tuning changes suddenly, check that the bridge has not slid or tipped before you turn any pegs.',
        'Brass strings are soft and break if they are kinked or raised too far. If a yellow string will not reach its note without feeling very tight, stop and check the octave and the string’s gauge.',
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
    'Tune an Arabic oud to C F A D G C, course by course, with a chromatic tuner. Understand Turkish and Iraqi tunings, unison pairs and friction pegs.',
  answer:
    'The most common Arabic oud tuning, from the lowest course to the highest, is C2, F2, A2, D3, G3 and C4. The five upper courses are pairs tuned in unison and the lowest is usually a single string. Tune one string at a time with a chromatic tuner, then match its partner to it by ear. Turkish ouds are tuned higher and need their own strings.',
  image: '/images/guides/tuning/oud-tuning.jpg',
  imageAlt:
    'Arabic oud tuning from the lowest course: single C2 65.41 Hz, then pairs at F2 87.31 Hz, A2 110 Hz, D3 146.83 Hz, G3 196 Hz and C4 261.63 Hz',
  action: { label: 'Open the live tuner in chromatic mode', path: liveTuner },
  sections: [
    {
      title: 'How an oud is strung',
      paragraphs: [
        'Most ouds have eleven strings in six courses. Five courses are pairs, and each pair is tuned to the same note in the same octave. The sixth, lowest course is usually a single wound string. Some ouds have twelve strings, with the bass course doubled, and some have a seventh course.',
        'Courses are numbered from the highest. The first course is the thinnest pair, nearest the floor when you play. On many Arabic ouds the single bass string is placed at the top edge of the neck, above the lowest pair, and some players place it at the bottom edge instead. Pluck each string and follow it to its peg before you start.',
        'The oud has no frets. The notes between Western semitones that maqam music uses are placed by the fingers. The open strings are tuned to ordinary note names, so a chromatic tuner works well for them.',
      ],
    },
    {
      title: 'Arabic tuning, course by course',
      table: {
        headers: ['Course', 'Strings', 'Note', 'Frequency at A = 440'],
        rows: [
          ['1 (highest)', 'Pair', 'C4', '261.63 Hz'],
          ['2', 'Pair', 'G3', '196.00 Hz'],
          ['3', 'Pair', 'D3', '146.83 Hz'],
          ['4', 'Pair', 'A2', '110.00 Hz'],
          ['5', 'Pair', 'F2', '87.31 Hz'],
          ['6 (lowest)', 'Usually single', 'C2', '65.41 Hz'],
        ],
      },
      after: [
        'The four highest courses are a fourth apart, like the lower strings of a guitar. The fifth course is a major third below the fourth, and the sixth is a fourth below that.',
        'The two lowest courses are the ones that vary. Depending on the maqam and the player, the fifth course may be tuned to G or E in place of F, and the sixth to D or another note that gives the piece a low tonic or drone. Check the chart that came with your strings, since each set is made for particular notes.',
      ],
      sourceUrl: aquila.url,
    },
    {
      title: 'Tune with the Sattari tuner in chromatic mode',
      steps: [
        'Open the live tuner and choose “Chromatic · any single note” under Instrument.',
        'Start with the third or fourth course. The middle of the instrument is the easiest range for your ear and for the microphone.',
        'Rest a fingertip on one string of the pair to mute it. Select Start live tuner and pluck the other string once with the risha or your thumb.',
        'Read the note and the octave number. For the third course you want D3. A reading of D2 or D4 means you are an octave away.',
        'Turn the peg a very small amount while pressing it into the pegbox, and pluck again. Oud pegs are plain friction pegs, and a small turn moves the pitch a long way. Approach the note from below.',
        'When the first string reads in tune, mute it and tune its partner in the same way. Then play both together.',
        'Listen to the pair. If you hear a pulse or a slightly sour shimmer, lower one string a touch and bring it back up until the two sound like a single string.',
        'Work outward to the other courses, then go round the whole instrument again. The top of an oud is thin, and the first courses you tuned will have moved.',
      ],
      link: { path: liveTuner, label: 'Open the live tuner and choose Chromatic' },
    },
    {
      title: 'Turkish, Iraqi and other tunings',
      paragraphs: [
        'Turkish ouds are generally a little smaller and are tuned a whole step higher than Arabic ouds across the main courses. A common Turkish tuning is E2, A2, B2, E3, A3 and D4 from low to high, and another keeps the four upper courses and sets the lower two to C♯2 and F♯2. Turkish sheet music is written at a different pitch from the one that sounds, so go by the note names on the string packet, not by a score.',
        'A tuning associated with the Iraqi school moves the Arabic pattern up, with a high F4 course at the top: F2, A2, D3, G3, C4 and F4. It gives a brighter sound and a wider solo range.',
        'Each of these needs strings made for it. Do not tune an Arabic set up to Turkish pitch, or put a high F on a string made for C. The string will break or the tension will strain the top and the bridge. If you buy a used oud and do not know which strings are on it, tune to Arabic pitch first, which is the lower and safer choice, and ask a shop to identify the set.',
      ],
      sourceUrl: aquila.url,
    },
    {
      title: 'Tune by ear, the way oud players do',
      paragraphs: [
        'Once one course is right, the rest can be found by ear. Play an open course and, on the next lower course, stop the string where it gives the same note. Between courses a fourth apart, that point is about a quarter of the way along the string, where the fifth fret would be on a guitar.',
        'Because there are no frets, small errors in finger placement matter. Many players check with octaves instead: the open first course, C4, against the open sixth course, C2, and the open third course, D3, against the D found on the second course.',
        'Then play a short phrase in a maqam you know, such as the opening of Rast on C or Bayati on D. The open strings should support the phrase without any one of them standing out.',
      ],
    },
    {
      title: 'Pegs, pairs and humidity',
      paragraphs: [
        'An oud’s pegbox bends back sharply, and the pegs have no gears. A peg that will not hold needs to be pushed in more firmly as you turn. One that jumps or sticks may need peg compound. Never force a tight peg, because the pegbox walls are thin.',
        'Nylon and fluorocarbon strings stretch for days after they are fitted. During that time, tune before each practice and again after ten minutes of playing.',
        'A pair that will not stay in unison usually has one older or damaged string. Replace both strings of a course together when you can, so they stretch and age at the same rate.',
        'Changes in humidity move the thin top, and the pitch moves with it. Keep the oud in its case away from heaters and car trunks, and tune it in the room where you will play.',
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
