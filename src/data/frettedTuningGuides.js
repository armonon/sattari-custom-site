// Hands-on tuning lessons for the live tuner and for guitar, bass and ukulele.
// Tool claims here must match src/labs/keybpm/InstrumentTuner.jsx and instrumentTheory.js.
import { tuningPhoto } from './tuningPhotos.js';

const liveTuner = '/studio/keybpm#live-tuner';
const images = '/images/guides/tuning/';

export const liveTunerGuide = {
  slug: 'how-to-use-the-sattari-live-tuner',
  title: 'How to use the Sattari live instrument tuner',
  linkLabel: 'Meet the Sattari live instrument tuner',
  category: 'Tuning',
  description:
    'A walkthrough of Sattari’s free browser tuner: hear a reference note, measure your string with the microphone, read the cents meter and change concert pitch.',
  answer:
    'The Sattari live tuner is free and runs in your browser. Tap a string to hear the note it should make, or start the microphone and play that string to see whether you are flat or sharp. Nothing is installed, and microphone audio stays on your device. Try it below.',
  image: images + 'live-tuner.jpg',
  imageAlt:
    'The Sattari guitar tuner with the microphone on: target A2, detected pitch A2 at 109.9 Hz, the needle centered and the message In tune, −2 cents',
  imageWidth: 1148,
  imageHeight: 878,
  tuner: {
    preset: 'guitar',
    heading: 'Try the live tuner',
    intro:
      'Choose your instrument and tap a string to hear its note. Then tap Start live tuner, play that string and turn its peg until the dial turns green.',
  },
  action: { label: 'Open the tuner on its own page', path: liveTuner },
  sections: [
    {
      title: 'Two ways to tune',
      paragraphs: [
        'Listen: tap an open string on screen. The tuner plays that note until you stop it, and you match your string to it by ear.',
        'Measure: start the microphone and play one string. The tuner names the note it hears and shows how far you are from the target.',
        'Use either one, or both. Matching by ear first and then checking with the microphone is good practice for your ear.',
      ],
    },
    {
      title: 'Tune one string, start to finish',
      steps: [
        'Choose your instrument. Its open strings appear as buttons.',
        'Tap the string you want to tune. Listen to the note, then tap Stop reference sound.',
        'Tap Start live tuner and allow the microphone.',
        'Play that one string and let it ring. Rest a hand on the other strings to keep them quiet.',
        'Read the message under the dial. “Flat · raise the pitch” means too low: tighten the string. “Sharp · lower the pitch” means too high: loosen it.',
        'Stop when the dial turns green and says In tune. That means you are within 5 cents of the note.',
        'Tap the next string and repeat. While the microphone is on, tapping a string only changes the target note.',
        'Go round every string once more.',
      ],
    },
    {
      title: 'How to read the dial',
      figure: {
        src: images + 'live-tuner-dial.jpg',
        alt: 'The tuner dial with the microphone on: detected pitch A2, the needle centered, and the message In tune',
        width: 1040,
        height: 834,
        caption:
          'A string that is in tune: the note letter in the middle, the needle at the top, and the green message underneath.',
      },
      paragraphs: [
        'The big letter is the note the tuner hears. The number after it is the octave: E2 is a low E, E4 a high one. Get the letter and number right first, then look at the needle.',
        'The needle shows cents. A cent is one hundredth of the step between two neighboring notes. The dial runs from 50 cents flat on the left to 50 cents sharp on the right.',
        'If the message starts with “Heard” and asks you to check the string and octave, the tuner heard a note far from the string you selected. You probably plucked a different string, or the string is a long way out. Stop turning and check before you go on.',
        'When a note fades, the last reading stays for about a second so you have time to look up from your instrument.',
      ],
    },
    {
      title: 'Which setting to choose',
      table: {
        headers: ['Setting', 'Open strings', 'Use it for'],
        rows: [
          [
            'Guitar · standard',
            'E2  A2  D3  G3  B3  E4',
            'Acoustic, electric and classical guitar',
          ],
          ['Guitar · drop D', 'D2  A2  D3  G3  B3  E4', 'Guitar with the lowest string at D'],
          ['Bass · four strings', 'E1  A1  D2  G2', 'Four-string bass'],
          ['Bass · five strings', 'B0  E1  A1  D2  G2', 'Five-string bass with a low B'],
          ['Violin', 'G3  D4  A4  E5', 'Violin and fiddle'],
          ['Viola', 'C3  G3  D4  A4', 'Viola'],
          ['Cello', 'C2  G2  D3  A3', 'Cello'],
          ['Ukulele · high G', 'G4  C4  E4  A4', 'Soprano, concert and tenor ukulele'],
          [
            'Chromatic · any single note',
            'Follows whatever you play',
            'Oud, tar, setar, mandolin and any other tuning',
          ],
        ],
      },
      after: [
        'In Chromatic there is no target string. The tuner shows the nearest note from 25 to 2,000 Hz, so know which note and octave you want before you start.',
        'The tuner follows one note at a time. It cannot read a strummed chord.',
      ],
    },
    {
      title: 'Leave Concert A at 440 unless you are told otherwise',
      paragraphs: [
        'Concert A sets the pitch of the A above middle C. Every other note moves with it. 440 Hz matches recordings, keyboards and most other players.',
        'Change it only when a teacher, orchestra or band gives you a number. The menu offers 432, 440, 441, 442 and 443 Hz.',
        'If everything you play sounds slightly off against a recording, check this setting first.',
      ],
    },
    {
      title: 'If the reading jumps or nothing shows',
      paragraphs: [
        'Nothing shows: the browser may not have microphone permission. Allow the microphone for this site and start again.',
        'The note keeps changing: the microphone hears more than one sound. Go somewhere quieter, move the device closer and play one string at normal strength.',
        'Very low notes on a bass or cello: let the note ring and bring the device close. If it still wanders, switch to Chromatic and play the harmonic at the twelfth fret or the middle of the string. It is the same note one octave higher.',
        'No sound from the reference note: check your media volume and Bluetooth output, then try “Can’t hear the reference?” under the string buttons.',
      ],
    },
    {
      title: 'What a tuner cannot fix',
      paragraphs: [
        'A tuner sets the open strings. It cannot fix old strings, slipping pegs, a leaning bridge or notes that go out of tune higher up the neck. Those need new strings or a repair.',
      ],
      link: {
        path: '/services/string-replacement-woodland-hills',
        label: 'Ask about string replacement in Woodland Hills',
      },
    },
  ],
  related: [
    '/guides/how-to-tune-a-guitar',
    '/guides/how-to-tune-a-bass-guitar',
    '/guides/how-to-tune-a-ukulele',
    '/guides/how-to-tune-a-violin',
    '/guides/how-to-tune-a-viola',
    '/guides/how-to-tune-a-cello',
    '/guides/how-to-tune-a-persian-tar-or-setar',
    '/guides/how-to-tune-an-oud',
  ],
};

