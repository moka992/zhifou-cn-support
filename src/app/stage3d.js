// 3D stages for the 知否运势 web tools, ported from the app's RealityKit scenes
// (Oracle/Dice3D.swift, IChing/IChingCoins.swift, Oracle/StageFraming.swift):
//   • CoinStage — bronze cash coins on a paper bagua mat (I Ching) or gold sun-and-moon
//     coins on plain paper (coin flip). The result is decided first; the throw is
//     choreographed to land on it, as in the app.
//   • DiceStage — a paper-lined tray with real rigid-body dice (cannon-es). The result
//     is whatever face lands up.
import * as THREE from './vendor/three.module.min.js';
import * as CANNON from './vendor/cannon-es.js';

const BASE = new URL('.', import.meta.url).href;
const dark = () => matchMedia('(prefers-color-scheme: dark)').matches;
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const rgb = (r, g, b) => new THREE.Color().setRGB(r, g, b, THREE.SRGBColorSpace);
const THEME = {
  table: d => (d ? rgb(0.082, 0.071, 0.227) : rgb(0.953, 0.925, 0.969)),
  paper: d => (d ? rgb(0.149, 0.125, 0.286) : rgb(0.995, 0.99, 1.0)),
};

// ---------- Shared renderer pieces ----------
const loader = new THREE.TextureLoader();
const texCache = new Map();
function texture(name, color = true) {
  const key = name + color;
  if (!texCache.has(key)) {
    texCache.set(key, new Promise((res, rej) => loader.load(BASE + name, t => {
      if (color) t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      res(t);
    }, undefined, rej)));
  }
  return texCache.get(key);
}

/** A bright, neutral photographic studio, as in the app, so metal reflects soft light. */
function studio(renderer, kind) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 256);
  if (kind === 'coin') {
    grad.addColorStop(0, 'rgb(209,204,219)'); grad.addColorStop(0.5, 'rgb(133,128,148)'); grad.addColorStop(1, 'rgb(77,71,92)');
  } else {
    grad.addColorStop(0, 'rgb(217,212,230)'); grad.addColorStop(1, 'rgb(102,97,117)');
  }
  g.fillStyle = grad; g.fillRect(0, 0, 512, 256);
  g.shadowColor = '#fff'; g.shadowBlur = 18;
  const boxes = kind === 'coin' ? [[60, 30, 120, 46, 1], [300, 24, 150, 40, 0.9], [200, 92, 70, 26, 0.7]] : [[80, 30, 140, 40, 1], [320, 40, 90, 30, 1]];
  for (const [x, y, w, h, a] of boxes) { g.fillStyle = kind === 'coin' ? `rgba(255,255,255,${a})` : 'rgb(255,242,224)'; g.fillRect(x, y, w, h); }
  const t = new THREE.CanvasTexture(c);
  t.mapping = THREE.EquirectangularReflectionMapping;
  t.colorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromEquirectangular(t).texture;
  pmrem.dispose(); t.dispose();
  return env;
}

class Stage {
  constructor(host, kind) {
    this.host = host;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.canvas = this.renderer.domElement;
    this.canvas.className = 'stage-canvas';
    host.prepend(this.canvas);
    this.scene = new THREE.Scene();
    this.scene.environment = studio(this.renderer, kind);
    this.camera = new THREE.PerspectiveCamera(36, 1, 0.05, 80);
    this.aspect = 0;
    this.running = false;
    this.last = 0;
    this.dark = dark();
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(host);
    this.mq = matchMedia('(prefers-color-scheme: dark)');
    this.onTheme = () => { this.dark = this.mq.matches; this.applyTheme(); this.render(); };
    this.mq.addEventListener('change', this.onTheme);
  }
  resize() {
    const w = Math.max(1, this.host.clientWidth), h = Math.max(1, this.host.clientHeight);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.fit(w / h);
    this.render();
  }
  /** The app treats the field of view as the view's wider dimension. */
  setFov(fov, aspect) {
    const t = Math.tan(fov * Math.PI / 360);
    this.camera.fov = aspect >= 1 ? 2 * Math.atan(t / aspect) * 180 / Math.PI : fov;
    this.camera.updateProjectionMatrix();
  }
  /** StageFraming.eye: the nearest camera along `direction` that keeps every point in view. */
  frame(points, target, direction, fov, aspect, margin = 0.9) {
    const a = Math.max(0.2, Math.min(5, aspect));
    const wide = Math.tan(fov * Math.PI / 360) * margin;
    const tanX = a >= 1 ? wide : wide * a, tanY = a >= 1 ? wide / a : wide;
    const back = direction.clone().normalize(), forward = back.clone().negate();
    const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
    const up = new THREE.Vector3().crossVectors(right, forward);
    const fits = d => {
      const eye = target.clone().addScaledVector(back, d);
      for (const p of points) {
        const v = p.clone().sub(eye), z = v.dot(forward);
        if (z <= 0.05) return false;
        if (Math.abs(v.dot(right)) / z > tanX || Math.abs(v.dot(up)) / z > tanY) return false;
      }
      return true;
    };
    let lo = 0.3, hi = 60;
    if (fits(hi)) for (let i = 0; i < 30; i++) { const mid = (lo + hi) / 2; if (fits(mid)) hi = mid; else lo = mid; }
    this.setFov(fov, aspect);
    this.camera.position.copy(target).addScaledVector(back, hi);
    this.camera.lookAt(target);
  }
  static box(x, z, h) {
    const out = [];
    for (const sx of [-x, x]) for (const sz of [-z, z]) for (const y of [0, h]) out.push(new THREE.Vector3(sx, y, sz));
    return out;
  }
  lights(keyFrom, rimAt, rimColor, keyIntensity = 2.6, rimIntensity = 2.2) {
    const key = new THREE.DirectionalLight(rgb(1, 0.98, 0.95), keyIntensity);
    key.position.set(...keyFrom);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    const s = key.shadow.camera; s.left = -3; s.right = 3; s.top = 3; s.bottom = -3; s.near = 0.5; s.far = 12;
    key.shadow.bias = -0.0004; key.shadow.normalBias = 0.01; key.shadow.radius = 3;
    this.scene.add(key);
    const rim = new THREE.PointLight(rimColor, rimIntensity, 9, 1);
    rim.position.set(...rimAt);
    this.scene.add(rim);
  }
  render() { if (this.ready) this.renderer.render(this.scene, this.camera); }
  start() {
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    const tick = now => {
      if (!this.running) return;
      const dt = Math.min(0.05, (now - this.last) / 1000);
      this.last = now;
      const busy = this.step(dt);
      this.render();
      if (busy) requestAnimationFrame(tick); else this.running = false;
    };
    requestAnimationFrame(tick);
  }
  dispose() {
    this.running = false;
    this.ro.disconnect();
    this.mq.removeEventListener('change', this.onTheme);
    this.renderer.dispose();
    this.canvas.remove();
  }
}

