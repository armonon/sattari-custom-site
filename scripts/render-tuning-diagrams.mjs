// Draws the open-string diagrams used by the tuning guides.
// Run: node scripts/render-tuning-diagrams.mjs
// Frequencies are equal temperament at A4 = 440 Hz, computed from the note names.
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import sharp from 'sharp';

const out = resolve(process.cwd(), 'public/images/guides/tuning');
const W = 1280;
const H = 800;
const sans = "font-family='Helvetica Neue, Helvetica, Arial, sans-serif'";
const mono = "font-family='Menlo, DejaVu Sans Mono, monospace'";
const steps = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function parse(note) {
  const [, letter, accidental, octave] = /^([A-G])([♯♭]?)(\d)$/.exec(note);
  const midi =
    12 * (Number(octave) + 1) +
    steps[letter] +
    (accidental === '♯' ? 1 : accidental === '♭' ? -1 : 0);
  return { name: letter + accidental, octave, midi, hz: 440 * 2 ** ((midi - 69) / 12) };
}
const esc = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const frame = (
  title,
  subtitle,
  body
) => `<svg xmlns='http://www.w3.org/2000/svg' width='${W}' height='${H}'>
<rect width='${W}' height='${H}' fill='#100f0e'/>
<text x='96' y='112' ${mono} font-size='20' letter-spacing='6' fill='#8f887a'>${esc(title.toUpperCase())}</text>
<text x='96' y='160' ${mono} font-size='15' letter-spacing='4' fill='#8f887a'>${esc(subtitle.toUpperCase())}</text>
${body}</svg>`;

const symbols = "font-family='Apple Symbols, Arial Unicode MS, DejaVu Sans, sans-serif'";
// Accidentals come from a symbol font, tightened so they sit against the letter.
const spell = (name, size) =>
  name.length === 1
    ? name
    : `${name[0]}<tspan ${symbols} font-size='${Math.round(size * 0.8)}' dx='${Math.round(size * 0.07)}'>${name[1]}</tspan>`;

// rows: { note, weight 1-6, pair?, tag?, group? }
function strings({ title, subtitle, rows }) {
  const top = 206;
  const groupGap = 40;
  const groups = rows.filter((row) => row.group).length;
  const gap = Math.min(112, (H - top - 56 - groups * groupGap) / rows.length);
  const used = gap * rows.length + groups * groupGap;
  const start = top + Math.max(0, (H - top - 56 - used) / 2.6);
  let y = start;
  const body = rows.map((row) => {
    if (row.group) y += groupGap;
    const mid = y + gap / 2;
    const { name, octave, hz } = parse(row.note);
    const stroke = 1 + row.weight;
    const tone = ['#e9c9c0', '#c9c3b4', '#aaa392', '#9a9384', '#8b8477', '#7d776b'][row.weight - 1];
    const line = (dy) =>
      `<rect x='218' y='${mid + dy - stroke / 2}' width='794' height='${stroke}' rx='${stroke / 2}' fill='${tone}'/>`;
    const svg = `${row.group ? `<text x='96' y='${y - 12}' ${mono} font-size='14' letter-spacing='4' fill='#d9b36c'>${esc(row.group.toUpperCase())}</text>` : ''}
<text x='136' y='${mid + 14}' text-anchor='end' ${sans} font-weight='300' font-size='42' fill='#f1ece0'>${spell(name, 42)}</text>
<text x='138' y='${mid + 22}' ${sans} font-size='20' fill='#8f887a'>${octave}</text>
<circle cx='205' cy='${mid}' r='13' fill='none' stroke='#e2b56b' stroke-width='2'/><circle cx='205' cy='${mid}' r='4' fill='#e2b56b'/>
${row.pair ? line(-(stroke / 2 + 3)) + line(stroke / 2 + 3) : line(0)}
<text x='1130' y='${mid + 9}' text-anchor='end' ${mono} font-size='26' fill='#d8d2c4'>${hz.toFixed(2)}</text>
<text x='1142' y='${mid + 9}' ${mono} font-size='17' fill='#8f887a'>Hz</text>
${row.tag ? `<text x='1012' y='${mid - 16}' text-anchor='end' ${mono} font-size='12' letter-spacing='2' fill='#8f887a'>${esc(row.tag.toUpperCase())}</text>` : ''}`;
    y += gap;
    return svg;
  });
  const frets = [330, 470, 600, 720, 830, 930]
    .map((x) => `<rect x='${x}' y='${start}' width='1' height='${y - start}' fill='#2d2b28'/>`)
    .join('');
  return frame(title, subtitle, frets + body.join(''));
}