export const guitarTuningGuide = {
  slug: 'how-to-tune-a-guitar',
  title: 'How to tune a guitar: standard, drop D and open tunings',
  linkLabel: 'How to tune a guitar in any style',
  category: 'Tuning',
  description:
    'Tune a guitar step by step: which key to turn, how to turn it safely and how to read the tuner. Includes drop D, DADGAD and open tunings by style of music.',
  answer:
    'Standard guitar tuning is E, A, D, G, B, E from the thickest string to the thinnest. Tune one string at a time with the tuner below, and always finish by tightening up to the note.',
  image: images + 'guitar-tunings.jpg',
  imageAlt:
    'Chart of eight guitar tunings from string 6 to string 1: standard, half step down, drop D, D standard, DADGAD, open G, open D and open E, with the notes that differ from standard highlighted',
  tuner: {
    preset: 'guitar',
    presets: ['guitar', 'drop-d', 'chromatic'],
    heading: 'Tune your guitar here',
    intro:
      'Tap a string to hear its note. Then tap Start live tuner, pluck that string and turn its key until the dial turns green.',
  },
  action: { label: 'Open the guitar tuner on its own page', path: '/tuner/guitar' },
  sections: [
    {
      title: '1. Know your six strings',
      paragraphs: [
        'Hold the guitar as if to play. The thickest string, nearest your face, is string 6. The thinnest, nearest the floor, is string 1.',
      ],
      table: {
        headers: ['String', 'Note', 'How to remember it'],
        rows: [
          ['6 (thickest)', 'E2', 'Low E'],
          ['5', 'A2', 'Same as string 6 at the 5th fret'],
          ['4', 'D3', 'Same as string 5 at the 5th fret'],
          ['3', 'G3', 'Same as string 4 at the 5th fret'],
          ['2', 'B3', 'Same as string 3 at the 4th fret'],
          ['1 (thinnest)', 'E4', 'High E. Same as string 2 at the 5th fret'],
        ],
      },
      after: [
        'The number after each letter is the octave. The two E strings are the same letter, two octaves apart.',
      ],
    },
    {
      title: '2. Turn the tuning keys safely',
      steps: [
        'Find the right key. Put a finger on the string and follow it past the nut to its post. The key on that post is the one to turn.',
        'Pluck the string, then turn the key a little while it rings. If the note goes up, you are tightening. If it goes down, you are loosening.',
        'Move in small amounts: about a quarter turn, then pluck again. Near the note, use much smaller movements.',
        'Finish going up. If the string is too high, loosen it to just below the note and tighten back up. It holds better that way.',
        'If the note is already at or above the target, stop tightening. You may be on the wrong string or an octave too high. Strings break when wound a few notes past their pitch.',
        'Keep your face back from the strings while you tighten, especially with new strings.',
      ],
      photosFirst: true,
      photoRow: true,
      photos: [
        tuningPhoto(
          'acoustic',
          'loosen-the-key.webp',
          'One hand on one key. Follow the string across the nut to its post before you turn, so you know which key belongs to it.'
        ),
        tuningPhoto(
          'electric',
          'follow-the-string.webp',
          'On many electric guitars all six keys sit in one row. Each string still leads to its own post.'
        ),
      ],
    },
    {
      title: '3. Tune each string with the tuner',
      steps: [
        'Sit somewhere quiet with your phone or laptop close to the guitar.',
        'In the tuner above, tap Low E, then tap Hear E2. The note plays until you start the microphone.',
        'Tap Start live tuner and allow the microphone.',
        'Pluck the open sixth string once, at normal strength. Rest your palm on the other strings.',
        'Read the message. Flat: tighten. Sharp: loosen below the note, then tighten up to it.',
        'When the dial turns green, tap A on screen and tune string 5. Carry on through D, G, B and High E.',
        'Go round all six strings a second time. Tightening one string lets the others drop a little.',
      ],
      tunerLink: true,
    },
    {
      title: '4. Check it by ear',
      paragraphs: [
        'Press string 6 at the 5th fret and play it with the open string 5. They should sound like one note. If you hear a slow wobble, they are close but not matched. The wobble stops when they agree.',
        'Do the same for each pair of strings. Use the 5th fret every time except from string 3 to string 2, where you use the 4th fret.',
        'Then strum an E minor chord and a G chord. If they sound settled, you are in tune.',
      ],
    },
    {
      title: '5. Other tunings and the music that uses them',
      paragraphs: [
        'Once standard tuning is easy, these are the tunings you will meet most often. All but open E are reached by loosening strings, which is the safe direction.',
      ],
      table: {
        headers: ['Tuning', 'Strings 6 to 1', 'Where you hear it'],
        rows: [
          ['Half step down', 'E♭  A♭  D♭  G♭  B♭  E♭', 'Blues-rock and hard rock'],
          ['Drop D', 'D  A  D  G  B  E', 'Rock, metal, grunge and folk in D'],
          ['D standard', 'D  G  C  F  A  D', 'Heavier rock and metal'],
          ['DADGAD', 'D  A  D  G  A  D', 'Irish, Scottish and British folk'],
          ['Open G', 'D  G  D  G  B  D', 'Delta blues, slide and Hawaiian slack key'],
          ['Open D', 'D  A  D  F♯  A  D', 'Slide blues and fingerstyle folk'],
          ['Open E', 'E  B  E  G♯  B  E', 'Electric slide'],
        ],
      },
      after: [
        'For drop D, choose Guitar · drop D in the tuner and lower only string 6 until it reads D2.',
        'For the others, choose Chromatic and tune each string to the note in the table. Read the letter before you trust the green dial: in Chromatic it turns green on whichever note is nearest. The tuner writes flats as sharps: E♭ shows as D♯, A♭ as G♯, D♭ as C♯, G♭ as F♯ and B♭ as A♯.',
        'Open E raises three strings. To avoid the extra tension, tune to open D and put a capo on the 2nd fret.',
        'Classical and flamenco guitars use standard tuning. Their nylon strings stretch for days when new, so retune often.',
      ],
      link: { path: '/tuner/guitar?preset=drop-d', label: 'Open the tuner set to drop D' },
    },
    {
      title: '6. If it will not stay in tune',
      paragraphs: [
        'New strings stretch. Tune, pull each string gently away from the fingerboard, and tune again. Repeat two or three times.',
        'Old strings sound dull and will not tune cleanly. Replace them.',
        'A string that pings and jumps while you tune is sticking in its slot at the nut. A shop can ease it.',
        'If the open strings are right but chords sound sour higher up the neck, the guitar needs a setup.',
      ],
      link: {
        path: '/guides/when-does-my-guitar-need-a-setup',
        label: 'Signs that a guitar needs a setup',
      },
    },
  ],
  related: [
    '/tuner/guitar',
    '/guides/how-to-use-the-sattari-live-tuner',
    '/guides/how-to-tune-a-bass-guitar',
    '/guides/how-to-change-acoustic-guitar-strings',
    '/guides/how-to-change-electric-guitar-strings',
    '/guides/how-to-change-classical-guitar-strings',
  ],
};