// =========================================================== Coins
const COIN_R = 0.5, COIN_T = 0.07;

/** A cash coin (disc with a square hole) or a plain disc, with a bevelled rim. Groups: 0 top face, 1 reverse, 2 rim. */
function coinGeometry(R, T, hole) {
  const segments = 128, hw = R * hole, bevel = T * 0.32, rf = R - bevel;
  const pos = [], nrm = [], uv = [], idx = [];
  const groups = [];
  const angle = i => i / segments * 2 * Math.PI;
  const square = a => { const c = Math.cos(a), s = Math.sin(a), k = hw / Math.max(Math.abs(c), Math.abs(s)); return [c * k, s * k]; };
  const tri = (a, b, c, n) => {
    const A = new THREE.Vector3(...pos.slice(a * 3, a * 3 + 3)), B = new THREE.Vector3(...pos.slice(b * 3, b * 3 + 3)), C = new THREE.Vector3(...pos.slice(c * 3, c * 3 + 3));
    const cr = new THREE.Vector3().crossVectors(B.sub(A), C.sub(A));
    if (cr.dot(n) >= 0) idx.push(a, b, c); else idx.push(a, c, b);
  };
  const face = top => {
    const start = idx.length, base = pos.length / 3;
    const y = top ? T / 2 : -T / 2, n = new THREE.Vector3(0, top ? 1 : -1, 0);
    for (let i = 0; i <= segments; i++) {
      const a = angle(i);
      const outer = [Math.cos(a) * rf, Math.sin(a) * rf];
      const inner = hole > 0 ? square(a) : [0, 0];
      for (const p of [outer, inner]) {
        pos.push(p[0], y, p[1]); nrm.push(0, n.y, 0);
        uv.push((p[0] / R + 1) / 2, top ? (-p[1] / R + 1) / 2 : (p[1] / R + 1) / 2);
      }
    }
    for (let i = 0; i < segments; i++) {
      const o0 = base + i * 2, i0 = o0 + 1, o1 = o0 + 2, i1 = o0 + 3;
      tri(o0, o1, i0, n); if (hole > 0) tri(i0, o1, i1, n);
    }
    groups.push([start, idx.length - start, top ? 0 : 1]);
  };
  face(true); face(false);
  const start = idx.length, base = pos.length / 3;
  const rings = [[rf, T / 2, 1.6], [R - bevel * 0.3, T / 2 - bevel * 0.3, 0.8], [R, T / 2 - bevel, 0.15], [R, -T / 2 + bevel, -0.15], [R - bevel * 0.3, -T / 2 + bevel * 0.3, -0.8], [rf, -T / 2, -1.6]];
  for (let i = 0; i <= segments; i++) {
    const a = angle(i), c = Math.cos(a), s = Math.sin(a);
    rings.forEach(([r, y, up], k) => {
      pos.push(c * r, y, s * r);
      const v = new THREE.Vector3(c, up, s).normalize(); nrm.push(v.x, v.y, v.z);
      uv.push(i / segments, k / (rings.length - 1));
    });
  }
  const rc = rings.length;
  for (let i = 0; i < segments; i++) for (let k = 0; k < rc - 1; k++) {
    const a = base + i * rc + k, b = a + 1, c = a + rc, d = c + 1;
    const out = new THREE.Vector3(Math.cos(angle(i)), 0, Math.sin(angle(i)));
    tri(a, c, b, out); tri(b, c, d, out);
  }
  if (hole > 0) for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const inward = new THREE.Vector3(-dx, 0, -dz), b0 = pos.length / 3;
    const along = [dz * hw, 0, dx * hw], centre = [dx * hw, 0, dz * hw];
    for (const [sa, sy] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
      pos.push(centre[0] + sa * along[0], sy * T / 2, centre[2] + sa * along[2]); nrm.push(inward.x, 0, inward.z); uv.push(0, 0);
    }
    tri(b0, b0 + 1, b0 + 2, inward); tri(b0 + 1, b0 + 3, b0 + 2, inward);
  }
  groups.push([start, idx.length - start, 2]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  for (const [s, c, m] of groups) g.addGroup(s, c, m);
  return g;
}

