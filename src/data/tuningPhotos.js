// Reuses the credited instrument photographs from the string-change guides in
// the tuning guides, with a caption written for tuning. Credit, license and
// alt text stay with the photograph.
import {
  acousticStringChangeGuide,
  electricStringChangeGuide,
} from './guitarStringChangeGuides.js';
import { bassStringChangeGuide } from './bassStringChangeGuide.js';
import { celloStringChangeGuide } from './celloStringChangeGuide.js';
import { ukuleleStringChangeGuide } from './ukuleleStringChangeGuide.js';
import { persianTarStringChangeGuide } from './persianTarStringChangeGuide.js';
import { setarStringChangeGuide } from './setarStringChangeGuide.js';
import { oudStringChangeGuide } from './oudStringChangeGuide.js';
import { violaStringChangeGuide } from './violaStringChangeGuide.js';
import { violinStringChangeGuide } from './violinStringChangeGuide.js';

const guides = {
  acoustic: acousticStringChangeGuide,
  electric: electricStringChangeGuide,
  bass: bassStringChangeGuide,
  cello: celloStringChangeGuide,
  ukulele: ukuleleStringChangeGuide,
  tar: persianTarStringChangeGuide,
  setar: setarStringChangeGuide,
  oud: oudStringChangeGuide,
  viola: violaStringChangeGuide,
  violin: violinStringChangeGuide,
};

export function tuningPhoto(instrument, file, caption) {
  const photo = guides[instrument].sections
    .flatMap((section) => section.photos || [])
    .find((item) => item.src.endsWith('/' + file));
  if (!photo) throw new Error(`No ${instrument} photograph named ${file}`);
  return { ...photo, caption };
}
