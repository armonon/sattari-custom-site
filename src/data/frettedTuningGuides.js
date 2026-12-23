// Tuning articles for the live tuner and for guitar, bass and ukulele.
// Tool claims here must match src/labs/keybpm/InstrumentTuner.jsx and instrumentTheory.js.
const liveTuner = '/studio/keybpm#live-tuner';

export const liveTunerGuide = {
  slug: 'how-to-use-the-sattari-live-tuner',
  title: 'How to use the Sattari live instrument tuner',
  linkLabel: 'Meet the Sattari live instrument tuner',
  category: 'Tuning',
  description:
    'A walkthrough of Sattari’s free browser tuner: hear a reference note, measure your string with the microphone, read the cents meter and change concert pitch.',
  answer:
    'The Sattari live tuner is a free tuner that runs in your browser. Choose your instrument, tap a string to hear the note it should make, or start the microphone and play that string to see how many cents flat or sharp you are. Nothing is installed, and microphone audio stays on your device.',
  image: '/images/guides/tuning/live-tuner.jpg',
  imageAlt:
    'The Sattari guitar tuner with the microphone on: target A2, detected pitch A2 at 109.9 Hz, the needle centered and the message In tune, −2 cents',
  imageWidth: 1148,
  imageHeight: 878,
  action: { label: 'Open the live instrument tuner', path: liveTuner },
  sections: [
    {
      title: 'What the live tuner does',
      paragraphs: [
        'The tuner gives you two ways to work. The first is a reference tone: tap an open string on screen and the tuner plays that pitch until you stop it, so you can match your string to it by ear. The second is a measurement: start the microphone, play one string, and the tuner names the note it hears and shows the distance from your target in cents.',
        'You can use either one alone or go back and forth. Many players match the reference by ear first and then switch the microphone on to check. Doing it in that order trains your ear, and the meter tells you how close your ear got.',
        'It has presets for guitar in standard tuning and drop D, four-string and five-string bass, violin, viola, cello and high-G ukulele. A chromatic mode follows any single note from 25 to 2,000 Hz, which covers other tunings and other instruments such as oud, tar, setar and mandolin.',
      ],
    },
    {
      title: 'Tune one string, start to finish',
      steps: [
        'Open the tuner and choose your instrument under Instrument. The open strings appear as buttons with their note names and frequencies.',
        'Tap the string you want to tune. The tuner plays that note and marks it as the target. Tap Stop reference sound when you have heard enough.',
        'Select Start live tuner and allow the microphone when your browser asks. The reference tone stops so the microphone hears only your instrument.',
        'Play that one open string and let it ring. Mute the other strings with your hand.',
        'Read the message under the meter. Flat means the string is too low, so tighten it. Sharp means it is too high, so loosen it. The meter turns to In tune when you are within 5 cents of the target.',
        'If the string was sharp, loosen it to a little below the note and tighten back up to it. A string that arrives at pitch while being tightened holds better.',
        'Tap the next string on screen and repeat. When every string is done, go round them all once more.',
      ],
      link: { path: liveTuner, label: 'Open the tuner and try it on one string' },
    },
    {
      title: 'How to read the meter',
      paragraphs: [
        'A cent is one hundredth of a semitone. The meter runs from 50 cents flat on the left to 50 cents sharp on the right, which is halfway to the neighboring note in either direction. The number beside the message is your distance from the target, such as −12 cents.',
        'The large note name is the nearest note to what the microphone hears, with its frequency in hertz. When that name is not the note you are aiming for, fix the name first and the needle second.',
        'If you are three semitones or more from the string you selected, the tuner says which note it heard and asks you to check the string and octave. This usually means you plucked a different string from the one selected on screen, or the string is far from pitch. It protects you from winding a string toward the wrong note.',
        'A plucked note starts slightly sharp and settles within a moment. Read the middle of the note, after the attack. On a bowed instrument, use a slow, even stroke with no vibrato. When a note fades, the last reading stays on screen for about a second so you have time to look up from the instrument.',
      ],
    },
    {
      title: 'Presets and chromatic mode',
      table: {
        headers: ['Preset', 'Open strings', 'Dedicated page'],
        rows: [
          ['Guitar · standard', 'E2  A2  D3  G3  B3  E4', 'Guitar tuner'],
          ['Guitar · drop D', 'D2  A2  D3  G3  B3  E4', 'Guitar tuner'],
          ['Bass · four strings', 'E1  A1  D2  G2', 'Bass tuner'],
          ['Bass · five strings', 'B0  E1  A1  D2  G2', 'Bass tuner'],
          ['Violin', 'G3  D4  A4  E5', 'Violin tuner'],
          ['Viola', 'C3  G3  D4  A4', 'Viola tuner'],
          ['Cello', 'C2  G2  D3  A3', 'Cello tuner'],
          ['Ukulele · high G', 'G4  C4  E4  A4', 'Ukulele tuner'],
          ['Chromatic · any single note', 'Follows the nearest note', 'Every tuner page'],
        ],
      },
      after: [
        'Use Chromatic for anything that is not in the list: an open tuning on guitar, a low-G or baritone ukulele, a mandolin, an oud or a Persian tar. In chromatic mode there is no target string. The tuner shows the nearest note and how far you are from it, so you need to know which note and octave you want before you start.',
        'The tuner follows one note at a time. It cannot sort out a strummed chord or two strings ringing together, so mute the strings you are not tuning.',
      ],
    },
    {
      title: 'Change concert pitch only when you mean to',
      paragraphs: [
        'Concert A sets the frequency of the A above middle C, and every other note moves with it. It is 440 Hz unless you change it. Leave it there for playing with recordings, backing tracks, keyboards and most other musicians.',
        'The menu also offers 441, 442 and 443 Hz for ensembles and pianos tuned a little higher, and 432 Hz for players who choose that pitch. If your teacher, orchestra or band names a number, select it before you tune so the reference tone and the meter both use it.',
        'An instrument tuned to one reference will sound out of tune against an instrument tuned to another, even though each is in tune with itself. If everything you play sounds slightly off against a recording, check this setting first.',
      ],
    },
    {
      title: 'Scales to play after you tune',
      paragraphs: [
        'Below the tuner is a scale panel. Choose a root note, a scale type and a starting octave, then play the whole scale or tap single notes. The scale types are major, natural minor, major pentatonic, minor pentatonic, minor blues, Dorian and Mixolydian.',
        'Playing a slow scale against these reference notes is a useful second check. Open strings can be in tune while fretted or stopped notes are not, and a scale shows you where that happens.',
        'On the Key & BPM page, the tuner sits beside a song analyzer. After the analyzer estimates the key of a song, you can load that key into the scale panel and practice the notes the song uses.',
      ],
      link: { path: '/studio/keybpm', label: 'Find a song’s key and tempo on the same page' },
    },
    {
      title: 'When the reading jumps or nothing registers',
      paragraphs: [
        'No reading at all usually means the browser does not have microphone permission, or a different input device is selected in your system settings. Allow the microphone for this site and start the tuner again.',
        'A reading that jumps between notes means the microphone is hearing more than one pitch. Move to a quieter room, bring the device closer to the instrument, mute the other strings and play one clear note at normal strength.',
        'Very low notes are the hardest for a phone or laptop microphone. On a bass or cello, pluck or bow firmly but not hard, let the note sustain, and bring the device close to the instrument. If the open string will not settle, switch to Chromatic and tune the harmonic at the twelfth fret or the middle of the string, which sounds the same note one octave higher.',
        'If you cannot hear the reference tone, check your media volume and whether sound is going to a Bluetooth device. The tuner also has an alternate player for the reference note under “Can’t hear the reference?”.',
      ],
    },
    {
      title: 'What a tuner cannot fix',
      paragraphs: [
        'A tuner sets the open strings. It does not correct notes that play out of tune higher up the neck, strings that will not hold pitch, slipping pegs or a bridge that has moved. Those are setup and repair questions.',
        'Old strings are a common reason an instrument will not tune cleanly. If the needle wanders on a steady note, or the open string and its octave disagree, the string may be worn out.',
      ],
      link: {
        path: '/services/string-replacement-woodland-hills',
        label: 'Ask about string replacement in Woodland Hills',
      },
    },
  ],
  related: [
    '/tuner/guitar',
    '/tuner/bass',
    '/tuner/violin',
    '/tuner/viola',
    '/tuner/cello',
    '/tuner/ukulele',
    '/guides/how-to-tune-an-instrument',
    '/guides/find-song-key-and-bpm',
  ],
};