const coinKits = new Map();
async function coinKit(style) {
  if (coinKits.has(style)) return coinKits.get(style);
  const kit = (async () => {
    const [front, back] = style === 'cash' ? ['yang', 'yin'] : ['sun', 'moon'];
    const rim = new THREE.MeshStandardMaterial({ color: rgb(0.98, 0.78, 0.45), metalness: 1, roughness: 0.22, side: THREE.DoubleSide });
    const face = async side => {
      const [map, normalMap, orm] = await Promise.all([texture(`coins/${side}_color.webp`), texture(`coins/${side}_normal.webp`, false), texture(`coins/${side}_orm.webp`, false)]);
      return new THREE.MeshStandardMaterial({ map, normalMap, aoMap: orm, roughnessMap: orm, metalness: 1, roughness: 1 });
    };
    const [a, b, mat] = await Promise.all([face(front), face(back), texture(`coins/mat_${style === 'cash' ? 'paper' : 'plain'}.webp`)]);
    return { materials: [a, b, rim], geometry: coinGeometry(COIN_R, COIN_T, style === 'cash' ? 0.25 : 0), mat };
  })();
  coinKits.set(style, kit);
  return kit;
}

const easeQuat = (axis, angle) => new THREE.Quaternion().setFromAxisAngle(axis, angle);
function restRotation(up, yaw) {
  const face = easeQuat(new THREE.Vector3(1, 0, 0), up ? 0 : Math.PI);
  return easeQuat(new THREE.Vector3(0, 1, 0), yaw).multiply(face);
}

/** One coin's throw: a high tumbling arc, then a bounce and an Euler's-disk wobble (CoinAnimation in the app). */
class CoinAnimation {
  constructor(o) { Object.assign(this, o); this.t = 0; this.landed = false; }
  get finished() { return this.t >= this.delay + this.flight + this.settle; }
  advance(dt, obj) {
    this.t += dt;
    const local = this.t - this.delay;
    if (local <= 0) { obj.position.copy(this.startPos); obj.quaternion.copy(this.startRot); return; }
    if (local < this.flight) {
      const u = local / this.flight, ease = u * u * (3 - 2 * u);
      obj.position.lerpVectors(this.startPos, this.end, ease);
      obj.position.y += this.apex * 4 * u * (1 - u);
      const spinEase = 1 - (1 - u) * (1 - u);
      const base = this.startRot.clone().slerp(this.endRot, ease);
      obj.quaternion.copy(easeQuat(this.spinAxis, 2 * Math.PI * this.turns * spinEase).multiply(base));
      return;
    }
    this.landed = true;
    const s = Math.min(local - this.flight, this.settle), k = s / Math.max(this.settle, 0.001);
    const bounce = 0.14 * Math.exp(-5.5 * s) * Math.abs(Math.sin(10 * s));
    const tilt = 0.3 * Math.exp(-3.4 * s) * (1 - k * k);
    const phi = this.precession + 9 * s + 22 * s * s;
    const wobble = easeQuat(new THREE.Vector3(Math.cos(phi), 0, Math.sin(phi)), tilt);
    obj.quaternion.copy(wobble.multiply(this.endRot));
    obj.position.set(this.end.x, this.end.y + bounce + Math.sin(tilt) * COIN_R * 0.6, this.end.z);
  }
}

