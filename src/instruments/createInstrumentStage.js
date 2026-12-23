import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  BackSide,
  BufferAttribute,
  CanvasTexture,
  CapsuleGeometry,
  CatmullRomCurve3,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  Group,
  LatheGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PCFSoftShadowMap,
  PerspectiveCamera,
  Plane,
  PlaneGeometry,
  PMREMGenerator,
  Raycaster,
  RepeatWrapping,
  Scene,
  SphereGeometry,
  SpotLight,
  SRGBColorSpace,
  TextureLoader,
  TubeGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { bowlContact, bowlSize, createBowlGeometry } from './bowlShape';
import { createInstrumentSound } from './instrumentSound';
import { showValue, toPosition, toValue } from './synthValues';

const ASSETS = '/instruments/';
const UP = new Vector3(0, 1, 0);
const BOWL_AT = new Vector3(0.665, 0, 0.12);
const SIZE = bowlSize();
const CABLES = ['#8fc3e8', '#b9dc9b', '#f3ad5e'];
// What each view keeps in frame, in metres, and the angle it is seen from.
const VIEWS = {
  synth: { at: [0.03, 0.2, 0.09], width: 0.93, height: 0.7, yaw: 0.03, pitch: 0.6 },
  bowl: { at: [0.672, 0.045, 0.145], width: 0.42, height: 0.34, yaw: 0.06, pitch: 0.5 },
};
const DRONES = new Set(['Loud Horns', 'Swamp Night', 'Shore Bird']);

// The table takes on each instrument's color as the camera arrives.
const TABLES = { synth: '#4b2f2b', bowl: '#23494b' };
export const METALS = {
  bronze: { alloy: 0, color: '#d3934c', roughness: 0.62 },
  silver: { alloy: 2, color: '#dfe4e7', roughness: 0.52 },
  dark: { alloy: 4, color: '#8a705e', roughness: 0.6 },
};

const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const ease = (t) => t * t * (3 - 2 * t);

// A studio with soft boxes, so the metal has something to reflect. `fill` is
// the light bouncing off the walls and table: more of it for the bowl, which
// would otherwise mirror an empty black room.
function studioLight(renderer, fill) {
  const room = new Scene();
  const made = [];
  const add = (geometry, material) => {
    const part = new Mesh(geometry, material);
    made.push(part);
    room.add(part);
    return part;
  };
  const walls = new SphereGeometry(9, 32, 24);
  const shade = new Float32Array(walls.attributes.position.count * 3);
  const low = new Color('#5a4230');
  const level = new Color('#33302f');
  const high = new Color('#8b847c');
  for (let i = 0; i < shade.length / 3; i += 1) {
    const y = walls.attributes.position.getY(i) / 9;
    const tone = level.clone().lerp(y < 0 ? low : high, Math.abs(y) ** 0.7);
    tone.multiplyScalar(fill).toArray(shade, i * 3);
  }
  walls.setAttribute('color', new BufferAttribute(shade, 3));
  add(walls, new MeshBasicMaterial({ vertexColors: true, side: BackSide }));
  const box = (width, height, x, y, z, strength, tint = '#ffffff') => {
    const panel = add(
      new PlaneGeometry(width, height),
      new MeshBasicMaterial({ color: new Color(tint).multiplyScalar(strength), side: DoubleSide })
    );
    panel.position.set(x, y, z);
    panel.lookAt(0, 0, 0);
  };
  box(5, 2.2, -2.5, 5, 2.5, 5, '#fff3e2');
  box(0.9, 5, -5, 1.5, 1.8, 7, '#ffe9cf');
  box(1.4, 4, 5, 1.4, 1.2, 3.4, '#cfe0ff');
  box(7, 0.5, 0, 1.4, 5.5, 1.8, '#ffffff');
  box(6, 1.6, 0, 2.6, -5, 1.8, '#ffc89c');
  if (fill > 1) {
    // The outside of the bowl faces down and out: these are what it mirrors.
    box(1.1, 4.5, -3.6, -2, 3.4, 4.2, '#ffe6c4');
    box(0.5, 4, 3.9, -1.8, 2.6, 3.4, '#d9e6ff');
    box(0.35, 4, 1.3, -2.6, 4, 1.7, '#fff1dc');
  }
  const generator = new PMREMGenerator(renderer);
  const target = generator.fromScene(room, 0.03);
  generator.dispose();
  made.forEach((part) => {
    part.geometry.dispose();
    part.material.dispose();
  });
  return target;
}