export const bassTuningGuide = {
  slug: 'how-to-tune-a-bass-guitar',
  title: 'How to tune a bass guitar with four or five strings',
  linkLabel: 'How to tune a bass guitar',
  category: 'Tuning',
  description:
    'Tune a four- or five-string bass step by step: which key to turn, how to read the tuner on low notes, and the drop tunings used in rock and metal.',
  answer:
    'A four-string bass is tuned E, A, D, G from the thickest string to the thinnest. A five-string adds a low B below the E. Tune one string at a time with the tuner below, and give low notes a moment to settle before you adjust.',
  image: images + 'bass-tuning.jpg',
  imageAlt:
    'Standard bass tuning from the thickest string: B0 30.87 Hz on five- and six-string basses, E1 41.20 Hz, A1 55 Hz, D2 73.42 Hz, G2 98 Hz, and C3 130.81 Hz on six-string basses',
  tuner: {
    preset: 'bass',
    presets: ['bass', 'bass-five', 'chromatic'],
    heading: 'Tune your bass here',
    intro:
      'Choose four or five strings and tap a string to hear its note. Then tap Start live tuner, pluck that string and turn its key until the dial turns green.',
  },
  action: { label: 'Open the bass tuner on its own page', path: '/tuner/bass' },
  sections: [
    {
      title: '1. Know your strings',
      table: {
        headers: ['Bass', 'Strings, thickest to thinnest'],
        rows: [
          ['Four-string', 'E1  A1  D2  G2'],
          ['Five-string', 'B0  E1  A1  D2  G2'],
          ['Six-string', 'B0  E1  A1  D2  G2  C3'],
        ],
      },
      after: [
        'These are the same notes as the four lowest guitar strings, one octave lower. Every string is the same distance from the next, so every pair is checked the same way.',
        'The tuner has no six-string setting. For the high C, switch to Chromatic and tune to C3.',
      ],
    },
    {
      title: '2. Turn the tuning keys safely',
      steps: [
        'Follow the string from the nut to its post. Turn only the key on that post.',
        'Bass keys are large and geared. A small movement changes the note, so turn an eighth of a turn at a time.',
        'Pluck, then turn while the note rings. Up in pitch means you are tightening.',
        'Finish going up. If you pass the note, loosen to below it and tighten back up.',
        'If the note is already at or above the target, stop tightening. Check the string and the octave before you go on.',
        'Keep your face back from the strings while you tighten.',
      ],
      photosFirst: true,
      photos: [
        tuningPhoto(
          'bass',
          'trace-the-old-string.webp',
          'Follow each string to its own post. On this bass two keys face each way, so check which one you are holding.'
        ),
      ],
    },
    {
      title: '3. Tune each string with the tuner',
      steps: [
        'Work in a quiet room. An unplugged electric bass is soft, so bring the device close or play through your amp at low volume.',
        'In the tuner above, choose four or five strings. Tap the lowest string, then tap Hear. The note plays until you start the microphone. Headphones help with low notes.',
        'Tap Start live tuner and allow the microphone.',
        'Pluck the open string with a fingertip, where the neck meets the body. Mute the other strings with your other hand.',
        'Wait a moment. A bass note starts a little sharp and then settles. Read the steady part.',
        'Tighten up to the note, then tap the next string on screen and repeat.',
        'Go round all the strings a second time.',
      ],
      photosFirst: true,
      photos: [
        tuningPhoto(
          'bass',
          'pluck-one-string.webp',
          'Pluck with a fingertip where the neck meets the body and let the note ring. Rest your other fingers on the strings you are not tuning.'
        ),
      ],
      tunerLink: true,
    },
    {
      title: '4. A trick for low strings: use the harmonic',
      paragraphs: [
        'Low notes are hard for small microphones. A harmonic gives the tuner the same note one octave higher.',
        'Touch the string lightly, directly over the 12th fret wire, without pressing it down. Pluck near the bridge and lift your finger. A clear, bell-like note rings.',
        'Switch the tuner to Chromatic and tune until it shows the same letter with an octave number one higher: B1 for a low B string, E2 for the E string. Then go back to the bass setting and check the open string.',
      ],
    },
    {
      title: '5. Check it by ear',
      paragraphs: [
        'Press any string at the 5th fret. That note should match the next open string. Play the two together. A slow wobble means they are close, and it stops when they match.',
        'Press straight down behind the fret. Pulling a thick string sideways bends it sharp.',
      ],
    },
    {
      title: '6. Other tunings and the music that uses them',
      table: {
        headers: ['Tuning', 'Low to high', 'Where you hear it'],
        rows: [
          ['Drop D', 'D1  A1  D2  G2', 'Rock and metal with drop-D guitars'],
          ['Half step down', 'E♭1  A♭1  D♭2  G♭2', 'Bands whose guitars tune down a half step'],
          ['D standard', 'D1  G1  C2  F2', 'Heavier rock'],
          ['BEAD', 'B0  E1  A1  D2', 'A four-string strung like the low four of a five-string'],
        ],
      },
      after: [
        'In a band, the bass matches the guitars. If they tune down, so do you.',
        'Use Chromatic for these. The tuner writes flats as sharps, so E♭ shows as D♯ and A♭ as G♯.',
        'Soul, funk, reggae, country, pop and jazz bass are played in standard tuning. So is the upright bass.',
        'Tuning far down makes normal strings floppy. For D standard or BEAD, fit heavier strings and have the bass set up.',
      ],
    },
    {
      title: '7. If it will not stay in tune',
      paragraphs: [
        'New strings settle over the first few hours of playing. Retune as you go.',
        'Old strings sound dull and are hard to tune because the note is unclear. Replace them.',
        'If the note at the 12th fret reads sharp or flat while the open string is in tune, the bass needs a setup.',
      ],
      link: {
        path: '/guides/how-to-change-bass-guitar-strings',
        label: 'Change bass guitar strings, step by step',
      },
    },
  ],
  related: [
    '/tuner/bass',
    '/guides/how-to-use-the-sattari-live-tuner',
    '/guides/how-to-tune-a-guitar',
    '/guides/how-to-choose-a-bass-guitar',
    '/guides/practice-bass-with-isolated-stems',
  ],
};