export const guitarTuningGuide = {
  slug: 'how-to-tune-a-guitar',
  title: 'How to tune a guitar: standard, drop D and open tunings',
  linkLabel: 'How to tune a guitar in any style',
  category: 'Tuning',
  description:
    'Tune a guitar with a tuner, by ear or with harmonics. Covers standard, drop D, half-step-down, DADGAD and open tunings, and the styles of music that use each.',
  answer:
    'Standard guitar tuning is E2, A2, D3, G3, B3 and E4 from the thickest string to the thinnest. Tune each open string up to its note with a tuner, one string at a time, then go round all six again. Rock, blues, folk and slide players also use lowered and open tunings, which are reached by loosening particular strings from standard.',
  image: '/images/guides/tuning/guitar-tunings.jpg',
  imageAlt:
    'Chart of eight guitar tunings from string 6 to string 1: standard, half step down, drop D, D standard, DADGAD, open G, open D and open E, with the notes that differ from standard highlighted',
  action: { label: 'Open the online guitar tuner', path: '/tuner/guitar' },
  sections: [
    {
      title: 'Standard tuning and what the numbers mean',
      paragraphs: [
        'Strings are numbered from the thinnest. String 1 is the high E nearest the floor when you play, and string 6 is the low E nearest your face. Tuning charts usually list them the other way, from string 6 to string 1, which is why standard tuning is written E A D G B E.',
        'The number after each note is its octave. The two E strings are two octaves apart: E2 and E4. Frequencies below assume the A above middle C is 440 Hz.',
      ],
      table: {
        headers: ['String', 'Note', 'Frequency', 'Same pitch as'],
        rows: [
          ['6 (thickest)', 'E2', '82.41 Hz', 'The lowest note in standard tuning'],
          ['5', 'A2', '110.00 Hz', 'String 6 at the 5th fret'],
          ['4', 'D3', '146.83 Hz', 'String 5 at the 5th fret'],
          ['3', 'G3', '196.00 Hz', 'String 4 at the 5th fret'],
          ['2', 'B3', '246.94 Hz', 'String 3 at the 4th fret'],
          ['1 (thinnest)', 'E4', '329.63 Hz', 'String 2 at the 5th fret'],
        ],
      },
      after: [
        'The strings are a fourth apart except for G to B, which is a major third. That one narrower gap is why the fret for comparing strings changes from the fifth to the fourth between strings 3 and 2.',
      ],
    },
    {
      title: 'Tune with the Sattari guitar tuner',
      steps: [
        'Open the guitar tuner. Guitar · standard is selected, and the six open strings appear as buttons.',
        'Tap Low E to hear the sixth string’s pitch. Hum it, then pluck your own sixth string and decide whether yours is lower or higher.',
        'Select Start live tuner, allow the microphone and pluck the open sixth string once at normal strength. Rest your palm on the other five strings.',
        'Turn the tuning key while the note rings. Tighten if the tuner reads flat. If it reads sharp, loosen to just below E and come back up.',
        'Tap A on screen and tune string 5. Continue through D, G, B and High E, selecting each string before you pluck it.',
        'Go round all six a second time. Raising one string adds tension to the neck and lets the others sink a little, especially with new strings or a floating bridge.',
        'Strum an E minor chord and a G chord. If both sound settled, you are done.',
      ],
      link: { path: '/tuner/guitar', label: 'Tune each string with the guitar tuner' },
    },
    {
      title: 'Tune by ear from one string',
      paragraphs: [
        'Get one string right from a reference, such as the tuner’s Low E tone, and tune the others from it. Press string 6 at the fifth fret. That note is A, and the open fifth string should match it. Play the two together and turn the fifth string’s key until they agree.',
        'Use the fifth fret again from string 5 to string 4 and from string 4 to string 3. From string 3 to string 2 use the fourth fret. From string 2 to string 1 go back to the fifth.',
        'Listen for the pulse. Two notes that are nearly the same produce a slow wobble in loudness. The wobble slows as they get closer and disappears when they match. Tune until it stops.',
        'This method passes any error along from string to string, so finish by checking the two E strings against each other. They should sound like the same note two octaves apart.',
      ],
    },
    {
      title: 'Check with harmonics',
      paragraphs: [
        'Touch string 6 lightly, directly over the fifth fret wire, without pressing it down. Pluck and lift your finger. The bell-like note that rings is a harmonic. Do the same over the seventh fret of string 5. The two harmonics are the same E, and because they keep ringing after you let go, you can turn the tuning key while listening to both.',
        'The same pairing works for strings 5 and 4 and for strings 4 and 3. It does not work across strings 3 and 2. For the B string, compare the seventh-fret harmonic on string 6 with the open second string. For the high E, compare the fifth-fret harmonic on string 6 with the open first string.',
        'Harmonics are easy to hear but very slightly different from the notes a tuner asks for. The seventh-fret harmonic is about 2 cents higher than the equal-tempered note, so a guitar tuned by harmonics alone ends up with some strings a few cents off. Use harmonics to get close and to hear the pulse clearly, then confirm with the tuner.',
      ],
    },
    {
      title: 'Lowered tunings for rock, blues and metal',
      paragraphs: [
        'These tunings keep the same shapes under your fingers, or change only the lowest string. All of them are reached by loosening, which is safe for the strings and the neck.',
      ],
      table: {
        headers: ['Tuning', 'Strings 6 to 1', 'Where you hear it'],
        rows: [
          [
            'Half step down',
            'E♭2  A♭2  D♭3  G♭3  B♭3  E♭4',
            'Blues-rock and hard rock. Easier string bends and a lower range for singers',
          ],
          [
            'Drop D',
            'D2  A2  D3  G3  B3  E4',
            'Rock, metal and grunge power chords with one finger. Also folk and classical pieces in D',
          ],
          [
            'D standard',
            'D2  G2  C3  F3  A3  D4',
            'Heavier rock and metal. Every string a whole step below standard',
          ],
          [
            'Drop C',
            'C2  G2  C3  F3  A3  D4',
            'Modern metal. D standard with the sixth string lowered again',
          ],
        ],
      },
      after: [
        'For drop D, choose Guitar · drop D in the tuner and lower only the sixth string until it reads D2. Check it against the open fourth string: the two Ds should sound an octave apart with no wobble.',
        'For the others, switch to Chromatic. Lower each string until the tuner shows the note you want, and check the octave number as well as the letter. The tuner names black-key notes with sharps, so E♭ appears as D♯, A♭ as G♯, D♭ as C♯, G♭ as F♯ and B♭ as A♯.',
        'Strings feel slacker when tuned down and can buzz against the frets. A guitar kept in D standard or lower usually wants heavier strings and a setup to suit them.',
      ],
      link: { path: '/tuner/guitar?preset=drop-d', label: 'Open the tuner set to drop D' },
    },
    {
      title: 'Open tunings for slide, blues and folk',
      paragraphs: [
        'In an open tuning the six open strings form a chord. Laying one finger or a slide straight across any fret gives the same chord higher up, which is why these tunings are the basis of slide guitar.',
      ],
      table: {
        headers: ['Tuning', 'Strings 6 to 1', 'Where you hear it'],
        rows: [
          [
            'Open G',
            'D2  G2  D3  G3  B3  D4',
            'Delta blues, slide and rock rhythm playing. Known as taro patch in Hawaiian slack key',
          ],
          ['Open D', 'D2  A2  D3  F♯3  A3  D4', 'Slide blues and fingerstyle folk'],
          [
            'Open E',
            'E2  B2  E3  G♯3  B3  E4',
            'Electric slide. The same shape as open D, a whole step higher',
          ],
          [
            'DADGAD',
            'D2  A2  D3  G3  A3  D4',
            'Irish, Scottish and British folk accompaniment and fingerstyle',
          ],
          [
            'Open C',
            'C2  G2  C3  G3  C4  E4',
            'Fingerstyle acoustic pieces with a deep low string',
          ],
        ],
      },
      after: [
        'Open G, open D and DADGAD only lower strings from standard. Open E raises strings 5, 4 and 3, and open C raises string 2, which adds tension. Many players tune to open D and put a capo at the second fret to get open E without tightening anything.',
        'DADGAD is not a major or minor chord. It leaves out the third, so the open strings sound neither happy nor sad, and that ambiguity suits modal folk melodies.',
        'Use Chromatic for all of these. Tune the strings that change, then recheck the ones that did not, because the change in tension moves them too.',
      ],
    },
    {
      title: 'Classical, flamenco and twelve-string guitars',
      paragraphs: [
        'Classical and flamenco guitars use standard tuning on nylon strings. New nylon stretches for days, so expect to retune often after a string change. Some pieces ask for the sixth string lowered to D, and some Renaissance lute transcriptions lower the third string to F♯.',
        'Flamenco players change key with a capo, called a cejilla, more often than by retuning. Tune the open strings first, fit the capo close behind the fret, then check again. A capo can pull strings slightly sharp.',
        'A twelve-string guitar has six pairs. The two highest pairs are unisons. The four lower pairs each have a thin string tuned an octave above its partner. Tune one string of a pair at a time while muting the other with a fingertip, and expect the tuner to show the octave string one octave number higher. Some players keep a twelve-string a half or whole step below standard to reduce the tension on the neck.',
      ],
    },
    {
      title: 'When the open strings are right but chords sound wrong',
      paragraphs: [
        'Check the twelfth fret. The note fretted there should be the same as the open string, one octave up. In the tuner, select the string, play the fretted twelfth-fret note and see whether it reads sharp or flat. A clear difference means the intonation needs adjusting at the bridge, which is part of a setup.',
        'A string that pings and jumps in pitch while you tune is sticking in its nut slot. A string that keeps going flat may have too few wraps on the post or may still be stretching. On a guitar with a floating tremolo, each string you tune moves the bridge and shifts the others, so several passes are normal.',
        'Pressing too hard, or fretting far behind the fret, bends notes sharp. If chords sound sour only when you play them, check your hand before the guitar.',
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
    '/services/guitar-setup-los-angeles',
  ],
};

export const bassTuningGuide = {
  slug: 'how-to-tune-a-bass-guitar',
  title: 'How to tune a bass guitar: 4-string, 5-string and drop D',
  linkLabel: 'How to tune a bass guitar',
  category: 'Tuning',
  description:
    'Tune a four-, five- or six-string bass with a tuner, harmonics or the fifth fret. Includes drop D, lowered tunings for heavy music and upright bass tuning.',
  answer:
    'A four-string bass is tuned E1, A1, D2 and G2 from the thickest string to the thinnest, one octave below the four lowest guitar strings. A five-string adds a low B0 below the E. Tune each open string up to pitch with a tuner, letting the note ring past the first attack before you read it.',
  image: '/images/guides/tuning/bass-tuning.jpg',
  imageAlt:
    'Standard bass tuning from the thickest string: B0 30.87 Hz on five- and six-string basses, E1 41.20 Hz, A1 55 Hz, D2 73.42 Hz, G2 98 Hz, and C3 130.81 Hz on six-string basses',
  action: { label: 'Open the online bass tuner', path: '/tuner/bass' },
  sections: [
    {
      title: 'Standard bass tunings',
      paragraphs: [
        'Every pair of neighboring strings on a standard bass is a fourth apart. There is no odd interval like the guitar’s G to B, so the same fret works for every comparison. Frequencies assume A4 is 440 Hz.',
      ],
      table: {
        headers: ['Bass', 'Open strings, low to high', 'Frequencies (Hz)'],
        rows: [
          ['Four-string', 'E1  A1  D2  G2', '41.20 · 55.00 · 73.42 · 98.00'],
          ['Five-string, low B', 'B0  E1  A1  D2  G2', '30.87 · 41.20 · 55.00 · 73.42 · 98.00'],
          ['Five-string, high C', 'E1  A1  D2  G2  C3', '41.20 · 55.00 · 73.42 · 98.00 · 130.81'],
          [
            'Six-string',
            'B0  E1  A1  D2  G2  C3',
            '30.87 · 41.20 · 55.00 · 73.42 · 98.00 · 130.81',
          ],
        ],
      },
      after: [
        'The low B on a five-string sits a fourth below the E. It gives five extra low notes and lets you play in keys such as D and E♭ without shifting up the neck, which is one reason five-string basses are common in gospel, modern country, R&B and metal.',
      ],
    },
    {
      title: 'Tune with the Sattari bass tuner',
      steps: [
        'Open the bass tuner and choose Bass · four strings or Bass · five strings under Tuning.',
        'Tap the lowest string on screen to hear its pitch. On small speakers a note this low is mostly overtones, so use headphones if you want to match it by ear.',
        'Select Start live tuner and bring the device close to the bass. An unplugged electric bass is quiet, so a silent room helps. You can also tune through your amplifier at a low volume.',
        'Pluck the open string with a fingertip over the end of the neck, at normal strength. Mute the other strings with your fretting hand.',
        'Wait a moment before reading. A bass string starts sharp and takes longer than a guitar string to settle. Tune to the steady part of the note.',
        'Tighten up to the note. If you pass it, loosen to below and approach again. Then select the next string on screen and repeat.',
        'Go round all the strings again. Bass strings carry a lot of tension, and each change moves the neck slightly.',
      ],
      link: { path: '/tuner/bass', label: 'Tune each string with the bass tuner' },
    },
    {
      title: 'Use harmonics when the low strings are hard to hear',
      paragraphs: [
        'Low open strings are difficult to judge by ear and difficult for small microphones. Harmonics move the comparison up into a range that is easier for both. Touch a string lightly over the fret wire, pluck near the bridge and lift your finger to let the harmonic ring.',
        'The harmonic over the fifth fret of one string and the harmonic over the seventh fret of the next higher string are the same note. Play the pair on E and A, let both ring, and turn the A string’s key until the pulsing between them stops. Repeat for A and D, then D and G, and for B and E on a five-string.',
        'To help the tuner with a low B or E, switch to Chromatic and play the harmonic over the twelfth fret. It sounds exactly one octave above the open string, so tune until the tuner shows the same letter with an octave number one higher: B1 for the B string, E2 for the E string. Then return to the bass preset and confirm on the open string.',
        'Seventh-fret harmonics are about 2 cents wide of the notes a tuner uses. Across four strings the difference is small, but check the final result with the tuner if you are playing with keyboards or recordings.',
      ],
    },
    {
      title: 'Tune by ear with the fifth fret',
      paragraphs: [
        'Tune one string to a reference, then press it at the fifth fret. That note should match the next open string. On a bass this works for every pair: E to A, A to D, D to G, and B to E on a five-string.',
        'Play the fretted note and the open string together and listen for the slow wobble between them. Raise the open string until the wobble stops. Press straight down behind the fret, because pulling a thick string sideways bends it sharp and throws the comparison off.',
      ],
    },
    {
      title: 'Lowered tunings and the music that uses them',
      table: {
        headers: ['Tuning', 'Open strings, low to high', 'Where you hear it'],
        rows: [
          [
            'Drop D',
            'D1  A1  D2  G2',
            'Rock and metal with drop-D guitars. Only the E string changes',
          ],
          ['Half step down', 'E♭1  A♭1  D♭2  G♭2', 'Bands whose guitars tune down a half step'],
          ['D standard', 'D1  G1  C2  F2', 'Heavier rock. Every string a whole step down'],
          ['Drop C', 'C1  G1  C2  F2', 'Modern metal alongside drop-C guitars'],
          [
            'BEAD',
            'B0  E1  A1  D2',
            'The lower four strings of a five-string, fitted to a four-string bass',
          ],
        ],
      },
      after: [
        'The rule in a band is simple: the bass matches the guitars. If the guitarist tunes down a half step or to drop D, do the same so that open strings and familiar positions still line up.',
        'For these tunings, switch to Chromatic and tune each string to the note and octave in the table. The tuner writes E♭ as D♯, A♭ as G♯, D♭ as C♯ and G♭ as F♯. Drop D lowers the E string by a whole step to D1, about 36.7 Hz. Check it against the open D string, which should sound exactly one octave higher.',
        'Standard strings become loose and indistinct when tuned far down. Drop C and BEAD usually call for heavier strings, and BEAD on a four-string needs wider nut slots. Ask for a setup when you change tuning for good.',
      ],
    },
    {
      title: 'Styles that stay in standard',
      paragraphs: [
        'Most bass playing is in standard tuning. Soul, funk, reggae, country, pop and jazz bass lines are built on E A D G, and the differences in sound come from strings, touch and where on the string you pluck, not from the tuning.',
        'The upright bass in jazz, bluegrass and orchestras is tuned to the same four notes, E1 A1 D2 G2. It is the only member of the violin family tuned in fourths. Orchestral players sometimes use a fifth string or an extension that reaches down to a low C or B, and solo repertoire uses strings made for a tuning one whole step higher, F♯1 B1 E2 A2.',
        'On an upright, tune with harmonics or a bowed open string. A bowed note is steadier than a plucked one and gives the tuner more to follow.',
      ],
    },
    {
      title: 'Keeping a bass in tune',
      paragraphs: [
        'New bass strings stretch less than guitar strings but still settle over the first few hours of playing. Old ones lose their upper harmonics, sound dull and become harder to tune because the pitch is less defined.',
        'Check the note at the twelfth fret against the open string. If the fretted octave reads sharp or flat while the open string is in tune, the intonation needs adjusting at the bridge saddles.',
        'A neck moves with the seasons. If the strings sit noticeably higher or lower than they did a few months ago, or the bass will not stay in tune from one day to the next, have the setup checked.',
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
    '/services/guitar-setup-los-angeles',
  ],
};

export const ukuleleTuningGuide = {
  slug: 'how-to-tune-a-ukulele',
  title: 'How to tune a ukulele: high G, low G and baritone',
  linkLabel: 'How to tune a ukulele',
  category: 'Tuning',
  description:
    'Tune a soprano, concert, tenor or baritone ukulele. Learn standard G C E A, low-G and D tunings, how to tune by ear, and why new strings keep going flat.',
  answer:
    'A soprano, concert or tenor ukulele is tuned G4, C4, E4 and A4, starting from the string nearest your face. The G is higher than the C beside it. A baritone ukulele is tuned D3, G3, B3 and E4, like the four thinnest strings of a guitar. Tune each string up to its note and expect new strings to need retuning for several days.',
  image: '/images/guides/tuning/ukulele-tuning.jpg',
  imageAlt:
    'Standard ukulele tuning from the string nearest your face: G4 392 Hz, C4 261.63 Hz, E4 329.63 Hz, A4 440 Hz, with the G string higher than the C string',
  action: { label: 'Open the online ukulele tuner', path: '/tuner/ukulele' },
  sections: [
    {
      title: 'Standard tuning and the high G',
      paragraphs: [
        'Hold the ukulele in playing position. The string nearest your face is string 4, and the string nearest the floor is string 1. In standard tuning they are G, C, E and A, often sung to the phrase “My dog has fleas.”',
        'The surprise is string 4. It is tuned to the G above middle C, so it is higher than strings 3 and 2. This is called reentrant tuning. It keeps all four notes within one octave, which gives the ukulele its close, bright strum.',
      ],
      table: {
        headers: ['String', 'Note', 'Frequency', 'How it relates'],
        rows: [
          ['4 (nearest your face)', 'G4', '392.00 Hz', 'String 2 at the 3rd fret'],
          ['3', 'C4', '261.63 Hz', 'Middle C, the lowest of the four'],
          ['2', 'E4', '329.63 Hz', 'String 3 at the 4th fret'],
          ['1 (nearest the floor)', 'A4', '440.00 Hz', 'String 2 at the 5th fret'],
        ],
      },
    },
    {
      title: 'Tune with the Sattari ukulele tuner',
      steps: [
        'Open the ukulele tuner. Ukulele · high G is selected, with G, C, E and A as buttons.',
        'Tap C to hear middle C. Starting with the lowest string makes the others easier to place.',
        'Select Start live tuner, allow the microphone and pluck the open third string with your thumb. Touch the other strings lightly to keep them quiet.',
        'Turn the peg until the tuner reads C4 and the meter shows In tune. Tighten up to the note. If you go past it, loosen and come back up.',
        'Select E and tune string 2. Select A and tune string 1. Select G and tune string 4.',
        'Check the G carefully. If the tuner says it heard a note far from G4 and asks you to check the octave, the string is probably an octave low. A string made for high G will be very slack at the lower G.',
        'Strum all four open strings, then a C chord. Go round the strings again, because nylon and fluorocarbon strings give a little each time you tune.',
      ],
      link: { path: '/tuner/ukulele', label: 'Tune each string with the ukulele tuner' },
    },
    {
      title: 'Tune by ear from the C string',
      paragraphs: [
        'Tune string 3 to a reference C. Press it at the fourth fret: that note is E, and the open second string should match it. Press string 2 at the fifth fret for A, and match the open first string to it.',
        'For the high G, press string 2 at the third fret. That note is the G you want on the open fourth string, at the same pitch, not an octave apart.',
        'When two notes are almost the same you will hear a slow pulse between them. Turn the peg until the pulse stops.',
      ],
    },
    {
      title: 'Low G, baritone and D tuning',
      table: {
        headers: ['Tuning', 'Strings 4 to 1', 'Where you hear it'],
        rows: [
          [
            'Standard, high G',
            'G4  C4  E4  A4',
            'Soprano, concert and tenor. Hawaiian strumming and most songbooks',
          ],
          [
            'Low G',
            'G3  C4  E4  A4',
            'Tenor and concert. Fingerstyle, jazz chord melody and fuller solo arrangements',
          ],
          [
            'Baritone',
            'D3  G3  B3  E4',
            'Baritone ukulele. The same notes as guitar strings 4 to 1',
          ],
          [
            'D tuning',
            'A4  D4  F♯4  B4',
            'Older soprano method books and some school programs. A whole step above standard',
          ],
        ],
      },
      after: [
        'Low G needs a different fourth string, either wound or a thick plain one. Do not try to reach low G by loosening a high-G string, and do not tighten a low-G string up to the high G. The other three strings are the same in both sets.',
        'Low G adds five notes below middle C, which helps melodies and bass lines. High G keeps the traditional sound and makes possible the harp-like style called campanella, where each note of a run is played on a different string and left to ring.',
        'A baritone uses the same chord shapes as the smaller sizes, but each shape sounds a fourth lower. The shape that gives C on a soprano gives G on a baritone.',
        'In Hawaiian slack key playing, strings are loosened to form an open chord. One common ukulele version lowers string 1 from A to G, giving G C E G, an open C chord.',
        'For low G, baritone, D tuning and slack key, switch the tuner to Chromatic and tune each string to the note and octave in the table.',
      ],
    },
    {
      title: 'Why a ukulele goes out of tune so quickly',
      paragraphs: [
        'New ukulele strings stretch far more than steel strings. A fresh set can drop by a semitone or more within minutes for the first day or two, and may take a week of playing to hold. That is normal and does not mean the pegs are slipping.',
        'Speed it up by tuning to pitch, pressing each string gently away from the fingerboard along its length, and tuning again. Repeat two or three times, and retune before every session.',
        'If one string still drops after a couple of weeks, look at the bridge knot and at the peg. Friction pegs, the kind that stick straight out behind the headstock, have a small screw in the end of the button. If the peg turns back by itself, tighten that screw a little. Geared pegs rarely slip.',
        'Temperature changes move the strings as well. A ukulele taken from an air-conditioned room into the sun will go sharp or flat within minutes, so tune it where you are going to play.',
      ],
      link: {
        path: '/guides/how-to-change-ukulele-strings',
        label: 'How to restring a ukulele',
      },
    },
    {
      title: 'When chords still sound off',
      paragraphs: [
        'Play the note at the twelfth fret of each string with the tuner in Chromatic. It should be the same letter as the open string, one octave higher. If it reads clearly sharp on every string, the strings may be sitting too high, or the instrument has an intonation problem that a repairer should look at.',
        'A single string that plays out of tune up the neck while the others are fine is often a faulty string. Replace it before blaming the instrument.',
        'Small ukuleles are sensitive to finger pressure. Squeezing a chord hard pulls every note sharp. Press only as much as you need for a clear sound.',
      ],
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
