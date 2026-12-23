import { BufferAttribute, BufferGeometry } from 'three';

// Sound Bowl's own shape, in millimetres: the same wall, rim and hand-hammered
// ripple the plug-in draws. `v` runs up the outside, over the rim and down inside.
const TAU = Math.PI * 2;
const SIDES = 192;
const WALL = 40;
const BEVEL = 12;
const ROWS = 2 * WALL + BEVEL + 1;
const COLUMNS = SIDES + 1;
const LIP = 2.6;

export const BOWL = { diameter: 262, depth: 0.5, oval: 0.16 };

export function bowlSize({ diameter, depth, oval } = BOWL) {
  const stretch = 1 + 0.33 * oval;
  return {
    a: (0.5 * diameter * stretch) / 1000,
    b: (0.5 * diameter) / stretch / 1000,
    height: (64 + 104 * depth) / 1000,
    lip: LIP / 1000,
  };
}

export function createBowlGeometry(shape = BOWL) {
  const size = bowlSize(shape);
  const a = size.a * 1000;
  const b = size.b * 1000;
  const height = size.height * 1000;
  const position = new Float32Array(COLUMNS * ROWS * 3);
  const uv = new Float32Array(COLUMNS * ROWS * 2);
  const index = new Uint32Array(SIDES * (ROWS - 1) * 6);
  for (let row = 0; row < ROWS; row += 1) {
    let ra;
    let rb;
    let y;
    if (row >= WALL && row <= WALL + BEVEL) {
      const phi = (Math.PI * (row - WALL)) / BEVEL;
      ra = a + LIP * Math.cos(phi);
      rb = b + LIP * Math.cos(phi);
      y = 0.5 * height + LIP * Math.sin(phi);
    } else {
      const inside = row > WALL;
      const q = (((inside ? ROWS - 1 - row : row) / WALL) * TAU) / 4;
      const r = Math.sin(q);
      const z = Math.cos(q);
      const bulge = 1 + 0.115 * z * z + 0.038 * z;
      const wall = inside ? -LIP : LIP;
      ra = r * (a * bulge + wall);
      rb = r * (b * bulge + wall);
      y = 0.5 * height - (height - (inside ? 6 : 0)) * z * (1 + 0.24 * r * r);
    }
    for (let column = 0; column <= SIDES; column += 1) {
      const t = (TAU * column) / SIDES;
      const ripple =
        (0.105 * Math.sin(t * 13 + 0.4) * Math.sin(row * 0.7) +
          0.065 * Math.sin(t * 27 - row * 0.42)) *
        1.3 *
        (ra / a) ** 2;
      const n = row * COLUMNS + column;
      position[n * 3] = ((ra + ripple) * Math.cos(t)) / 1000;
      position[n * 3 + 1] = y / 1000;
      position[n * 3 + 2] = ((rb + ripple) * Math.sin(t)) / 1000;
      uv[n * 2] = column / SIDES;
      uv[n * 2 + 1] = row / (ROWS - 1);
    }
  }
  let k = 0;
  for (let row = 0; row < ROWS - 1; row += 1) {
    for (let column = 0; column < SIDES; column += 1) {
      const p = row * COLUMNS + column;
      const q = p + COLUMNS;
      index.set([p, q, p + 1, p + 1, q, q + 1], k);
      k += 6;
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(position, 3));
  geometry.setAttribute('uv', new BufferAttribute(uv, 2));
  geometry.setIndex(new BufferAttribute(index, 1));
  geometry.computeVertexNormals();
  // Join the normals across the seam where the last column meets the first.
  const normal = geometry.attributes.normal;
  for (let row = 0; row < ROWS; row += 1) {
    const first = row * COLUMNS;
    const last = first + SIDES;
    const x = normal.getX(first) + normal.getX(last);
    const y = normal.getY(first) + normal.getY(last);
    const z = normal.getZ(first) + normal.getZ(last);
    const length = Math.hypot(x, y, z) || 1;
    normal.setXYZ(first, x / length, y / length, z / length);
    normal.setXYZ(last, x / length, y / length, z / length);
  }
  return geometry;
}

// Where a touch at `uv` lands, as the sound engine wants it: the angle around
// the rim, and the height from 0 (the base) to 1 (the rim).
export function bowlContact(uv) {
  const row = uv.y * (ROWS - 1);
  const away = Math.max(0, WALL - row, row - WALL - BEVEL) / WALL;
  return { angle: uv.x * TAU, height: 1 - Math.min(1, away) };
}