export const ukuleleTuningGuide = {
  slug: 'how-to-tune-a-ukulele',
  title: 'How to tune a ukulele: high G, low G and baritone',
  linkLabel: 'How to tune a ukulele',
  category: 'Tuning',
  description:
    'Tune a ukulele step by step: G C E A, how to turn the pegs without snapping a string, low-G and baritone tunings, and why new strings keep going flat.',
  answer:
    'A soprano, concert or tenor ukulele is tuned G, C, E, A, starting from the string nearest your face. The G is higher than the C beside it. Tune one string at a time with the tuner below.',
  image: images + 'ukulele-tuning.jpg',
  imageAlt:
    'Standard ukulele tuning from the string nearest your face: G4 392 Hz, C4 261.63 Hz, E4 329.63 Hz, A4 440 Hz, with the G string higher than the C string',
  tuner: {
    preset: 'ukulele',
    string: 1,
    presets: ['ukulele', 'chromatic'],
    heading: 'Tune your ukulele here',
    intro:
      'Tap C to hear the note. Then tap Start live tuner, pluck that string and turn its peg until the dial turns green.',
  },
  action: { label: 'Open the ukulele tuner on its own page', path: '/tuner/ukulele' },
  sections: [
    {
      title: '1. Know your four strings',
      paragraphs: [
        'Hold the ukulele as if to play. The string nearest your face is string 4. The string nearest the floor is string 1. Many people sing the four notes as “My dog has fleas.”',
      ],
      table: {
        headers: ['String', 'Note', 'Good to know'],
        rows: [
          ['4 (nearest your face)', 'G4', 'Higher than the C next to it'],
          ['3', 'C4', 'Middle C. The lowest note of the four'],
          ['2', 'E4', 'Same as string 3 at the 4th fret'],
          ['1 (nearest the floor)', 'A4', 'Same as string 2 at the 5th fret'],
        ],
      },
    },
    {
      title: '2. Turn the pegs safely',
      steps: [
        'Follow the string from the nut to its post, and turn only that peg.',
        'Pluck, then turn a little while the note rings. With geared pegs, whose buttons stick out to the sides, go about a quarter turn at a time. With friction pegs, whose buttons point straight back, move only a few millimeters at a time.',
        'Finish going up. If the note is too high, loosen to below it and tighten back up.',
        'Check the octave on the G string. A high-G string tuned to the lower G will be very slack. A low-G string should never be tightened up to the high G.',
        'If a peg turns back by itself, it is a friction peg. Tighten the small screw in the end of its button a little.',
      ],
      photosFirst: true,
      photos: [
        tuningPhoto(
          'ukulele',
          'follow-the-string.webp',
          'Four strings, four posts. Trace the string you are tuning across the nut to find its peg.'
        ),
      ],
    },
    {
      title: '3. Tune each string with the tuner',
      steps: [
        'In the tuner above, C is already selected. Tap Hear C4 and listen, then stop the sound.',
        'Tap Start live tuner and allow the microphone.',
        'Pluck the open third string with your thumb. Touch the other strings lightly to keep them quiet.',
        'Turn the peg until the tuner reads C4 and the dial turns green.',
        'Tap E and tune string 2. Tap A and tune string 1. Tap G and tune string 4.',
        'Strum all four strings, then go round them again. The strings give a little each time.',
      ],
      photosFirst: true,
      photos: [
        tuningPhoto(
          'ukulele',
          'pluck-at-the-soundhole.webp',
          'Pluck one string at a time over the soundhole and let it ring while you read the tuner.'
        ),
      ],
      tunerLink: true,
    },
    {
      title: '4. Check it by ear',
      paragraphs: [
        'Press string 3 at the 4th fret. It should match the open string 2. Press string 2 at the 5th fret. It should match the open string 1.',
        'For the high G, press string 2 at the 3rd fret. It should match the open string 4 exactly.',
        'Then strum a C chord. If it rings clearly, you are in tune.',
      ],
    },
    {
      title: '5. Low G, baritone and other tunings',
      table: {
        headers: ['Tuning', 'Strings 4 to 1', 'Where you hear it'],
        rows: [
          ['Standard, high G', 'G4  C4  E4  A4', 'Hawaiian strumming and most songbooks'],
          ['Low G', 'G3  C4  E4  A4', 'Fingerstyle, jazz and solo arrangements'],
          ['Baritone', 'D3  G3  B3  E4', 'Baritone ukulele. Like guitar strings 4 to 1'],
          ['D tuning', 'A4  D4  F♯4  B4', 'Older soprano method books'],
          ['Slack key, open C', 'G4  C4  E4  G4', 'Hawaiian slack key'],
        ],
      },
      after: [
        'Low G needs its own fourth string. Do not get there by loosening a high-G string.',
        'For any of these, switch the tuner to Chromatic and tune each string to the note and octave in the table.',
      ],
    },
    {
      title: '6. If it keeps going flat',
      paragraphs: [
        'That is normal with new strings. They can drop a semitone in minutes for the first day or two, and take about a week to settle.',
        'To speed it up, tune, press each string gently away from the fingerboard along its length, and tune again.',
        'Tune in the room where you will play. Heat and cold move the strings within minutes.',
        'If one string still drops after two weeks, check its knot at the bridge and its peg.',
      ],
      link: {
        path: '/guides/how-to-change-ukulele-strings',
        label: 'How to restring a ukulele',
      },
    },
  ],
  related: [
    '/tuner/ukulele',
    '/guides/how-to-use-the-sattari-live-tuner',
    '/guides/how-to-change-ukulele-strings',
    '/guides/how-to-tune-a-guitar',
    '/guides/how-to-tune-an-instrument',
  ],
};

export const frettedTuningGuides = [
  liveTunerGuide,
  guitarTuningGuide,
  bassTuningGuide,
  ukuleleTuningGuide,
];