function radial(stops, size = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const pen = canvas.getContext('2d');
  const fill = pen.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([offset, color]) => fill.addColorStop(offset, color));
  pen.fillStyle = fill;
  pen.fillRect(0, 0, size, size);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

// Lathe lines and the engraved rings near the rim, as a height map.
function turnedMetal(grain) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const pen = canvas.getContext('2d');
  pen.fillStyle = '#808080';
  pen.fillRect(0, 0, 1024, 1024);
  if (grain) {
    pen.globalAlpha = 0.5;
    for (let y = 0; y < 1024; y += 256) {
      pen.drawImage(grain, 0, y, 512, 256);
      pen.drawImage(grain, 512, y, 512, 256);
    }
  }
  // Hammer marks: overlapping shallow dimples in loose rows.
  for (let i = 0; i < 620; i += 1) {
    const x = (i * 397.3) % 1024;
    const y = ((i * 0.618034) % 1) * 1024;
    const size = 22 + 16 * ((i * 0.7548) % 1);
    for (const shift of [-1024, 0, 1024]) {
      const dent = pen.createRadialGradient(x + shift, y, 0, x + shift, y, size);
      dent.addColorStop(0, 'rgba(40,40,40,.34)');
      dent.addColorStop(0.75, 'rgba(60,60,60,.12)');
      dent.addColorStop(1, 'rgba(255,255,255,0)');
      pen.globalAlpha = 1;
      pen.fillStyle = dent;
      pen.fillRect(x + shift - size, y - size, size * 2, size * 2);
    }
  }
  for (let y = 0; y < 1024; y += 1) {
    pen.globalAlpha = 0.05 + 0.09 * Math.abs(Math.sin(y * 12.9898) % 1);
    pen.fillStyle = Math.sin(y * 78.233) > 0 ? '#fff' : '#000';
    pen.fillRect(0, y, 1024, 1);
  }
  const rim = 40 / 92;
  for (const depth of [0.045, 0.062, 0.079, 0.27, 0.285]) {
    for (const [row, tone] of [
      [rim - depth, 0],
      [52 / 92 + depth, 0],
    ]) {
      pen.globalAlpha = 0.8;
      pen.fillStyle = tone ? '#fff' : '#111';
      pen.fillRect(0, (1 - row) * 1024 - 1.5, 1024, 3);
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.wrapS = RepeatWrapping;
  texture.anisotropy = 8;
  return texture;
}

export async function createInstrumentStage({
  mount,
  view = 'synth',
  reducedMotion = false,
  onReady,
  onError,
  onTell,
  onSelect,
  onKeys,
  onBowl,
}) {
  let disposed = false;
  let visible = true;
  let dirty = true;
  let frame = 0;
  const cleanups = [];
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'default' });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const canvas = renderer.domElement;
  const scene = new Scene();
  const studio = studioLight(renderer, 0.35);
  const bowlStudio = studioLight(renderer, 1.5);
  scene.environment = studio.texture;
  scene.environmentIntensity = 0.95;
  const camera = new PerspectiveCamera(27, 1, 0.05, 12);

  const sun = new DirectionalLight('#fff0dc', 2.4);
  sun.position.set(-0.4, 1.25, 1.25);
  sun.target.position.set(0.25, 0.1, 0.05);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(
    Math.min(window.innerWidth > 760 ? 4096 : 2048, renderer.capabilities.maxTextureSize)
  );
  Object.assign(sun.shadow.camera, {
    left: -0.85,
    right: 0.85,
    top: 0.7,
    bottom: -0.7,
    near: 0.2,
    far: 3.4,
  });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.0012;
  sun.shadow.radius = 6;
  const warm = new SpotLight('#ff9a5c', 1.1, 4, 0.7, 0.9, 1.4);
  warm.position.set(1.5, 0.75, -0.75);
  warm.target.position.set(0.5, 0.1, 0.1);
  scene.add(sun, sun.target, warm, warm.target);

  const tableArt = radial([
    [0, 'rgba(255,255,255,.95)'],
    [0.34, 'rgba(196,196,200,.8)'],
    [0.66, 'rgba(120,120,128,.35)'],
    [1, 'rgba(80,80,90,0)'],
  ]);
  const table = new Mesh(
    new CircleGeometry(1.9, 96),
    new MeshStandardMaterial({
      map: tableArt,
      transparent: true,
      roughness: 0.72,
      metalness: 0,
      envMapIntensity: 0.35,
    })
  );
  table.material.color.set(TABLES[view]);
  table.rotation.x = -Math.PI / 2;
  table.position.set(0.3, 0, 0);
  table.receiveShadow = true;
  scene.add(table);

  const [{ scene: cabinet }, data, grain] = await Promise.all([
    new GLTFLoader().loadAsync(`${ASSETS}g-funk.glb`),
    fetch(`${ASSETS}g-funk.json`).then((response) => {
      if (!response.ok) throw new Error(`Sounds: HTTP ${response.status}`);
      return response.json();
    }),
    new TextureLoader().loadAsync(`${ASSETS}bowl-grain.webp`).catch(() => null),
  ]).catch((error) => {
    studio.dispose();
    bowlStudio.dispose();
    renderer.dispose();
    throw error;
  });

  /* ---------- G Funk ---------- */
  const keys = new Map();
  const caps = new Map();
  let lens = null;
  cabinet.traverse((part) => {
    if (!part.isMesh) return;
    part.castShadow = true;
    part.receiveShadow = true;
    const { material } = part;
    for (const name of ['map', 'normalMap']) {
      if (material[name]) material[name].anisotropy = renderer.capabilities.getMaxAnisotropy();
    }
    if (material.name === 'Panel' || material.name === 'Logo') {
      material.depthWrite = false;
      material.polygonOffset = true;
      material.polygonOffsetFactor = -1;
      part.castShadow = false;
    }
    if (material.name === 'Lamp') lens = material;
    if (part.name.startsWith('key-')) {
      part.geometry.computeBoundingBox();
      const reach = part.geometry.boundingBox.max.z * part.scale.z;
      keys.set(Number(part.name.slice(4)), {
        part,
        reach,
        home: part.position.clone(),
        angle: 0,
        held: new Set(),
      });
    }
  });
  const params = Object.fromEntries(data.params.map((param, i) => [param[0], { i, param }]));
  // three.js strips the dots from node names and keeps the original in userData.
  const byName = {};
  cabinet.traverse((part) => {
    byName[part.userData.name || part.name] = part;
  });
  const capLine = new MeshStandardMaterial({ color: '#f3ead9', roughness: 0.6 });
  for (const [id, label, x0, y0, x1, y1] of data.faders) {
    const part = byName[id];
    if (!part) continue;
    // A painted line on each cap, so its position reads at a glance.
    const flat = y0 === y1;
    part.geometry.computeBoundingBox();
    const { max } = part.geometry.boundingBox;
    const line = new Mesh(
      new PlaneGeometry(
        flat ? 0.0011 / part.scale.x : max.x * 1.7,
        flat ? max.y * 1.7 : 0.0011 / part.scale.y
      ),
      capLine
    );
    line.position.z = max.z + 0.0004;
    part.add(line);
    caps.set(id, { id, label, part, from: [x0, y0], to: [x1, y1] });
  }
  scene.add(cabinet);

  let values = data.params.map((param) => param[3]);
  let sound = 0;
  const cords = new Group();
  scene.add(cords);
  const jacks = new Map(data.jacks.map(([id, kind, ...at]) => [id, { kind, at }]));
  const plugShape = new CylinderGeometry(0.0034, 0.0034, 0.013, 14);
  const plugMetal = new MeshStandardMaterial({ color: '#191a1c', roughness: 0.45 });

  function drawCables(cables) {
    for (const cord of cords.children) if (cord.geometry !== plugShape) cord.geometry.dispose();
    cords.clear();
    const plug = (at, normal) => {
      const part = new Mesh(plugShape, plugMetal);
      part.position.copy(at).addScaledVector(normal, 0.006);
      part.quaternion.setFromUnitVectors(UP, normal);
      part.castShadow = true;
      cords.add(part);
    };
    for (let i = 0; i < cables.length; i += 2) {
      const a = jacks.get(cables[i]);
      const b = jacks.get(cables[i + 1]);
      if (!b) continue;
      const end = new Vector3(...b.at);
      const facing = (at) => (at.z > 0.02 ? UP : new Vector3(0, 0, 1));
      plug(end, facing(end));
      if (!a) continue;
      const start = new Vector3(...a.at);
      plug(start, facing(start));
      const sag = 0.018 + 0.14 * start.distanceTo(end);
      const out = (at) => at.clone().addScaledVector(facing(at), 0.013);
      const middle = start.clone().lerp(end, 0.5);
      middle.y -= sag;
      middle.z += 0.032;
      const drop = (at) =>
        out(at)
          .addScaledVector(facing(at), 0.014)
          .add(new Vector3(0, -sag * 0.3, 0));
      const curve = new CatmullRomCurve3([out(start), drop(start), middle, drop(end), out(end)]);
      const cord = new Mesh(
        new TubeGeometry(curve, 48, 0.0019, 10),
        new MeshStandardMaterial({ color: CABLES[a.kind], roughness: 0.42, envMapIntensity: 0.6 })
      );
      cord.castShadow = true;
      cords.add(cord);
    }
  }
  function placeCap(cap, position) {
    cap.shown = position;
    cap.part.position.x = cap.from[0] + (cap.to[0] - cap.from[0]) * position;
    cap.part.position.y = cap.from[1] + (cap.to[1] - cap.from[1]) * position;
  }
  const targetOf = (id) => toPosition(id, params[id].param, values[params[id].i]);

  /* ---------- Sound Bowl ---------- */
  const bowl = new Group();
  bowl.position.copy(BOWL_AT);
  bowl.position.y = SIZE.height / 2 + 0.004;
  const relief = turnedMetal(grain?.image);
  const wobble = { value: [0, 0, 0, 0] };
  const metal = new MeshPhysicalMaterial({
    color: METALS.bronze.color,
    metalness: 1,
    roughness: METALS.bronze.roughness,
    bumpMap: relief,
    bumpScale: 1.6,
    roughnessMap: relief,
    anisotropy: 0.55,
    anisotropyRotation: 0,
    side: DoubleSide,
    envMap: bowlStudio.texture,
    envMapIntensity: 1.15,
  });
  // The rim bends in the same ringing shapes the sound engine is computing.
  metal.onBeforeCompile = (shader) => {
    shader.uniforms.wobble = wobble;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float wobble[4];')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float around = uv.x * 6.2831853;
        float share = clamp((position.y + ${(SIZE.height / 2).toFixed(4)}) / ${SIZE.height.toFixed(4)}, 0., 1.);
        float bend = wobble[0] * cos(2. * around) + wobble[1] * sin(2. * around)
          + wobble[2] * cos(3. * around) + wobble[3] * sin(3. * around);
        transformed.xz += normalize(position.xz + vec2(1e-6)) * bend * share * share * .0026;`
      );
  };
  metal.defines = { ...metal.defines, USE_UV: '' };
  const shell = new Mesh(createBowlGeometry(), metal);
  shell.castShadow = true;
  shell.receiveShadow = true;
  bowl.add(shell);
  const felt = new Mesh(
    new CylinderGeometry(0.052, 0.055, 0.006, 64),
    new MeshStandardMaterial({ color: '#2b1f2b', roughness: 1 })
  );
  felt.position.set(BOWL_AT.x, 0.003, BOWL_AT.z);
  felt.receiveShadow = true;
  const glowArt = radial([
    [0, 'rgba(255,190,110,.9)'],
    [0.45, 'rgba(255,150,80,.28)'],
    [1, 'rgba(255,130,70,0)'],
  ]);
  const glow = new Mesh(
    new CircleGeometry(0.135, 64),
    new MeshBasicMaterial({
      map: glowArt,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: AdditiveBlending,
    })
  );
  glow.rotation.x = -Math.PI / 2;
  glow.position.y = -SIZE.height * 0.12;
  bowl.add(glow);
  scene.add(felt, bowl);

  const mallet = new Group();
  const wood = new MeshStandardMaterial({ color: '#6b3d22', roughness: 0.5 });
  const handle = new Mesh(
    new LatheGeometry(
      [
        [0.0001, 0.006],
        [0.0052, 0.007],
        [0.0056, 0.05],
        [0.0064, 0.095],
        [0.0075, 0.128],
        [0.0068, 0.139],
        [0.0001, 0.142],
      ].map(([x, y]) => new Vector2(x, y)),
      32
    ),
    wood
  );
  const suede = new MeshStandardMaterial({
    color: '#6e3b28',
    roughness: 0.95,
    bumpMap: relief,
    bumpScale: 0.6,
  });
  const head = new Mesh(new CapsuleGeometry(0.0094, 0.016, 10, 28), suede);
  head.position.y = 0.001;
  const collar = new Mesh(
    new CylinderGeometry(0.0069, 0.0069, 0.0045, 28),
    new MeshStandardMaterial({ color: '#d8a65a', metalness: 1, roughness: 0.3 })
  );
  collar.position.y = 0.021;
  mallet.add(handle, head, collar);
  mallet.traverse((part) => {
    part.castShadow = true;
  });
  scene.add(mallet);
  const rest = {
    at: new Vector3(BOWL_AT.x + 0.005, 0.0095, BOWL_AT.z + 0.168),
    aim: new Vector3(1, -0.012, -0.3).normalize(),
  };
  const malletNow = { at: rest.at.clone(), aim: rest.aim.clone() };
  let bowlView = null;
  let strikeAt = -1;

  function malletTarget(now) {
    const contact = bowlView?.angle ?? (now - strikeAt < 260 ? 0.41 : null);
    if (contact === null || contact === undefined) return rest;
    const load = bowlView?.load ?? 0.6;
    const c = Math.cos(contact);
    const s = Math.sin(contact);
    let nx = c / SIZE.a;
    let nz = s / SIZE.b;
    const length = Math.hypot(nx, nz);
    nx /= length;
    nz /= length;
    const out = 0.0094 + SIZE.lip - 0.0008 * load;
    const lean = 0.4 + 0.115 * load;
    return {
      at: new Vector3(
        BOWL_AT.x + SIZE.a * c + nx * out,
        bowl.position.y + SIZE.height / 2 - 0.004,
        BOWL_AT.z + SIZE.b * s + nz * out
      ),
      aim: new Vector3(lean * nz + 0.3 * nx, 1, -lean * nx + 0.3 * nz).normalize(),
    };
  }

  /* ---------- sound ---------- */
  const engine = createInstrumentSound({
    onError,
    onBowl(next) {
      bowlView = next;
      onBowl?.(next);
    },
  });
  const begun = {};
  const bowlState = { gain: 0.65, spin: 0.4, pressure: 0.75, strike: 0.62, resonance: 1 };
  function begin(name) {
    engine.start(name);
    if (begun[name]) return;
    begun[name] = true;
    if (name === 'synth') loadSynth();
    else {
      engine.send('bowl', { set: { ...bowlState } });
      engine.gate('bowl', 1);
    }
  }
  function loadSynth() {
    engine.send('synth', { load: values, cables: data.sounds[sound][4] });
  }
  function setSound(next) {
    sound = (next + data.sounds.length) % data.sounds.length;
    releaseAll();
    values = data.params.map((param) => param[3]);
    const [, , , pairs, cables] = data.sounds[sound];
    for (let i = 0; i < pairs.length; i += 2) values[pairs[i]] = pairs[i + 1];
    drawCables(cables);
    if (begun.synth) loadSynth();
    renderer.shadowMap.needsUpdate = true;
    dirty = true;
  }
  function press(note, who) {
    const key = keys.get(note);
    if (!key) return;
    begin('synth');
    if (!key.held.size) {
      engine.gate('synth', data.sounds[sound][2]);
      engine.send('synth', { on: note });
    }
    key.held.add(who);
    onKeys?.(heldNotes());
  }
  function release(note, who) {
    const key = keys.get(note);
    if (!key?.held.delete(who) || key.held.size) return;
    engine.send('synth', { off: note });
    const left = heldNotes();
    // Some patches never stop by themselves, and a fader can make any of them
    // drone, so the output closes once a note has had time to ring out.
    if (!left.length) {
      if (DRONES.has(data.sounds[sound][0])) engine.gate('synth', 0, 0.05, 0.3);
      else engine.gate('synth', 0, 1.8, 0.5);
    }
    onKeys?.(left);
  }
  const heldNotes = () => [...keys].filter(([, key]) => key.held.size).map(([note]) => note);
  function releaseAll() {
    for (const [note, key] of keys) for (const who of [...key.held]) release(note, who);
  }
  function strike(angle = 0.41, height = 0.62, energy = 0.86) {
    begin('bowl');
    strikeAt = performance.now();
    engine.send('bowl', { post: ['strike', angle, height, energy] });
  }

  /* ---------- pointer ---------- */
  const raycaster = new Raycaster();
  const point = new Vector2();
  const panelPlane = new Plane(new Vector3(0, 0, 1), -0.006);
  const onPlane = new Vector3();
  const keyParts = [...keys].map(([note, { part }]) => Object.assign(part, { userData: { note } }));
  const aim = (event) => {
    const box = canvas.getBoundingClientRect();
    point.set(
      ((event.clientX - box.left) / box.width) * 2 - 1,
      1 - ((event.clientY - box.top) / box.height) * 2
    );
    raycaster.setFromCamera(point, camera);
  };
  const noteUnder = () => raycaster.intersectObjects(keyParts, false)[0]?.object.userData.note;
  const bowlUnder = () => raycaster.intersectObject(shell, false)[0];
  function faderUnder() {
    if (!raycaster.ray.intersectPlane(panelPlane, onPlane)) return null;
    let best = null;
    let nearest = 0.0095;
    for (const cap of caps.values()) {
      const dx = cap.to[0] - cap.from[0];
      const dy = cap.to[1] - cap.from[1];
      const t = clamp(
        ((onPlane.x - cap.from[0]) * dx + (onPlane.y - cap.from[1]) * dy) / (dx * dx + dy * dy)
      );
      const away = Math.hypot(onPlane.x - cap.from[0] - dx * t, onPlane.y - cap.from[1] - dy * t);
      if (away < nearest) {
        nearest = away;
        best = { cap, t };
      }
    }
    return best;
  }
  // What a press here would play or move.
  function under(event) {
    aim(event);
    if (current === 'bowl') {
      const hit = bowlUnder();
      if (hit) return { type: 'bowl', hit };
      return raycaster.intersectObject(cabinet, true).length ? { type: 'go', name: 'synth' } : null;
    }
    const note = noteUnder();
    if (note !== undefined) return { type: 'key', note };
    if (bowlUnder()) return { type: 'go', name: 'bowl' };
    const fader = faderUnder();
    return fader ? { type: 'fader', ...fader } : null;
  }
  const tellFader = ({ id, label }) =>
    onTell?.(label, showValue(id, params[id].param, values[params[id].i]));
  function moveFader(cap, position) {
    const { i, param } = params[cap.id];
    values[i] = toValue(cap.id, param, position);
    engine.send('synth', { set: [i, values[i]] });
    tellFader(cap);
    dirty = true;
  }

  const touches = new Map();
  let orbitYaw = 0;
  let orbitPitch = 0;
  function down(event) {
    if (event.button > 0) return;
    const target = under(event);
    if (!target) {
      touches.set(event.pointerId, {
        type: 'orbit',
        x: event.clientX,
        y: event.clientY,
        yaw: orbitYaw,
        pitch: orbitPitch,
      });
      if (event.pointerType !== 'touch') canvas.setPointerCapture(event.pointerId);
      return;
    }
    canvas.setPointerCapture(event.pointerId);
    if (target.type === 'go') {
      onSelect?.(target.name);
      return;
    }
    touches.set(event.pointerId, { ...target, x: event.clientX, y: event.clientY });
    if (target.type === 'key') press(target.note, event.pointerId);
    if (target.type === 'fader') {
      begin('synth');
      moveFader(target.cap, target.t);
    }
    if (target.type === 'bowl') {
      begin('bowl');
      const contact = bowlContact(target.hit.uv);
      const locked = bowlView?.locked;
      Object.assign(touches.get(event.pointerId), {
        rate: locked && bowlView.rate !== null ? bowlView.rate : bowlState.spin,
        push: locked ? bowlView.pressure : bowlState.pressure,
      });
      strikeAt = performance.now();
      engine.send('bowl', { post: ['press', contact.angle, contact.height, 0] });
    }
  }
  function move(event) {
    const touch = touches.get(event.pointerId);
    if (!touch) {
      if (event.pointerType === 'touch') return;
      const target = under(event);
      canvas.style.cursor = !target
        ? 'grab'
        : target.type === 'fader'
          ? target.cap.from[0] === target.cap.to[0]
            ? 'ns-resize'
            : 'ew-resize'
          : 'pointer';
      if (target?.type === 'fader') tellFader(target.cap);
      else onTell?.(null);
      return;
    }
    const dx = event.clientX - touch.x;
    const dy = event.clientY - touch.y;
    if (touch.type === 'orbit') {
      orbitYaw = clamp(touch.yaw - dx * 0.004, -0.75, 0.75);
      orbitPitch = clamp(touch.pitch + dy * 0.003, -0.38, 0.6);
      canvas.style.cursor = 'grabbing';
      dirty = true;
    } else if (touch.type === 'key') {
      aim(event);
      const note = noteUnder();
      if (note === undefined || note === touch.note) return;
      press(note, event.pointerId);
      release(touch.note, event.pointerId);
      touch.note = note;
    } else if (touch.type === 'fader') {
      aim(event);
      if (!raycaster.ray.intersectPlane(panelPlane, onPlane)) return;
      const { from, to } = touch.cap;
      const x = to[0] - from[0];
      const y = to[1] - from[1];
      moveFader(
        touch.cap,
        clamp(((onPlane.x - from[0]) * x + (onPlane.y - from[1]) * y) / (x * x + y * y))
      );
    } else if (touch.type === 'bowl' && (touch.moved || Math.hypot(dx, dy) > 4)) {
      touch.moved = true;
      engine.send('bowl', {
        post: ['gesture', clamp(touch.rate + dx / 300), clamp(touch.push - dy / 190), 0],
      });
    }
  }
  function up(event) {
    const touch = touches.get(event.pointerId);
    if (!touch) return;
    touches.delete(event.pointerId);
    if (touch.type === 'key') release(touch.note, event.pointerId);
    if (touch.type === 'bowl') engine.send('bowl', { post: ['release'] });
    if (touch.type === 'orbit') canvas.style.cursor = 'grab';
  }
  // A finger on an instrument plays it; anywhere else it still scrolls the page.
  const claim = (event) => {
    const finger = event.changedTouches[0];
    if (finger && under(finger)) event.preventDefault();
  };
  const listen = (type, handler, options) => {
    canvas.addEventListener(type, handler, options);
    cleanups.push(() => canvas.removeEventListener(type, handler, options));
  };
  listen('pointerdown', down);
  listen('pointermove', move);
  listen('pointerup', up);
  listen('pointercancel', up);
  listen('lostpointercapture', up);
  listen('pointerleave', () => onTell?.(null));
  listen('touchstart', claim, { passive: false });
  const lost = (event) => {
    event.preventDefault();
    onError?.(new Error('The 3D view was closed by the browser'));
  };
  listen('webglcontextlost', lost);

  /* ---------- camera and frames ---------- */
  let current = view;
  let aspect = 1;
  const eye = (name) => {
    const { at, width, height, yaw, pitch } = VIEWS[name];
    const half = Math.tan((camera.fov * Math.PI) / 360);
    const distance = Math.max(width / 2 / (half * aspect), height / 2 / half);
    return { at: new Vector3(...at), distance, yaw, pitch };
  };
  const mix = (a, b, t) => ({
    at: a.at.clone().lerp(b.at, t),
    distance: a.distance + (b.distance - a.distance) * t,
    yaw: a.yaw + (b.yaw - a.yaw) * t,
    pitch: a.pitch + (b.pitch - a.pitch) * t,
  });
  let glide = null;
  let shown = null;
  const nowEye = (now) => {
    if (!glide) return eye(current);
    const t = clamp((now - glide.start) / glide.length);
    const next = mix(glide.from, eye(current), ease(t));
    // Lift and pull back a little halfway, so the move reads as a glide.
    next.distance += Math.sin(Math.PI * t) * glide.lift;
    if (t >= 1) {
      glide = null;
      table.material.color.set(TABLES[current]);
    }
    return next;
  };
  function select(name) {
    if (!VIEWS[name] || name === current) return;
    releaseAll();
    if (current === 'bowl') engine.send('bowl', { lock: false });
    glide = {
      from: shown || eye(current),
      start: performance.now(),
      length: reducedMotion ? 1 : 1150,
      lift: reducedMotion ? 0 : 0.16,
    };
    current = name;
    orbitYaw = 0;
    orbitPitch = 0;
    dirty = true;
  }
  const follow = { yaw: 0, pitch: 0 };
  const tint = new Color();

  function resize() {
    const { width, height } = mount.getBoundingClientRect();
    if (!width || !height) return;
    aspect = width / height;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    dirty = true;
  }

  let last = performance.now();
  let loud = 0;
  function tick(now) {
    frame = 0;
    if (disposed || !visible) return;
    frame = requestAnimationFrame(tick);
    const step = Math.min(0.05, (now - last) / 1000);
    last = now;
    let shadows = false;
    for (const key of keys.values()) {
      const goal = key.held.size ? 0.042 : 0;
      if (Math.abs(goal - key.angle) < 0.0004) {
        if (key.angle === goal) continue;
        key.angle = goal;
      } else key.angle += (goal - key.angle) * (1 - Math.exp(-step * 45));
      key.part.rotation.x = key.angle;
      key.part.position.y = key.home.y - key.reach * Math.sin(key.angle);
      key.part.position.z = key.home.z - key.reach * (1 - Math.cos(key.angle));
      shadows = true;
    }
    for (const cap of caps.values()) {
      const goal = targetOf(cap.id);
      if (cap.shown === goal) continue;
      const next = cap.shown + (goal - cap.shown) * (reducedMotion ? 1 : 1 - Math.exp(-step * 16));
      placeCap(cap, Math.abs(goal - next) < 0.002 ? goal : next);
      shadows = true;
    }
    const target = malletTarget(now);
    if (
      malletNow.at.distanceTo(target.at) > 0.0002 ||
      malletNow.aim.distanceTo(target.aim) > 0.002
    ) {
      const pace = 1 - Math.exp(-step * (target === rest ? 6 : 26));
      malletNow.at.lerp(target.at, pace);
      if (target === rest)
        malletNow.at.y += Math.sin(clamp(malletNow.at.distanceTo(rest.at) * 6) * Math.PI) * 0.004;
      malletNow.aim.lerp(target.aim, pace).normalize();
      shadows = true;
    }
    mallet.position.copy(malletNow.at);
    mallet.quaternion.setFromUnitVectors(UP, malletNow.aim);
    if (bowlView) {
      for (let i = 0; i < 4; i += 1) {
        const before = wobble.value[i];
        const next = before + (bowlView.motion[i] - before) * 0.35;
        wobble.value[i] = Math.abs(next) < 0.0005 ? 0 : next;
        if (wobble.value[i] !== before) dirty = true;
      }
      const shine = clamp(bowlView.meter * 2.2) * 0.75;
      if (Math.abs(shine - glow.material.opacity) > 0.002) {
        glow.material.opacity += (shine - glow.material.opacity) * 0.25;
        dirty = true;
      }
    }
    const level = engine.level();
    if (Math.abs(level - loud) > 0.0005) {
      loud += (level - loud) * 0.3;
      if (lens) {
        lens.emissive.set('#ff4a1f');
        lens.emissiveIntensity = clamp(loud * 14) * 3;
      }
      dirty = true;
    }
    if (Math.abs(follow.yaw - orbitYaw) + Math.abs(follow.pitch - orbitPitch) > 0.0005) {
      const pace = 1 - Math.exp(-step * 14);
      follow.yaw += (orbitYaw - follow.yaw) * pace;
      follow.pitch += (orbitPitch - follow.pitch) * pace;
      dirty = true;
    }
    if (glide) {
      table.material.color.lerp(tint.set(TABLES[current]), 1 - Math.exp(-step * 4));
      dirty = true;
    }
    if (shadows) renderer.shadowMap.needsUpdate = true;
    if (!dirty && !shadows) return;
    dirty = false;
    shown = nowEye(now);
    if (glide) dirty = true;
    const yaw = shown.yaw + follow.yaw;
    const pitch = clamp(shown.pitch + follow.pitch, 0.08, 1.35);
    camera.position.set(
      shown.at.x + shown.distance * Math.sin(yaw) * Math.cos(pitch),
      shown.at.y + shown.distance * Math.sin(pitch),
      shown.at.z + shown.distance * Math.cos(yaw) * Math.cos(pitch)
    );
    camera.lookAt(shown.at);
    renderer.render(scene, camera);
  }
  const run = () => {
    if (!frame && visible && !disposed) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  };

  setSound(0);
  for (const cap of caps.values()) placeCap(cap, targetOf(cap.id));
  const observer = new ResizeObserver(resize);
  observer.observe(mount);
  cleanups.push(() => observer.disconnect());
  mount.append(canvas);
  resize();
  renderer.shadowMap.needsUpdate = true;
  await renderer.compileAsync(scene, camera).catch(() => {});
  if (!reducedMotion) {
    const from = eye(current);
    glide = {
      from: {
        ...from,
        distance: from.distance * 1.28,
        yaw: from.yaw - 0.3,
        pitch: from.pitch - 0.2,
      },
      start: performance.now(),
      length: 1700,
      lift: 0,
    };
  }
  run();
  onReady?.({ sounds: data.sounds.map(([name, kind]) => ({ name, kind })) });

  return {
    select,
    setSound,
    press: (note, who = 'control') => press(note, who),
    release: (note, who = 'control') => release(note, who),
    releaseAll,
    strike,
    setLock(on) {
      begin('bowl');
      engine.send('bowl', { lock: on });
    },
    setMetal(name) {
      const choice = METALS[name];
      if (!choice) return;
      metal.color.set(choice.color);
      metal.roughness = choice.roughness;
      bowlState.alloy = choice.alloy;
      if (begun.bowl) engine.send('bowl', { set: { alloy: choice.alloy } });
      dirty = true;
    },
    setVolume: engine.setVolume,
    // Off screen, nothing draws and nothing keeps ringing.
    setVisible(on) {
      if (visible === on) return;
      visible = on;
      if (on) {
        dirty = true;
        run();
      } else {
        releaseAll();
        if (begun.synth) engine.send('synth', { panic: 1 });
        if (begun.bowl) {
          engine.send('bowl', { lock: false });
          engine.send('bowl', { post: ['mute'] });
        }
        setTimeout(() => !visible && engine.pause(), 400);
      }
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      cleanups.forEach((clean) => clean());
      engine.close();
      scene.traverse((part) => {
        if (!part.isMesh) return;
        part.geometry.dispose();
        for (const value of Object.values(part.material)) if (value?.isTexture) value.dispose();
        part.material.dispose();
      });
      studio.dispose();
      bowlStudio.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