// rows: [label, ...six notes]; notes that differ from the first row are highlighted.
function grid({ title, subtitle, columns, rows }) {
  const top = 236;
  const gap = (H - top - 60) / rows.length;
  const x0 = 440;
  const dx = (W - x0 - 130) / (columns.length - 1);
  const head = columns
    .map(
      (label, i) =>
        `<text x='${x0 + i * dx}' y='${top - 22}' text-anchor='middle' ${mono} font-size='13' letter-spacing='2' fill='#8f887a'>${esc(label.toUpperCase())}</text>`
    )
    .join('');
  const body = rows.map(([label, ...notes], r) => {
    const y = top + r * gap + gap / 2;
    return `<rect x='96' y='${y - gap / 2}' width='${W - 192}' height='1' fill='#2d2b28'/>
<text x='96' y='${y + 8}' ${sans} font-size='24' fill='#d8d2c4'>${esc(label)}</text>
${notes
  .map((note, i) => {
    const { name, octave } = parse(note);
    const changed = note !== rows[0][i + 1];
    return `<text x='${x0 + i * dx}' y='${y + 12}' text-anchor='middle' ${sans} font-weight='300' font-size='36' fill='${changed ? '#e2b56b' : '#f1ece0'}'>${spell(name, 36)}<tspan ${sans} font-weight='400' font-size='17' dx='2' dy='6' fill='${changed ? '#b8935a' : '#8f887a'}'>${octave}</tspan></text>`;
  })
  .join('')}`;
  });
  return frame(title, subtitle, head + body.join(''));
}

const diagrams = {
  'guitar-tunings': grid({
    title: 'Guitar tunings compared',
    subtitle: 'Gold notes differ from standard tuning',
    columns: ['String 6', '5', '4', '3', '2', 'String 1'],
    rows: [
      ['Standard', 'E2', 'A2', 'D3', 'G3', 'B3', 'E4'],
      ['Half step down', 'E♭2', 'A♭2', 'D♭3', 'G♭3', 'B♭3', 'E♭4'],
      ['Drop D', 'D2', 'A2', 'D3', 'G3', 'B3', 'E4'],
      ['D standard', 'D2', 'G2', 'C3', 'F3', 'A3', 'D4'],
      ['DADGAD', 'D2', 'A2', 'D3', 'G3', 'A3', 'D4'],
      ['Open G', 'D2', 'G2', 'D3', 'G3', 'B3', 'D4'],
      ['Open D', 'D2', 'A2', 'D3', 'F♯3', 'A3', 'D4'],
      ['Open E', 'E2', 'B2', 'E3', 'G♯3', 'B3', 'E4'],
    ],
  }),
  'bass-tuning': strings({
    title: 'Standard bass tuning · A4 = 440 Hz',
    subtitle: 'Thickest string at the top',
    rows: [
      { note: 'B0', weight: 6, tag: 'Five- and six-string basses' },
      { note: 'E1', weight: 6 },
      { note: 'A1', weight: 5 },
      { note: 'D2', weight: 4 },
      { note: 'G2', weight: 3 },
      { note: 'C3', weight: 2, tag: 'Six-string basses' },
    ],
  }),
  'ukulele-tuning': strings({
    title: 'Standard ukulele tuning · A4 = 440 Hz',
    subtitle: 'String nearest your face at the top',
    rows: [
      { note: 'G4', weight: 2, tag: 'High G · above the C string' },
      { note: 'C4', weight: 4, tag: 'Middle C · the lowest note' },
      { note: 'E4', weight: 3 },
      { note: 'A4', weight: 2 },
    ],
  }),
  'violin-tuning': strings({
    title: 'Violin tuning · A4 = 440 Hz',
    subtitle: 'Lowest string at the top · a fifth between neighbors',
    rows: [
      { note: 'G3', weight: 5 },
      { note: 'D4', weight: 4 },
      { note: 'A4', weight: 3, tag: 'Tune this string first' },
      { note: 'E5', weight: 1 },
    ],
  }),
  'viola-tuning': strings({
    title: 'Viola tuning · A4 = 440 Hz',
    subtitle: 'Lowest string at the top · a fifth between neighbors',
    rows: [
      { note: 'C3', weight: 6 },
      { note: 'G3', weight: 5 },
      { note: 'D4', weight: 4 },
      { note: 'A4', weight: 3, tag: 'Tune this string first' },
    ],
  }),
  'cello-tuning': strings({
    title: 'Cello tuning · A4 = 440 Hz',
    subtitle: 'Lowest string at the top · a fifth between neighbors',
    rows: [
      { note: 'C2', weight: 6 },
      { note: 'G2', weight: 5 },
      { note: 'D3', weight: 4 },
      { note: 'A3', weight: 3, tag: 'Tune this string first' },
    ],
  }),
  'tar-setar-tuning': strings({
    title: 'A common tar and setar tuning · A4 = 440 Hz',
    subtitle: 'Lower strings change with the dastgah',
    rows: [
      { note: 'C4', weight: 2, pair: true, group: 'Persian tar', tag: 'White pair · steel' },
      { note: 'G3', weight: 3, pair: true, tag: 'Yellow pair · brass' },
      { note: 'C4', weight: 1, tag: 'Thin string of the third course' },
      { note: 'C3', weight: 5, tag: 'Bam · bass' },
      { note: 'C4', weight: 2, group: 'Setar', tag: 'First string · steel' },
      { note: 'G3', weight: 3, tag: 'Second string · brass' },
      { note: 'C4', weight: 1, tag: 'Drone · thin steel' },
      { note: 'C3', weight: 4, tag: 'Bam · bass' },
    ],
  }),
  'oud-tuning': strings({
    title: 'Arabic oud tuning · A4 = 440 Hz',
    subtitle: 'Lowest course at the top · five unison pairs',
    rows: [
      { note: 'C2', weight: 6, tag: 'Single bass string' },
      { note: 'F2', weight: 5, pair: true },
      { note: 'A2', weight: 4, pair: true },
      { note: 'D3', weight: 3, pair: true },
      { note: 'G3', weight: 2, pair: true },
      { note: 'C4', weight: 1, pair: true },
    ],
  }),
};

await mkdir(out, { recursive: true });
for (const [name, svg] of Object.entries(diagrams)) {
  await sharp(Buffer.from(svg)).jpeg({ quality: 88, mozjpeg: true }).toFile(`${out}/${name}.jpg`);
  console.log(`Wrote ${name}.jpg`);
}
