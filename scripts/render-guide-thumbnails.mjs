// Cuts the /guides card thumbnails from the photographs named in
// src/data/guideIndex.js. Run: node scripts/render-guide-thumbnails.mjs
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';
import { guideGroups, guideThumbnail } from '../src/data/guideIndex.js';

sharp.concurrency(2);
const root = new URL('../public/', import.meta.url).pathname;
// Pictures of a whole instrument are shown whole, on their own backdrop color.
const whole = /(bass-guitar-3|hihat)/;
// Where the automatic crop misses the subject.
const crops = {
  '/images/local-gallery/owner-07.webp': { left: 270, top: 365, width: 440, height: 330 },
  '/images/tools/studio.jpg': { left: 110, top: 760, width: 427, height: 320 },
  '/sattari site/guitars/steel-acoustic-3.jpg': { left: 150, top: 380, width: 800, height: 600 },
  '/sattari site/guitars/flame-stratocaster.jpg': { left: 0, top: 640, width: 447, height: 335 },
  '/sattari site/violins/brescia-acoustic.jpg': { left: 0, top: 480, width: 661, height: 496 },
  '/sattari site/violins/matilde-electric.jpg': { left: 180, top: 330, width: 800, height: 600 },
  '/images/guides/italian-viola.webp': { left: 60, top: 330, width: 593, height: 445 },
  '/images/guides/persian-tar.webp': { left: 60, top: 430, width: 545, height: 409 },
  '/images/guides/instrument-comparisons/miraj-sitar.webp': {
    left: 0,
    top: 529,
    width: 428,
    height: 321,
  },
  '/images/tools/separator.jpg': { left: 420, top: 560, width: 760, height: 570 },
};
await mkdir(root + 'images/guides/index', { recursive: true });
for (const guide of guideGroups.flatMap((group) => group.guides)) {
  const source = root + guide.photo.slice(1);
  let image = sharp(source).rotate();
  if (crops[guide.photo]) image = image.extract(crops[guide.photo]);
  const { data } = await sharp(source)
    .flatten({ background: '#ffffff' })
    .extract({ left: 3, top: 3, width: 1, height: 1 })
    .raw()
    .toBuffer({ resolveWithObject: true });
  await image
    .flatten({ background: '#ffffff' })
    .resize(480, 360, {
      fit: whole.test(guide.photo) ? 'contain' : 'cover',
      background: { r: data[0], g: data[1], b: data[2] },
      position: whole.test(guide.photo) ? 'centre' : 'attention',
    })
    .webp({ quality: 74 })
    .toFile(root + guideThumbnail(guide.slug).slice(1));
}