export class CoinStage extends Stage {
  constructor(host, { style = 'cash', count = 3, onLand = () => {} } = {}) {
    super(host, 'coin');
    this.style = style; this.count = count; this.onLand = onLand;
    this.coins = []; this.anims = []; this.faces = Array(count).fill(true);
    this.slots = CoinStage.layout(count, 1);
  }
  static layout(n, aspect) {
    if (n <= 1) return [[0, 0]];
    const gap = 1.3;
    let cols = n, best = Infinity;
    for (let c = 1; c <= n; c++) {
      const rows = Math.ceil(n / c), width = (c - 1) * gap + 1, depth = ((rows - 1) * gap + 1) * 0.8;
      const score = Math.abs(Math.log((width / depth) / Math.max(aspect, 0.2)));
      if (score < best - 0.0001) { best = score; cols = c; }
    }
    const rows = Math.ceil(n / cols), out = [];
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / cols), inRow = row === rows - 1 ? n - row * cols : cols, col = i % cols;
      out.push([(col - (inRow - 1) / 2) * gap + Math.sin(i * 2.3) * 0.06, (row - (rows - 1) / 2) * gap + Math.cos(i * 1.7) * 0.06]);
    }
    return out;
  }
  get apexRange() { return this.count === 1 ? [1.5, 1.9] : [0.95, 1.2]; }
  async build() {
    const kit = await coinKit(this.style);
    this.kit = kit;
    this.scene.environmentIntensity = 0.75;
    this.table = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: THEME.table(this.dark), roughness: 0.85 }));
    this.table.rotation.x = -Math.PI / 2; this.table.position.y = -0.002; this.table.receiveShadow = true;
    this.scene.add(this.table);
    this.mat = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ color: THEME.paper(this.dark), map: kit.mat, roughness: 0.85 }));
    this.mat.rotation.x = -Math.PI / 2; this.mat.receiveShadow = true;
    this.scene.add(this.mat);
    this.lights([-1.6, 4.0, 2.2], [2.2, 1.4, -2.0], rgb(0.85, 0.82, 1.0), 2.8, 2.4);
    this.setCount(this.count, true);
    this.ready = true;
    this.resize();
  }
  applyTheme() {
    if (!this.table) return;
    this.table.material.color.copy(THEME.table(this.dark));
    this.mat.material.color.copy(THEME.paper(this.dark));
  }
  setCount(n, force) {
    n = Math.max(1, n);
    if (!force && n === this.coins.length) return;
    while (this.coins.length < n) {
      const m = new THREE.Mesh(this.kit.geometry, this.kit.materials);
      m.castShadow = true; m.receiveShadow = true;
      this.scene.add(m); this.coins.push(m);
    }
    while (this.coins.length > n) this.scene.remove(this.coins.pop());
    this.count = n; this.anims = Array(n).fill(null); this.faces = Array(n).fill(true);
    this.aspect = 0; this.fit(this.camera.aspect || 1);
    this.rest(this.faces);
    this.render();
  }
  fit(aspect) {
    if (!this.kit || !(aspect > 0) || Math.abs(aspect - this.aspect) < 0.01) return;
    if (this.anims.some(Boolean)) { this.pendingAspect = aspect; return; }
    this.aspect = aspect;
    this.slots = CoinStage.layout(this.count, aspect);
    const jitter = 0.14;
    const hx = Math.max(...this.slots.map(s => Math.abs(s[0]))) + COIN_R + jitter;
    const hz = Math.max(...this.slots.map(s => Math.abs(s[1]))) + COIN_R + jitter;
    const height = this.count === 1 ? 0.45 : this.apexRange[1] + COIN_R;
    this.frame(Stage.box(hx, hz, height), new THREE.Vector3(0, 0, 0.05), new THREE.Vector3(0, 3.3, 2.5), 36, aspect, this.count === 1 ? 0.95 : 0.9);
    const side = Math.max(5.2, 2 * Math.max(hx, hz) + 2.6);   // wider than the view, so the mat has no visible edge
    this.mat.scale.set(side, side, 1);
    this.rest(this.faces);
  }
  rest(faces) {
    this.faces = faces;
    this.coins.forEach((c, i) => {
      const [x, z] = this.slots[i] ?? [0, 0];
      c.position.set(x, COIN_T / 2, z);
      c.quaternion.copy(restRotation(faces[i] ?? true, i * 0.7));
    });
  }
  /** Throws the coins so that they land showing `faces` (true = front side up). Resolves when they settle. */
  toss(faces) {
    const quick = reduceMotion();
    this.faces = faces;
    const rand = (a, b) => a + Math.random() * (b - a);
    this.anims = this.coins.map((coin, i) => {
      const [sx, sz] = this.slots[i];
      const axisAngle = rand(0, 2 * Math.PI);
      return new CoinAnimation({
        delay: i * 0.09, flight: (quick ? 0.45 : 1.0) + i * 0.08, settle: quick ? 0.25 : 1.0,
        startPos: coin.position.clone(), startRot: coin.quaternion.clone(),
        end: new THREE.Vector3(sx + rand(-0.12, 0.12), COIN_T / 2, sz + rand(-0.12, 0.12)),
        apex: quick ? 0.3 : rand(...this.apexRange),
        endRot: restRotation(faces[i], rand(0, 2 * Math.PI)),
        spinAxis: new THREE.Vector3(Math.cos(axisAngle), 0.15, Math.sin(axisAngle)).normalize(),
        turns: quick ? 0 : 3 + Math.floor(Math.random() * 3),
        precession: rand(0, 2 * Math.PI),
      });
    });
    return new Promise(res => { this.done = res; this.start(); });
  }
  step(dt) {
    let busy = false;
    this.anims.forEach((a, i) => {
      if (!a) return;
      const before = a.landed;
      a.advance(dt, this.coins[i]);
      if (a.landed && !before) this.onLand(i);
      if (a.finished) this.anims[i] = null; else busy = true;
    });
    if (!busy) {
      if (this.pendingAspect) { const p = this.pendingAspect; this.pendingAspect = 0; this.fit(p); }
      if (this.done) { const d = this.done; this.done = null; d(); }
    }
    return busy;
  }
}

// =========================================================== Dice
export const DIE_KINDS = {
  d4: { sides: 4, jewel: 0xC2416B }, d6: { sides: 6, jewel: 0xF7F4FB, k: 0.92 }, d8: { sides: 8, jewel: 0x2D6FD6 },
  d10: { sides: 10, jewel: 0x16857A }, d12: { sides: 12, jewel: 0xA9781F }, d20: { sides: 20, jewel: 0x6B4EE6 }, d100: { sides: 10, jewel: 0x4B3AA8 },
};
const hex = (n, k = 1) => `rgb(${Math.round(((n >> 16) & 255) * k)},${Math.round(((n >> 8) & 255) * k)},${Math.round((n & 255) * k)})`;

