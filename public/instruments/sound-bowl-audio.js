// Sound Bowl's sound engine for the browser: a port of Bowl.h, Rim.h, Resonance.h and Loom.cpp.
// It runs in an AudioWorklet. engine-check.mjs compares it with the plug-in, sample by sample.
(() => {
const { cos, sin, exp, expm1, sqrt, abs, max, min, pow, sign, tanh, fround: f32 } = Math;
const TAU = 6.283185307179586;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const unit = x => clamp(x, 0, 1);
const wrap = x => x - TAU * Math.round(x / TAU);
const copysign = (m, s) => s < 0 || Object.is(s, -0) ? -m : m;
const f = x => f32(x);

// loss, spread, brightness, spacing, traction
const ALLOYS = [[1, 1, 1, 0, 1], [1.16, .76, 1.26, .022, .88], [.78, .30, .76, -.049, 1.1], [1.36, 1.41, .59, -.027, 1.18], [.94, 1.68, 1.42, .061, .81]]
  .map(([loss, spread, brightness, spacing, traction]) => ({ loss, spread, brightness, spacing, traction }));
const BEATERS = [[0, 1, 1, 1], [-.32, .81, 1.26, .69], [.26, .75, .74, 1.24], [-.13, 1.19, 1.44, 1.12], [-.19, 1.06, 1.17, .83]]
  .map(([hardness, hold, brake, build]) => ({ hardness, hold, brake, build }));
const PARAMS = { metal: .20, oval: .16, depth: .5, damp: .24, strike: .62, pressure: .75, gain: .65, key: 41, motion: 0, rate: 2, metalMod: .42, ovalMod: 0,
  s1: 0, s2: 0, s3: 0, s4: 0, s5: 0, s6: 0, s7: 0, s8: 0, reference: 1, spin: .4, diameter: 262, body: .40, space: .58, bloom: .66, coupling: .54,
  resonance: 1, alloy: 0, mallet: 0, matched: 0, fitHz: 86.7, fitLoss: 1, fit2: 1, fit3: 1, fit4: 1 };

const PAIRS = 10, MODES = 20;
const PEAKS = [86.7, 252.5, 490, 788, 1135, 1533, 1963, 2429, 2936, 3480];
const WEIGHT = [1, .34, .19, .127, .103, .081, .056, .051, .036, .027];
const LOSSES = [1, 1.65, 2.95, 4.2, 6.8, 8.1, 12, 15, 20, 25];
const GAP = [.28, .46, 1.17, .69, 2.3, 1.8, 3.4, 2.7, 4.7, 6.1];

function shell(p) {
  const k = 1 + .33 * p.oval, a = .5 * p.diameter * k, b = .5 * p.diameter / k, height = 64 + 104 * p.depth;
  return { a, b, height, ovality: (sqrt(a / b) - 1) / .33, depthOffset: (height - 116) / 104, tuning: (131 * 131) / (a * b) * sqrt(116 / height) };
}

class Rim {
  constructor() {
    this.speed = this.grip = this.load = this.slip = this.colour = this.brake = 0;
    this.bristle = this.contact = this.dt = this.grain = 0;
    this.contactAngle = this.smooth = this.dragLoss = this.stretch = this.work = 0;
    this.sn = new Float64Array(4); this.cs = new Float64Array(4);
  }
  update(fs, n, angle, angular, radius, pressure, metal, engaged, alloy, tip) {
    this.dt = 1 / fs;
    const block = n * this.dt;
    this.speed += (angular * radius - this.speed) * -expm1(-block * 28);
    const v = abs(this.speed), moving = v / (.075 + v), force = engaged ? min(1, pressure) : 0;
    const friction = alloy.traction * tip.hold, ratio = v / (.12 + .65 * force * friction), skate = ratio * ratio / (1 + ratio * ratio);
    const excess = clamp((force - .78) / .22, 0, 1), squeeze = excess * excess * (3 - 2 * excess);
    const drive = force * moving * (1.19 - .67 * skate) * friction * (1 - .79 * squeeze);
    const follow = -expm1(-block * 35);
    this.load += (force * moving - this.load) * follow;
    this.slip += (skate - this.slip) * -expm1(-block * 18);
    const target = min(.8, drive), rate = target > this.grip ? (1.65 + force * 1.25 + 1.1 * this.grip) * tip.build : 32;
    this.grip += (target - this.grip) * -expm1(-block * rate);
    const drag = force * tip.brake * (.044 + .46 * (1 - moving) + 4.3 * squeeze + .48 * this.dragLoss);
    this.brake += (drag - this.brake) * follow;
    this.colour = clamp(.08 + .43 * metal + .46 * this.slip + .32 * force * moving + tip.hardness, .05, 1);
    this.contactAngle = angle;
    for (let k = 0; k < 4; k++) { this.sn[k] = sin((k + 2) * angle); this.cs[k] = cos((k + 2) * angle); }
    this.smooth = -expm1(-this.dt * 65);
    this.stretch = this.dt * 3800 * friction;
  }
  tick(amp, y) {
    this.contact += (this.load - this.contact) * this.smooth;
    if (this.load < 1e-8 && this.contact < 1e-8) { this.bristle = this.grain = this.dragLoss = this.work = 0; return; }
    let wall = 0;
    for (let k = 0; k < 4; k++) wall += (this.sn[k] * amp[2 * k] * y[2 * k] - this.cs[k] * amp[2 * k + 1] * y[2 * k + 1]) / (k + 2);
    wall *= 2;
    const relative = this.speed - .66 * wall, limit = .56 + .44 / (1 + 95 * relative * relative);
    this.bristle = (this.bristle + this.stretch * relative) / (1 + this.stretch * abs(relative) / limit);
    const power = this.bristle * wall;
    this.work += (max(0, power) - this.work) * this.smooth;
    this.dragLoss += (max(0, -power) - this.dragLoss) * this.smooth;
    this.grain += (abs(this.bristle) - this.grain) * this.smooth;
  }
}

class Sympathetic {
  constructor() { this.ax = this.ay = this.bx = this.by = this.left = this.right = this.dl = this.dr = 0; }
  update(dt, n, strike, rubbing, lossRate, rate, offset, link) {
    this.ax += strike;
    if (rubbing > 0) this.ay += max(0, rubbing - this.ay) * -expm1(-dt * 2.5);
    const angle = dt * rate * link, th = cos(angle), ex = sin(angle), cd = cos(dt * offset), sd = sin(dt * offset), loss = exp(-dt * lossRate);
    const x = th * this.bx + ex * this.ax, y = th * this.by + ex * this.ay;
    this.ax = loss * (th * this.ax - ex * this.bx); this.ay = loss * (th * this.ay - ex * this.by);
    this.bx = loss * (cd * x - sd * y); this.by = loss * (sd * x + cd * y);
    this.dl = (this.bx - this.left) / n; this.dr = (this.by - this.right) / n;
  }
  get activity() { return abs(this.ax) + abs(this.ay) + abs(this.bx) + abs(this.by); }
}

class Response {
  constructor() {
    this.sat = [0, 1, 2, 3].map(() => new Sympathetic());
    this.bodyX = 0; this.bodyY = 1; this.c = 1; this.s = 0; this.support = 1;
    this.bodyLevel = this.lo = this.weight = this.bodyFeed = this.bodyRelease = this.openingFeed = this.freeTime = this.drop = this.restore = this.activity = 0;
    this.colour = new Float64Array(4); this.tail = new Float64Array(4); this.release = new Float64Array(4);
  }
  update(m, fs, n, base, sustain, hit, rub, metal, link, held, brake) {
    const dt = n / fs, hz = .5 * base, w = 6.283185307179586 * min(hz / fs, .45);
    this.c = cos(w); this.s = sin(w);
    this.weight = clamp((hz - 21) / 7, 0, 1) * clamp((128 - hz) / 52, 0, 1);
    this.freeTime = held ? 0 : this.freeTime + dt;
    this.drop = exp(-((this.freeTime > 1.45 ? .32 : 0) + brake) / fs);
    this.restore = held ? -expm1(-3 / fs) : 0;
    this.bodyFeed = -expm1(-1 / (.31 * fs));
    this.bodyRelease = -expm1(-7.9 / (sustain * fs));
    this.openingFeed = -expm1(-1 / (.62 * fs));
    this.activity = this.bodyLevel + this.lo;
    for (let i = 0; i < 4; i++) {
      const a = 2 * i, b = a + 1;
      this.sat[i].update(dt, n, hit > 0 ? m.amp[a] + m.amp[b] : 0, rub > .0001 ? m.desired[a] + m.desired[b] : 0,
        (5.7 + 1.38 * i) / sustain, .83 + .39 * i, .36 + .17 * i + .25 * metal, link);
      this.activity = max(this.activity, this.sat[i].activity, this.tail[i], this.colour[i]);
      this.release[i] = -expm1(-((held ? 5.6 : 7.8) + 1.25 * i) / (sustain * fs));
    }
  }
  tick(m, out) {
    const rot = this.bodyX * this.c + this.bodyY * this.s;
    this.bodyY = this.bodyY * this.c - this.bodyX * this.s; this.bodyX = rot;
    const { x, y, amp, band } = m;
    this.lo += this.bodyFeed * (amp[0] + amp[1] - this.lo);
    this.bodyLevel += (this.lo > this.bodyLevel ? this.bodyFeed : this.bodyRelease) * (this.lo - this.bodyLevel);
    const coherent = .6 * x[0] * amp[0] + .4 * x[1] * amp[1];
    this.support = (this.support + this.restore * (1 - this.support)) * this.drop;
    out.body += this.weight * this.support * this.bodyLevel * this.bodyX * .93 + .34 * coherent * min(1, this.bodyLevel * 6);
    for (let i = 0; i < 4; i++) {
      const a = 2 * i + 2, b = a + 1;
      this.colour[i] += this.openingFeed * (amp[a] + amp[b] - this.colour[i]);
      this.tail[i] += (this.colour[i] > this.tail[i] ? this.openingFeed : this.release[i]) * (this.colour[i] - this.tail[i]);
      const glass = this.tail[i] * (1.95 + .17 * i), l = y[a] * band[a], r = y[b] * band[b];
      out.bloomL += glass * (.83 * l + .17 * r); out.bloomR += glass * (.17 * l + .83 * r);
      const s = this.sat[i]; s.left += s.dl; s.right += s.dr;
      const v = (s.left * y[2 * i] - s.right * x[2 * i]) * band[2 * i] * (i === 0 ? .47 : 1.03), pan = i === 0 ? .09 : i % 2 ? -.57 : .57;
      out.pairL += v * (1 - pan); out.pairR += v * (1 + pan);
    }
  }
}

class Line {
  constructor(size) { this.s = new Float32Array(size); this.n = size; this.clear(); }
  clear() { this.pos = this.valid = 0; this.filtered = 0; }
  read(lag) { if (lag > this.valid) return 0; let i = this.pos - lag; if (i < 0) i += this.n; return this.s[i]; }
  push(v) { this.s[this.pos] = v; if (++this.pos === this.n) this.pos = 0; if (this.valid < this.n) ++this.valid; }
}
const SIGNS = [1, -1, -1, 1, -1, 1, 1, -1];
class Chamber {
  constructor(fs) {
    this.lines = [31.13, 37.87, 41.71, 47.93, 53.47, 59.39, 65.99, 73.27].map(ms => new Line(max(3, Math.round(fs * .001 * ms) | 1)));
    this.lengths = this.lines.map(l => l.n / fs);
    this.taps = [11.3, 16.7, 23.9, 29.3, 37.1, 43.7].map(ms => max(1, Math.round(fs * .001 * ms)));
    this.early = new Line(this.taps[5] + 1);
    this.feedback = new Float64Array(8); this.v = new Float64Array(8);
    this.highpass = -expm1(-6.28318530718 * 115 / fs); this.air = -expm1(-6.28318530718 * 4200 / fs);
    this.warm = this.left = this.right = 0;
  }
  clear() { for (const l of this.lines) l.clear(); this.early.clear(); this.warm = 0; }
  set(amount) { const rt = .75 + 6.8 * amount * amount; for (let i = 0; i < 8; i++) this.feedback[i] = exp(-6.9077553 * this.lengths[i] / rt); }
  flush() { if (abs(this.warm) < 1e-25) this.warm = 0; for (const l of this.lines) if (abs(l.filtered) < 1e-25) l.filtered = 0; }
  tick(l, r) {
    const mid = .5 * (l + r), side = .5 * (l - r), v = this.v, t = this.taps, e = this.early;
    this.warm += this.highpass * (mid - this.warm);
    const input = mid - this.warm;
    const a = e.read(t[0]) * .38 - e.read(t[3]) * .24 + e.read(t[4]) * .19, b = e.read(t[1]) * .36 + e.read(t[2]) * .23 - e.read(t[5]) * .21;
    e.push(input);
    for (let i = 0; i < 8; i++) { const d = this.lines[i]; d.filtered += this.air * (d.read(d.n) - d.filtered); v[i] = d.filtered; }
    this.left = a + .34 * (v[0] + v[2] - v[4] + v[6]);
    this.right = b + .34 * (v[1] - v[3] + v[5] + v[7]);
    for (let step = 1; step < 8; step *= 2) for (let h = 0; h < 8; h += 2 * step) for (let j = h; j < h + step; j++) {
      const u = v[j]; v[j] = u + v[j + step]; v[j + step] = u - v[j + step];
    }
    for (let i = 0; i < 8; i++) {
      const inject = input + .36 * (i % 2 ? a : b) + (i % 2 ? side : -side);
      this.lines[i].push(.3535533905932738 * (this.feedback[i] * v[i] + SIGNS[i] * inject));
    }
  }
}

class Bowl {
  constructor(note = -1, channel = 0, velocity = 0, azimuth = 0, h = .5, order = 0, pointer = false) {
    const a = n => new Float64Array(n);
    this.x = a(MODES); this.y = a(MODES).fill(1); this.c = a(MODES).fill(1); this.s = a(MODES); this.pan = a(MODES); this.band = a(MODES).fill(1);
    this.amp = a(MODES); this.loss = a(MODES).fill(1); this.desired = a(MODES); this.feed = 0;
    this.gl = a(MODES); this.gr = a(MODES);
    this.response = new Response(); this.rim = new Rim();
    this.note = note; this.channel = channel; this.held = note >= 0; this.born = order;
    this.f0 = 440 * pow(2, (note - 69) / 12); this.hit = velocity; this.impactAngle = this.angle = this.manualAngle = azimuth; this.impactHeight = this.height = h;
    this.rub = this.target = this.pressure = this.pressAge = this.age = this.bend = this.onset = this.touch = this.idle = this.velocity = this.travel = 0;
    this.attackStep = 1; this.direction = 1; this.freshImpact = true; this.mouse = pointer;
    this.steering = this.spinning = this.away = this.performed = this.pressed = this.referenceVoice = this.latched = false;
    this.handSpin = this.handForce = -1; this.baseSpin = this.basePressure = 0;
    const focus = pointer ? .26 : 0;
    for (let i = 0; i < MODES; i++) {
      const o = (i >> 1) + 2;
      this.gl[i] = (.82 + focus * (i % 2 ? sin(o * -.37) : cos(o * -.37))) / .82;
      this.gr[i] = (.82 + focus * (i % 2 ? sin(o * .37) : cos(o * .37))) / .82;
    }
  }
  inject(i, dy) {
    const ax = this.x[i] * this.amp[i], ay = this.y[i] * this.amp[i] + dy, m = sqrt(ax * ax + ay * ay);
    this.amp[i] = m;
    if (m > 1e-15) { this.x[i] = ax / m; this.y[i] = ay / m; }
  }
  latch(shape, spin, force) {
    let rate = this.handSpin >= 0 ? this.handSpin : spin, push = this.handForce >= 0 ? this.handForce : force;
    if (this.steering) {
      const s = shell(shape), radius = .001 * Math.hypot(s.a * sin(this.angle), s.b * cos(this.angle));
      rate = min(1, abs(this.rim.speed) / (radius * TAU)); push = force * this.target;
      if (abs(this.rim.speed) > .005) this.direction = sign(this.rim.speed);
    }
    this.perform(rate, push); this.baseSpin = spin; this.basePressure = force; this.latched = true; this.pressed = false;
  }
  impact(energy, azimuth, h) { this.hit = min(1, this.hit + energy); this.impactAngle = azimuth; this.impactHeight = h; this.freshImpact = false; }
  perform(speed, pressure) { this.handSpin = speed; this.handForce = pressure; this.performed = true; this.steering = this.away = false; }
  drag(azimuth, energy) {
    const arc = wrap(azimuth - this.manualAngle);
    if (this.steering && this.target > 0 && energy > 0) {
      if (arc * this.travel < 0) this.travel = 0;
      this.travel += arc;
      if (abs(this.travel) > .04) this.direction = sign(this.travel);
    } else this.travel = 0;
    this.manualAngle = energy > 0 ? azimuth : this.angle;
    this.target = energy; this.away = energy <= 0; this.steering = true; this.performed = true; this.idle = 0;
  }
  update(p, fs, n, pitchBend) {
    const dt = n / fs, rim = this.rim;
    this.age += dt; this.idle += dt;
    if (this.idle >= .20) this.steering = false;
    const rate = this.handSpin >= 0 ? this.handSpin : p.spin, ready = this.idle >= .20 || this.handSpin >= 0;
    this.spinning = this.held && !this.away && !this.steering && ready && rate > 0;
    const surface = ALLOYS[p.shellType], tip = BEATERS[p.tipType];
    this.velocity += ((this.spinning ? this.direction * TAU * rate : 0) - this.velocity) * -expm1(-dt * 16);
    const before = this.angle;
    if (this.held) {
      if (this.steering) this.angle += wrap(this.manualAngle - this.angle) * -expm1(-dt * 60);
      else this.angle += this.velocity * dt;
      this.angle = wrap(this.angle);
    }
    this.bend += (pitchBend - this.bend) * -expm1(-dt * 110);
    const sh = shell(p), radius = .001 * Math.hypot(sh.a * sin(this.angle), sh.b * cos(this.angle));
    let angular = clamp(wrap(this.angle - before) / dt, -9, 9);
    const expression = this.mouse ? 0 : max(this.target, this.pressure);
    if (!this.spinning && !this.steering) angular = expression * 2.7;
    const press = this.handForce >= 0 ? this.handForce : p.pressure;
    const normal = press * (this.steering ? this.target : min(1.24, 1 + .55 * expression));
    const engaged = this.held && !this.away;
    rim.update(fs, n, this.angle, angular, radius, normal, p.metal, engaged, surface, tip);
    const rub = this.rub = rim.grip;
    const base = this.f0 * (this.referenceVoice ? p.tuningRatio : 1) * sh.tuning * pow(2, this.bend / 12), eccentric = sh.ovality;
    const scale = clamp(pow(PEAKS[0] / base, .31), .38, 1.21);
    const sustain = clamp((.18 + 29 * pow(1 - p.damping, 2) * scale * (.96 + .20 * p.metal)) * p.decayRatio / surface.loss, .18, 42);
    this.feed = -expm1(-(2.3 + 2 * rub) / fs);
    const hit = this.hit;
    if (hit > 0) {
      this.touch = clamp(.50 * p.force + .26 * hit + .14 * this.height + .10 * p.metal + tip.hardness, 0, 1);
      this.attackStep = 1 / (fs * (.0014 + .011 * (1 - this.touch) * (1 - this.touch)) * clamp(scale, .65, 1.1));
    }
    const touch = this.touch;
    let peak = 0;
    for (let k = 0; k < PAIRS; k++) {
      const curvature = k / (k + 1), ratio = k >= 1 && k <= 3 ? p.partial[k - 1] : 1;
      const freq = base * ratio * (PEAKS[k] / PEAKS[0]) * (1 + curvature * (surface.spacing + .21 * sh.depthOffset + .053 * (p.metal - .20) + .058 * (eccentric * eccentric - .16 * .16)));
      const split = surface.spread * (.5 * GAP[k] / PEAKS[k] + .022 * eccentric * eccentric / (1 + .43 * k));
      const decay = 6.907755 * (1 + (LOSSES[k] - 1) * (1.12 - .60 * p.metal)) / sustain;
      const orient = (k + 2) * this.angle + .34 * k, impactOrient = (k + 2) * this.impactAngle + .34 * k;
      const ca = cos(orient), level = .395 * WEIGHT[k] * (1 + curvature * (surface.brightness - 1));
      let impulse = 0;
      if (hit > 0) {
        const roll = freq / (240 + 3850 * touch * touch * touch), tint = k === 0 ? 1 : (.30 + .82 * touch + .55 * p.metal) / sqrt(1 + roll * roll);
        impulse = hit * level * (.18 + 1.08 * p.force) * tint;
      }
      for (let q = 0; q < 2; q++) {
        const i = 2 * k + q, hz = freq * (1 + (q ? 1 : -1) * split), w = TAU * min(hz / fs, .485);
        this.band[i] = clamp((.48 - hz / fs) * 20, 0, 1);
        const coupling = q ? 1 - ca * ca : ca * ca;
        this.pan[i] = (q ? 1 : -1) * (.065 + .034 * k);
        if (hit > 0) {
          const d = q ? sin(impactOrient) : cos(impactOrient), strike = impulse * (.135 + .86 * d * d) * (q ? .81 : 1.13);
          if (this.freshImpact) { this.amp[i] = strike; if (this.mouse) this.y[i] = copysign(1, d); }
          else this.inject(i, strike * copysign(1, d));
        }
        const body = k === 0 ? (q ? .70 : 1.14) : (.70 + .52 * rub), directivity = .29 + .94 * (1 - coupling);
        const spectrum = k === 0 ? 1 : (.44 + .94 * rim.colour + .65 * rim.grain), friction = clamp(.97 + .42 * rim.work - .24 * rim.dragLoss, .86, 1.1);
        this.desired[i] = level * rub * body * directivity * spectrum * friction * 1.18 / ((1 + .85 * k) * (q ? 1.11 : .94));
        peak = max(peak, this.amp[i]);
        const absorption = rim.brake * (.28 + 1.45 * (1 - coupling)) * (1 + curvature);
        this.loss[i] = exp(-(decay * (q ? 1.057 : 1) + absorption) / fs);
        this.c[i] = cos(w); this.s[i] = sin(w);
        if (this.amp[i] < 1e-25) this.amp[i] = 0; // Browsers can't switch denormals off.
      }
    }
    this.response.update(this, fs, n, base, sustain, hit, rub, p.metal, p.link, engaged, rim.brake);
    this.hit = 0; this.freshImpact = false;
    if (!this.held && peak < 1e-6 && rub < .0001 && this.response.activity < 1e-6) this.note = -1;
  }
  tick(out) {
    this.onset = min(1, this.onset + this.attackStep);
    const envelope = this.onset * this.onset * (3 - 2 * this.onset), { x, y, c, s, amp, loss, desired, band, pan, gl, gr, feed, rim } = this;
    rim.tick(amp, y);
    let l = 0, r = 0;
    const push = rim.bristle * rim.contact * .24 * rim.dt;
    for (let i = 0; i < MODES; i++) {
      if (i < 8 && this.held) {
        const k = i >> 1;
        this.inject(i, push * (i % 2 ? rim.cs[k] : -rim.sn[k]) / (k + 2));
      }
      const z = x[i] * c[i] + y[i] * s[i];
      y[i] = y[i] * c[i] - x[i] * s[i]; x[i] = z;
      amp[i] = (amp[i] + feed * max(0, desired[i] - amp[i])) * loss[i];
      const v = z * band[i] * amp[i] * envelope;
      l += v * (1 - pan[i]) * gl[i]; r += v * (1 + pan[i]) * gr[i];
    }
    out.l += l; out.r += r;
    this.response.tick(this, out);
  }
}

const shapeOut = v => { const x = .92 * v; return abs(x) <= .65 ? x : copysign(.65 + .27 * tanh((abs(x) - .65) / .27), x); };
const zero = o => { o.l = o.r = o.body = o.bloomL = o.bloomR = o.pairL = o.pairR = 0; return o; };

class Engine {
  constructor(fs) {
    this.fs = fs; this.v = { ...PARAMS }; for (const k in this.v) this.v[k] = f(this.v[k]);
    this.room = new Chamber(fs); this.slew = -expm1(-1 / (.026 * fs)); this.powerRate = -expm1(-1 / (.32 * fs));
    this.a = zero({}); this.b = zero({}); this.activity = new Float64Array(4); this.responsePeak = new Float64Array(4); this.motion = new Float64Array(4);
    this.silence(); this.queue = []; this.notes = []; this.serial = 0; this.remaining = 0; this.clock = 0; this.first = true; this.lastL = this.lastR = this.fadeL = this.fadeR = 0; this.fade = 0;
    this.lockArmed = this.unlock = this.panic = false; this.gain = this.gainStep = 0; this.meter = 0; this.cell = -1;
    this.dryPower = this.fullPower = 0; this.compensation = this.matchTarget = 1; this.colour = [0, 0, 0, 0, 0]; this.targets = [0, 0, 0, 0, 0];
    this.p = { metal: f(.20), oval: f(.16), depth: .5, damping: f(.24), force: f(.62), pressure: .75, spin: f(.4), diameter: 262, link: 0, shellType: 0, tipType: 0, tuningRatio: 1, decayRatio: 1, partial: [1, 1, 1] };
  }
  silence() { this.voices = Array.from({ length: 8 }, () => new Bowl()); this.fadeOut = Array.from({ length: 8 }, () => ({ bowl: null, left: 0, total: 0 })); }
  set(id, value) { if (id in this.v && Number.isFinite(value)) this.v[id] = f(value); }
  setLock(on) { this.lockArmed = on; if (!on) this.unlock = true; }
  post(type, angle = 0, height = .5, energy = 0) {
    if (type === 'mute') { this.lockArmed = false; this.panic = true; return; }
    if (this.queue.length < 256) this.queue.push({ type, angle: f(angle), height: f(height), energy: f(energy) });
  }
  start(note, channel, velocity, angle, h, pointer) {
    let pick = -1; const vs = this.voices;
    for (let i = 0; i < 8; i++) {
      const v = vs[i];
      if (v.latched || (v.pressed && v.held)) continue;
      if (pick < 0) pick = i;
      if (v.note < 0) { pick = i; break; }
      if (v.held !== vs[pick].held ? !v.held : v.born < vs[pick].born) pick = i;
    }
    if (pick < 0) pick = 0;
    const old = vs[pick];
    if (old.note >= 0 && old.age > 0) { old.held = false; const n = max(2, Math.trunc(this.fs * .008)); this.fadeOut[pick] = { bowl: old, left: n, total: n }; }
    return vs[pick] = new Bowl(note, channel, velocity, f(angle), f(h), ++this.serial, pointer);
  }
  noteOn(key, velocity) { this.notes.push([key, velocity]); }
  noteOff(key) { this.notes.push([key]); }
  playNotes() { for (const [key, velocity] of this.notes) velocity ? this.start(key, 1, f(velocity), .41, .62, false) : this.endNote(key); this.notes.length = 0; }
  endNote(key) { for (const v of this.voices) if (v.note === key && !v.mouse && v.held) v.held = false; }
  update() {
    const v = this.v, p = this.p; this.remaining = 32;
    const moving = v.motion > .5, step = moving ? Math.trunc(this.clock) % 8 : -1; this.cell = step;
    const mod = moving ? v['s' + (step + 1)] : 0, blend = this.first ? 1 : -expm1(-32 / (this.fs * .017));
    const smooth = (o, k, b) => { o[k] = f(o[k] + (f(b) - o[k]) * blend); };
    smooth(p, 'metal', unit(v.metal + v.metalMod * mod)); smooth(p, 'oval', unit(v.oval + v.ovalMod * mod));
    smooth(p, 'depth', v.depth); smooth(p, 'damping', v.damp); smooth(p, 'diameter', v.diameter);
    p.shellType = clamp(Math.trunc(v.alloy), 0, 4); p.tipType = clamp(Math.trunc(v.mallet), 0, 4);
    smooth(p, 'tuningRatio', v.fitHz / f(86.7)); smooth(p, 'decayRatio', v.fitLoss);
    for (let i = 0; i < 3; i++) smooth(p.partial, i, v['fit' + (i + 2)]);
    this.matchTarget = v.matched > .5 ? clamp(sqrt((this.dryPower + 1e-10) / (this.fullPower + 1e-10)), .16, 1) : 1;
    this.targets = [v.body, v.space, v.bloom, v.coupling, v.resonance];
    if (this.first) this.colour = this.targets.slice();
    p.link = f(this.colour[3]); this.room.set(this.colour[1]); this.room.flush();
    smooth(p, 'force', v.strike); smooth(p, 'pressure', v.pressure); p.spin = v.spin;
    if (this.first) this.gain = v.gain;
    this.gainStep = (v.gain - this.gain) * blend / 32; this.first = false;
    for (const b of this.voices) if (b.note >= 0) b.update(p, this.fs, 32, 0);
  }
  contacts() {
    const v = this.v;
    if (this.unlock) { this.unlock = false; for (const b of this.voices) if (b.latched) b.held = b.latched = false; }
    for (const b of this.voices) if (b.latched) {
      if (v.spin !== b.baseSpin) b.handSpin = b.baseSpin = v.spin;
      if (v.pressure !== b.basePressure) b.handForce = b.basePressure = v.pressure;
    }
    for (const c of this.queue) {
      const ringing = this.voices.find(b => b.mouse && b.note >= 0);
      if ((c.type === 'strike' || c.type === 'tap') && ringing) { ringing.impact(c.energy, c.angle, c.height); this.remaining = 0; continue; }
      if (c.type === 'press' && ringing) {
        const b = ringing, was = b.latched;
        b.latched = false; b.held = b.pressed = true; b.performed = was; b.pressAge = b.age;
        if (!was) { b.handSpin = b.handForce = -1; b.idle = 0; b.steering = false; }
        b.away = false; continue;
      }
      if (c.type === 'tap' || c.type === 'strike' || c.type === 'press') {
        const b = this.start(Math.trunc(v.key), 0, c.type === 'press' ? 0 : c.energy, c.angle, c.height, true);
        b.pressed = c.type === 'press';
        if (v.reference > .5) { b.f0 = PEAKS[0]; b.referenceVoice = true; }
        if (c.type === 'strike') b.held = false;
      } else for (const b of this.voices) if (b.note >= 0 && b.mouse && b.held && !b.latched) {
        if (c.type === 'release') {
          if (b.pressed && !b.performed && b.age - b.pressAge < .20) { b.impact(f(.86), b.angle, b.height); this.remaining = 0; }
          else if (b.pressed && this.lockArmed && !b.away && (b.performed || v.spin > 0)) { b.latch(this.p, v.spin, v.pressure); continue; }
          b.held = false;
        } else if (c.type === 'gesture') b.perform(unit(c.angle), unit(c.height));
        else if (c.type === 'lift') b.held = false;
        else b.drag(c.angle, c.energy);
      }
    }
    this.queue.length = 0;
    if (this.panic) {
      this.panic = this.lockArmed = false; this.silence(); this.room.clear(); this.meter = 0; this.responsePeak.fill(0);
      this.fadeL = this.lastL; this.fadeR = this.lastR; this.fade = 128;
    }
  }
  process(L, R) {
    this.contacts(); this.playNotes();
    const n = L.length, { fs, v, a, b, colour, slew, room } = this, act = this.activity.fill(0);
    const speed = v.motion > .5 ? v.rate / fs : 0; let peak = 0;
    if (speed === 0) this.clock = 0;
    for (let i = 0; i < n; i++) {
      if (this.remaining === 0) this.update();
      --this.remaining;
      this.clock += speed; if (this.clock >= 8) this.clock -= 8;
      zero(a);
      for (const bowl of this.voices) if (bowl.note >= 0) {
        if (bowl.age === 0) bowl.update(this.p, fs, this.remaining + 1, 0);
        bowl.tick(a);
      }
      for (const out of this.fadeOut) if (out.left) {
        zero(b);
        const t = out.left-- / out.total, k = t * t * (3 - 2 * t);
        if ((out.total - out.left) % 32 === 1) out.bowl.update(this.p, fs, 32, 0);
        out.bowl.tick(b);
        for (const key in a) a[key] += k * b[key];
        if (!out.left) out.bowl = null;
      }
      for (let j = 0; j < 5; j++) colour[j] += (this.targets[j] - colour[j]) * slew;
      let l = a.l, r = a.r;
      const bass = a.body * colour[0], hl = a.bloomL * colour[2], hr = a.bloomR * colour[2], kl = a.pairL * colour[3], kr = a.pairR * colour[3];
      room.tick(l + hl + kl, r + hr + kr);
      const wl = room.left * colour[1], wr = room.right * colour[1], fl = l + bass + hl + kl + wl, fr = r + bass + hr + kr + wr;
      this.dryPower += this.powerRate * (l * l + r * r - this.dryPower);
      this.fullPower += this.powerRate * (fl * fl + fr * fr - this.fullPower);
      this.compensation += (this.matchTarget - this.compensation) * slew * .28;
      l += colour[4] * (fl * this.compensation - l); r += colour[4] * (fr * this.compensation - r);
      act[0] = max(act[0], abs(bass)); act[1] = max(act[1], abs(wl), abs(wr)); act[2] = max(act[2], abs(hl), abs(hr)); act[3] = max(act[3], abs(kl), abs(kr));
      this.gain += this.gainStep;
      let x = shapeOut(this.gain * l), y = shapeOut(this.gain * r);
      if (this.fade > 0) { const k = this.fade-- / 128; x = x * (1 - k) + this.fadeL * k; y = y * (1 - k) + this.fadeR * k; }
      this.lastL = x; this.lastR = y; L[i] = x; R[i] = y;
      peak = max(peak, abs(x), abs(y));
    }
    if (this.dryPower < 1e-30) this.dryPower = 0;
    if (this.fullPower < 1e-30) this.fullPower = 0;
    this.meter = max(peak, this.meter * exp(-n / (.15 * fs)));
    const fall = exp(-n / (.20 * fs));
    for (let j = 0; j < 4; j++) this.responsePeak[j] = max(act[j] * colour[4] * this.gain, this.responsePeak[j] * fall);
  }
  // What the picture needs: the mallet, the wall's movement and the meters.
  view() {
    let m = null;
    for (const v of this.voices) if (v.note >= 0 && v.held && !v.away && (v.spinning || v.steering || v.handSpin >= 0) &&
      (!m || (v.mouse && !m.mouse) || (v.mouse === m.mouse && v.born > m.born))) m = v;
    const motion = [0, 0, 0, 0];
    for (let j = 0; j < 4; j++) {
      let s = 0; const k = j ^ 1;
      for (const v of this.voices) if (v.note >= 0) s += v.amp[j] * (v.x[j] * v.x[k] + v.y[j] * v.y[k]) * (j % 2 ? 1 : -1);
      motion[j] = clamp(s, -.8, .8);
    }
    const latched = !!m && m.latched;
    return { motion, meter: this.meter, cell: this.cell, metal: this.p.metal, oval: this.p.oval, levels: Array.from(this.responsePeak), armed: this.lockArmed, locked: latched,
      angle: m && !(m.steering && m.target <= .05) ? m.angle : null, speed: m ? m.rim.speed : 0, load: m ? m.rim.contact : 0,
      rpm: m ? abs(m.velocity) * 60 / TAU : 0, pressure: m && m.handForce >= 0 ? m.handForce : this.p.pressure, rate: latched ? m.handSpin : null };
  }
}

if (typeof registerProcessor === 'function') {
  registerProcessor('sound-bowl', class extends AudioWorkletProcessor {
    constructor() {
      super(); this.engine = new Engine(sampleRate); this.count = 0;
      this.port.onmessage = ({ data }) => {
        const e = this.engine;
        if (data.set) for (const k in data.set) e.set(k, data.set[k]);
        if (data.post) e.post(...data.post);
        if ('lock' in data) e.setLock(data.lock);
        if (data.on) e.noteOn(...data.on);
        if (data.off) e.noteOff(data.off);
      };
    }
    process(_, [out]) {
      const L = out[0], R = out[1] || (this.spare ||= new Float32Array(L.length));
      this.engine.process(L, R);
      if ((this.count += L.length) >= sampleRate / 40) { this.count = 0; this.port.postMessage(this.engine.view()); }
      return true;
    }
  });
} else globalThis.SoundBowlEngine = Engine;
})();