/** Polyhedron.make: vertices, faces (counter-clockwise from outside), normals and face values. */
function polyhedron(sides) {
  const phi = (1 + Math.sqrt(5)) / 2;
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const cube = () => [-1, 1].flatMap(x => [-1, 1].flatMap(y => [-1, 1].map(z => V3(x, y, z))));
  const icosa = () => { const o = []; for (const a of [-1, 1]) for (const b of [-1, 1]) o.push(V3(0, a * phi, b), V3(a * phi, b, 0), V3(b, 0, a * phi)); return o; };
  const dodeca = () => { const o = cube(); for (const a of [-1, 1]) for (const b of [-1, 1]) o.push(V3(0, a / phi, b * phi), V3(a / phi, b * phi, 0), V3(b * phi, 0, a / phi)); return o; };
  let V = [], N = [];
  const outward = (v, p) => { const n = v.clone().normalize(); return n.dot(p) >= 0 ? n : n.negate(); };
  switch (sides) {
    case 4: V = [V3(1, 1, 1), V3(1, -1, -1), V3(-1, 1, -1), V3(-1, -1, 1)]; N = V.map(v => v.clone().normalize().negate()); break;
    case 6: V = cube(); N = [V3(1, 0, 0), V3(-1, 0, 0), V3(0, 1, 0), V3(0, -1, 0), V3(0, 0, 1), V3(0, 0, -1)]; break;
    case 8: V = [V3(1, 0, 0), V3(-1, 0, 0), V3(0, 1, 0), V3(0, -1, 0), V3(0, 0, 1), V3(0, 0, -1)]; N = cube().map(v => v.normalize()); break;
    case 10: {
      const h = 1.05, z = h * (1 - Math.cos(Math.PI / 5)) / (1 + Math.cos(Math.PI / 5));
      V = [V3(0, h, 0), V3(0, -h, 0)];
      for (let k = 0; k < 5; k++) { const a = k * 2 * Math.PI / 5; V.push(V3(Math.cos(a), z, Math.sin(a))); }
      for (let k = 0; k < 5; k++) { const a = k * 2 * Math.PI / 5 + Math.PI / 5; V.push(V3(Math.cos(a), -z, Math.sin(a))); }
      for (let k = 0; k < 5; k++) {
        const top = V[0], u0 = V[2 + k], u1 = V[2 + (k + 1) % 5];
        N.push(outward(new THREE.Vector3().crossVectors(u0.clone().sub(top), u1.clone().sub(top)), u0.clone().add(u1).add(top).divideScalar(3)));
        const bot = V[1], l0 = V[7 + k], l1 = V[7 + (k + 1) % 5];
        N.push(outward(new THREE.Vector3().crossVectors(l0.clone().sub(bot), l1.clone().sub(bot)), l0.clone().add(l1).add(bot).divideScalar(3)));
      }
      break;
    }
    case 12: V = dodeca(); N = icosa().map(v => v.normalize()); break;
    default: V = icosa(); N = dodeca().map(v => v.normalize());
  }
  const scale = 1 / Math.max(...V.map(v => v.length()));
  V = V.map(v => v.multiplyScalar(scale));
  const faces = N.map(n => {
    const dots = V.map(v => v.dot(n)), top = Math.max(...dots);
    const ids = dots.map((d, i) => (d > top - 1e-3 ? i : -1)).filter(i => i >= 0);
    const centre = ids.reduce((s, i) => s.add(V[i]), new THREE.Vector3()).divideScalar(ids.length);
    let first = ids[0];
    for (const i of ids) if (V[i].distanceTo(centre) > V[first].distanceTo(centre) + 1e-4) first = i;
    const e1 = V[first].clone().sub(centre).normalize(), e2 = new THREE.Vector3().crossVectors(n, e1);
    const ang = i => { const d = V[i].clone().sub(centre); let t = Math.atan2(d.dot(e2), d.dot(e1)); if (t < -1e-4) t += 2 * Math.PI; return t; };
    return ids.sort((a, b) => ang(a) - ang(b));
  });
  const values = Array(N.length).fill(0);
  if (sides === 4) values.splice(0, 4, 1, 2, 3, 4);
  else {
    const used = new Set(); let pair = 0;
    N.forEach((n, i) => {
      if (used.has(i)) return;
      let j = N.findIndex((m, k) => k !== i && !used.has(k) && m.dot(n) < -0.99); if (j < 0) j = i;
      used.add(i); used.add(j);
      if (sides === 10) { values[i] = pair; values[j] = 9 - pair; } else { values[i] = pair + 1; values[j] = sides - pair; }
      pair++;
    });
  }
  return { vertices: V, faces, normals: N, values, readsDown: sides === 4 };
}

function restingFace(poly, q) {
  let best = 0, bestDot = -2;
  poly.normals.forEach((n, i) => { const y = n.clone().applyQuaternion(q).y * (poly.readsDown ? -1 : 1); if (y > bestDot) { bestDot = y; best = i; } });
  return { face: best, flatness: bestDot };
}

/** DieAtlas: every face of a die drawn into one texture, with UVs. */
function dieArt(poly, kind, tens) {
  const cell = 256, cols = Math.ceil(Math.sqrt(poly.faces.length)), rows = Math.ceil(poly.faces.length / cols);
  const W = cols * cell, H = rows * cell;
  const outline = f => {
    const ids = poly.faces[f], n = poly.normals[f];
    const centre = ids.reduce((s, i) => s.add(poly.vertices[i]), new THREE.Vector3()).divideScalar(ids.length);
    const e1 = poly.vertices[ids[0]].clone().sub(centre).normalize(), e2 = new THREE.Vector3().crossVectors(e1, n);
    const local = ids.map(i => { const d = poly.vertices[i].clone().sub(centre); return [d.dot(e2), d.dot(e1)]; });
    const maxR = Math.max(...local.map(p => Math.hypot(p[0], p[1])));
    const s = cell / 2 * 0.92 / maxR, col = f % cols, row = Math.floor(f / cols);
    const ox = col * cell + cell / 2, oy = row * cell + cell / 2 + (ids.length === 4 && poly.vertices.length === 12 ? cell * 0.08 : 0);
    return local.map(([x, y]) => { const px = ox + x * s, py = oy - y * s; return { x: px, y: py, u: px / W, v: 1 - py / H }; });
  };
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const spec = DIE_KINDS[kind];
  g.fillStyle = hex(spec.jewel, spec.k ?? 0.82); g.fillRect(0, 0, W, H);
  const ink = kind === 'd6' ? 'rgb(107,79,230)' : '#fff';
  const font = sz => `700 ${sz}px ui-rounded, "SF Pro Rounded", "Arial Rounded MT Bold", system-ui, -apple-system, sans-serif`;
  const text = (s, x, y, size, rot = 0, underline = false) => {
    g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = ink; g.font = font(size); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(s, 0, size * 0.04);
    if (underline) { const w = g.measureText(s).width; g.fillRect(-w / 2, size * 0.46, w, size * 0.07); }
    g.restore();
  };
  const uvs = [];
  poly.faces.forEach((ids, f) => {
    const pts = outline(f); uvs.push(pts);
    const cx = pts.reduce((s, p) => s + p.x, 0) / pts.length, cy = pts.reduce((s, p) => s + p.y, 0) / pts.length;
    g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.closePath();
    g.fillStyle = hex(spec.jewel); g.fill();
    const inr = Math.min(...pts.map((a, i) => { const b = pts[(i + 1) % pts.length], abx = b.x - a.x, aby = b.y - a.y; return Math.abs((cx - a.x) * aby - (cy - a.y) * abx) / Math.max(0.001, Math.hypot(abx, aby)); }));
    if (poly.readsDown) {
      ids.forEach((vi, k) => { const dx = pts[k].x - cx, dy = pts[k].y - cy; text(String(poly.values[vi]), cx + dx * 0.52, cy + dy * 0.52, inr * 0.62, Math.atan2(dx, -dy)); });
    } else if (poly.faces.length === 6) {
      const n = poly.values[f], o = inr * 0.62, r = o * 0.26;
      const map = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
      g.fillStyle = ink;
      for (const [x, y] of map[n]) { const rr = n === 1 ? r * 1.5 : r; g.beginPath(); g.arc(cx + x * o * 0.72, cy + y * o * 0.72, rr, 0, 2 * Math.PI); g.fill(); }
    } else {
      const v = poly.values[f], label = tens ? String(v * 10).padStart(2, '0') : String(v);
      text(label, cx, cy, inr * (tens ? 0.78 : label.length > 1 ? 0.95 : 1.15), 0, !tens && (v === 6 || v === 9) && poly.faces.length > 8);
    }
  });
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { tex, uvs };
}

const DIE_R = sides => (sides === 4 ? 0.15 : sides === 6 ? 0.135 : 0.125);
const dieParts = new Map();
function diePart(kind, sides, tens) {
  const key = `${kind}-${sides}-${tens}`;
  if (dieParts.has(key)) return dieParts.get(key);
  const poly = polyhedron(sides), r = DIE_R(sides), { tex, uvs } = dieArt(poly, kind, tens);
  const pos = [], nrm = [], uv = [], idx = [];
  poly.faces.forEach((ids, f) => {
    const base = pos.length / 3, n = poly.normals[f];
    ids.forEach((vi, k) => { const v = poly.vertices[vi]; pos.push(v.x * r, v.y * r, v.z * r); nrm.push(n.x, n.y, n.z); uv.push(uvs[f][k].u, uvs[f][k].v); });
    for (let k = 1; k < ids.length - 1; k++) idx.push(base, base + k, base + k + 1);
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  const mat = new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.32, clearcoat: 0.4, clearcoatRoughness: 0.2, metalness: 0 });
  const shape = new CANNON.ConvexPolyhedron({ vertices: poly.vertices.map(v => new CANNON.Vec3(v.x * r, v.y * r, v.z * r)), faces: poly.faces });
  const part = { poly, geo, mat, shape, r };
  dieParts.set(key, part);
  return part;
}

export class DiceStage extends Stage {
  constructor(host, { onResult = () => {}, onKnock = () => {} } = {}) {
    super(host, 'dice');
    this.onResult = onResult; this.onKnock = onKnock;
    this.dice = []; this.trayW = 1.8; this.trayD = 1.2;
    this.world = new CANNON.World({ gravity: new CANNON.Vec3(0, -9.81, 0) });
    this.world.allowSleep = false;
    this.world.solver.iterations = 14;
    this.pm = new CANNON.Material('die');
    this.world.addContactMaterial(new CANNON.ContactMaterial(this.pm, this.pm, { friction: 0.5, restitution: 0.38 }));
    this.world.defaultContactMaterial.friction = 0.5;
    this.world.defaultContactMaterial.restitution = 0.38;
  }
  static rail = 0.05; static railH = 0.07; static lid = 0.7;
  async build() {
    const plain = await texture('coins/mat_plain.webp');
    this.scene.environmentIntensity = 0.45;
    const P = THEME.paper(this.dark), T = THEME.table(this.dark);
    this.table = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: T, roughness: 0.85 }));
    this.table.rotation.x = -Math.PI / 2; this.table.position.y = -0.003; this.table.receiveShadow = true;
    this.floor = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ color: P, map: plain, roughness: 0.9 }));
    this.floor.rotation.x = -Math.PI / 2; this.floor.receiveShadow = true;
    this.railMat = new THREE.MeshStandardMaterial({ color: P, roughness: 0.6 });
    this.rails = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), this.railMat); m.castShadow = true; m.receiveShadow = true; this.scene.add(m); return m; });
    this.scene.add(this.table, this.floor);
    this.lights([-1.2, 3.2, 1.6], [1.4, 1.2, -1.2], rgb(0.88, 0.86, 1), 2.6, 1.8);
    this.walls = [0, 1, 2, 3, 4, 5].map(() => { const b = new CANNON.Body({ mass: 0, material: this.pm }); this.world.addBody(b); return b; });
    this.ready = true;
    this.resize();
  }
  applyTheme() {
    if (!this.table) return;
    this.table.material.color.copy(THEME.table(this.dark));
    this.floor.material.color.copy(THEME.paper(this.dark));
    this.railMat.color.copy(THEME.paper(this.dark));
  }
  fit(aspect) {
    if (!this.ready || !(aspect > 0) || Math.abs(aspect - this.aspect) < 0.01) return;
    this.aspect = aspect;
    const area = 2.1;
    this.trayW = Math.min(2.0, Math.max(1.15, Math.sqrt(area * 0.85 * aspect)));
    this.trayD = Math.min(1.8, Math.max(1.0, area / this.trayW));
    this.layoutTray();
    const hx = this.trayW / 2 - 0.16, hz = this.trayD / 2 - 0.16;
    for (const d of this.dice) {
      const p = d.body.position;
      p.x = Math.max(-hx, Math.min(hx, p.x)); p.z = Math.max(-hz, Math.min(hz, p.z));
      d.mesh.position.set(p.x, p.y, p.z);
    }
  }
  layoutTray() {
    const W = this.trayW, D = this.trayD, rail = DiceStage.rail, railH = DiceStage.railH, lid = DiceStage.lid;
    this.floor.scale.set(W, D, 1);
    const bars = [[W + 2 * rail, rail, 0, -(D / 2 + rail / 2)], [W + 2 * rail, rail, 0, D / 2 + rail / 2], [rail, D, -(W / 2 + rail / 2), 0], [rail, D, W / 2 + rail / 2, 0]];
    this.rails.forEach((m, i) => { const [w, d, x, z] = bars[i]; m.scale.set(w, railH, d); m.position.set(x, railH / 2, z); });
    const t = 0.6, h = lid + 0.4;
    const shapes = [[[W + 2 * t, t, D + 2 * t], [0, -t / 2, 0]], [[W + 2 * t, t, D + 2 * t], [0, lid + t / 2, 0]], [[t, h, D + 2 * t], [-(W / 2 + t / 2), h / 2, 0]],
      [[t, h, D + 2 * t], [W / 2 + t / 2, h / 2, 0]], [[W + 2 * t, h, t], [0, h / 2, -(D / 2 + t / 2)]], [[W + 2 * t, h, t], [0, h / 2, D / 2 + t / 2]]];
    this.walls.forEach((b, i) => {
      const [[sx, sy, sz], [x, y, z]] = shapes[i];
      b.shapes.slice().forEach(s => b.removeShape(s));
      b.addShape(new CANNON.Box(new CANNON.Vec3(sx / 2, sy / 2, sz / 2)));
      b.position.set(x, y, z);
    });
    this.frame(Stage.box(W / 2 + rail + 0.02, D / 2 + rail + 0.02, 0.45), new THREE.Vector3(0, 0, 0.04), new THREE.Vector3(0, 2.05, 1.19), 40, this.aspect || 1, 0.94);
  }
  /** Shows `count` dice of `kind` (a d100 is a tens d10 plus a units d10), resting in the tray. */
  configure(kind, count) {
    for (const d of this.dice) { this.scene.remove(d.mesh); this.world.removeBody(d.body); }
    this.dice = [];
    this.kind = kind;
    const specs = kind === 'd100' ? Array.from({ length: count }, () => [[10, true], [10, false]]).flat() : Array.from({ length: count }, () => [DIE_KINDS[kind].sides, false]);
    const cols = Math.min(specs.length, this.trayW < 1.4 ? 3 : 4);
    specs.forEach(([sides, tens], i) => {
      const part = diePart(kind, sides, tens);
      const mesh = new THREE.Mesh(part.geo, part.mat); mesh.castShadow = true; mesh.receiveShadow = true;
      const body = new CANNON.Body({ mass: 1, material: this.pm, linearDamping: 0.2, angularDamping: 0.5 });
      body.addShape(part.shape);
      const x = (i % cols - (cols - 1) / 2) * 0.34, z = (Math.floor(i / cols) - Math.floor((specs.length - 1) / cols) / 2) * 0.34;
      // rest flat on a face
      const q = new THREE.Quaternion().setFromUnitVectors(part.poly.normals[0].clone(), new THREE.Vector3(0, part.poly.readsDown ? -1 : 1, 0));
      q.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), i * 0.9));
      const lowest = Math.min(...part.poly.vertices.map(v => v.clone().multiplyScalar(part.r).applyQuaternion(q).y));
      body.position.set(x, -lowest + 0.001, z); body.quaternion.set(q.x, q.y, q.z, q.w);
      body.type = CANNON.Body.KINEMATIC; body.mass = 0; body.updateMassProperties();
      mesh.position.set(x, -lowest, z); mesh.quaternion.copy(q);
      body.addEventListener('collide', e => { if (this.rolling) { const v = Math.abs(e.contact.getImpactVelocityAlongNormal()); if (v > 0.6) this.onKnock(v); } });
      this.scene.add(mesh); this.world.addBody(body);
      this.dice.push({ mesh, body, part, tens, still: 0, cocked: 0, locked: true, lastPos: new THREE.Vector3(), lastQ: new THREE.Quaternion() });
    });
    this.render();
  }
  roll() {
    if (!this.dice.length) return Promise.resolve([]);
    const rand = (a, b) => a + Math.random() * (b - a);
    const halfX = this.trayW / 2 - 0.2, startZ = this.trayD / 2 - 0.2;
    this.dice.forEach((d, i) => {
      const spread = i - (this.dice.length - 1) / 2;
      d.body.type = CANNON.Body.DYNAMIC; d.body.mass = 1; d.body.updateMassProperties(); d.body.wakeUp();
      d.body.position.set(Math.max(-halfX, Math.min(halfX, spread * 0.2 + rand(-0.05, 0.05))), 0.4 + (i % 2) * 0.1, startZ);
      const axis = new CANNON.Vec3(rand(-1, 1), rand(-1, 1) + 0.001, rand(-1, 1)); axis.normalize();
      d.body.quaternion.setFromAxisAngle(axis, rand(0, 2 * Math.PI));
      d.body.velocity.set(rand(-0.6, 0.6), rand(0.4, 0.9), -rand(2.2, 3.0));
      d.body.angularVelocity.set(rand(-22, 22), rand(-22, 22), rand(-22, 22));
      d.still = 0; d.cocked = 0; d.locked = false;
      d.lastPos.set(d.body.position.x, d.body.position.y, d.body.position.z); d.lastQ.set(d.body.quaternion.x, d.body.quaternion.y, d.body.quaternion.z, d.body.quaternion.w);
    });
    this.rolling = true; this.elapsed = 0; this.settleAnims = [];
    if (reduceMotion()) { this.dice.forEach((d, i) => this.setDown(i, true)); return Promise.resolve(this.finish()); }
    return new Promise(res => { this.done = res; this.start(); });
  }
  lock(d) { d.body.velocity.setZero(); d.body.angularVelocity.setZero(); d.body.type = CANNON.Body.KINEMATIC; d.body.mass = 0; d.body.updateMassProperties(); d.locked = true; }
  setDown(i, instant) {
    const d = this.dice[i], poly = d.part.poly;
    const q = new THREE.Quaternion(d.body.quaternion.x, d.body.quaternion.y, d.body.quaternion.z, d.body.quaternion.w);
    const face = restingFace(poly, q).face;
    const target = new THREE.Vector3(0, poly.readsDown ? -1 : 1, 0);
    const n = poly.normals[face].clone().applyQuaternion(q).normalize();
    const rot = new THREE.Quaternion().setFromUnitVectors(n, target).multiply(q).normalize();
    const lowest = Math.min(...poly.vertices.map(v => v.clone().multiplyScalar(d.part.r).applyQuaternion(rot).y));
    const base = d.body.position.y + Math.min(...poly.vertices.map(v => v.clone().multiplyScalar(d.part.r).applyQuaternion(q).y));
    this.lock(d);
    const toY = (base < 0.03 ? 0 : base) - lowest;
    if (instant) { d.body.quaternion.set(rot.x, rot.y, rot.z, rot.w); d.body.position.y = toY; d.mesh.quaternion.copy(rot); d.mesh.position.set(d.body.position.x, toY, d.body.position.z); return; }
    this.settleAnims.push({ d, from: q, to: rot, fromY: d.body.position.y, toY, t: 0 });
  }
  finish() {
    this.rolling = false;
    return this.dice.map(d => {
      const q = new THREE.Quaternion(d.body.quaternion.x, d.body.quaternion.y, d.body.quaternion.z, d.body.quaternion.w);
      const v = d.part.poly.values[restingFace(d.part.poly, q).face];
      return d.tens ? v * 10 : v;
    });
  }
  step(dt) {
    if (this.settleAnims?.length) {
      for (const a of this.settleAnims) {
        a.t = Math.min(1, a.t + dt / 0.18); const e = 1 - (1 - a.t) ** 2;
        const q = a.from.clone().slerp(a.to, e);
        a.d.body.quaternion.set(q.x, q.y, q.z, q.w); a.d.body.position.y = a.fromY + (a.toY - a.fromY) * e;
      }
      this.settleAnims = this.settleAnims.filter(a => a.t < 1);
    }
    if (this.rolling) {
      this.elapsed += dt;
      this.world.step(1 / 120, dt, 8);
      const W = this.trayW, D = this.trayD;
      for (const d of this.dice) {
        if (d.locked) continue;
        const p = d.body.position;
        if (Math.abs(p.x) > W / 2 + 0.05 || Math.abs(p.z) > D / 2 + 0.05 || p.y < -0.1 || p.y > DiceStage.lid + 0.1) { p.set(0, 0.3, 0); d.body.velocity.setZero(); d.body.angularVelocity.set(3, 0, 3); }
        const pos = new THREE.Vector3(p.x, p.y, p.z), q = new THREE.Quaternion(d.body.quaternion.x, d.body.quaternion.y, d.body.quaternion.z, d.body.quaternion.w);
        const speed = pos.distanceTo(d.lastPos) / dt;
        const dq = q.clone().multiply(d.lastQ.clone().invert());
        const spin = 2 * Math.atan2(Math.hypot(dq.x, dq.y, dq.z), Math.abs(dq.w)) / dt;
        d.lastPos.copy(pos); d.lastQ.copy(q);
        const slow = speed < 0.04 && spin < 0.35, flat = restingFace(d.part.poly, q).flatness > 0.97;
        d.still = slow && flat ? d.still + dt : 0;
        d.cocked = slow && !flat ? d.cocked + dt : 0;
        if (d.cocked > 0.2) {
          // Balanced on an edge or corner: tip it gently onto the nearest face.
          const face = restingFace(d.part.poly, q).face;
          const n = d.part.poly.normals[face].clone().applyQuaternion(q);
          const axis = new THREE.Vector3().crossVectors(n, new THREE.Vector3(0, d.part.poly.readsDown ? -1 : 1, 0));
          if (axis.length() > 1e-4) { axis.normalize().multiplyScalar(2.2); d.body.angularVelocity.set(axis.x, axis.y, axis.z); }
          d.cocked = 0;
        }
      }
      if (this.elapsed > 0.5) {
        const settled = this.dice.every(d => d.locked || d.still > 0.25);
        if (settled || this.elapsed > 3.2) {
          this.dice.forEach((d, i) => { if (d.locked) return; if (d.still > 0.25) this.lock(d); else this.setDown(i); });
          this.pendingResult = true;
        }
      }
    }
    for (const d of this.dice) { d.mesh.position.set(d.body.position.x, d.body.position.y, d.body.position.z); d.mesh.quaternion.set(d.body.quaternion.x, d.body.quaternion.y, d.body.quaternion.z, d.body.quaternion.w); }
    if (this.pendingResult && !this.settleAnims.length) {
      this.pendingResult = false;
      const values = this.finish();
      if (this.done) { const f = this.done; this.done = null; f(values); }
      return false;
    }
    return this.rolling || this.settleAnims.length > 0;
  }
}
