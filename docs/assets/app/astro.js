// Apparent geocentric positions for the 知否运势 web tools: a direct port of the app's
// ZhifouKit Ephemeris (Meeus, Astronomical Algorithms, 2nd ed.).
//   Planets: VSOP87B (20,303 terms), Moon: ELP-2000/82 (Meeus ch. 47), Pluto: Meeus ch. 37,
//   precession (ch. 21), IAU 1980 nutation (ch. 22), light-time, aberration and FK5 (chs. 32–33).
// Everything runs in the browser; the series are loaded once from vsop87b.bin and ephem_tables.json.

const RAD = Math.PI / 180;
const ARCSEC = RAD / 3600;
export const norm = x => { const r = x % 360; return r < 0 ? r + 360 : r; };

let VSOP = null;   // [planet][coord][power] → Float64Array of (A, B, C) triples
let TABLES = null;

export async function loadEphemeris(base) {
  if (VSOP) return;
  const [bin, tables] = await Promise.all([
    fetch(base + 'vsop87b.bin').then(r => { if (!r.ok) throw new Error('vsop87b.bin ' + r.status); return r.arrayBuffer(); }),
    fetch(base + 'ephem_tables.json').then(r => { if (!r.ok) throw new Error('ephem_tables.json ' + r.status); return r.json(); }),
  ]);
  const view = new DataView(bin);
  const counts = [];
  for (let i = 0; i < 144; i++) counts.push(view.getUint32(4 + i * 4, true));
  let offset = 4 + 144 * 4, k = 0;
  const all = [];
  for (let p = 0; p < 8; p++) {
    const coords = [];
    for (let c = 0; c < 3; c++) {
      const powers = [];
      for (let w = 0; w < 6; w++) {
        const n = counts[k++];
        const flat = new Float64Array(n * 3);
        for (let j = 0; j < n * 3; j++) flat[j] = view.getFloat64(offset + j * 8, true);
        offset += n * 24;
        powers.push(flat);
      }
      coords.push(powers);
    }
    all.push(coords);
  }
  VSOP = all;
  TABLES = tables;
}

const PLANET_INDEX = { mercury: 0, venus: 1, earth: 2, mars: 3, jupiter: 4, saturn: 5, uranus: 6, neptune: 7 };

function vsop(planet, jde) {
  const tau = (jde - 2451545) / 365250;
  const out = [0, 0, 0];
  const series = VSOP[PLANET_INDEX[planet]];
  for (let c = 0; c < 3; c++) {
    let total = 0, tp = 1;
    for (const p of series[c]) {
      let s = 0;
      for (let i = 0; i < p.length; i += 3) s += p[i] * Math.cos(p[i + 1] + p[i + 2] * tau);
      total += s * tp; tp *= tau;
    }
    out[c] = total;
  }
  let l = out[0] % (2 * Math.PI); if (l < 0) l += 2 * Math.PI;
  return { l, b: out[1], r: out[2] };
}

// ---------- Time ----------
export const julianDay = ms => ms / 86400000 + 2440587.5;

export function deltaT(y) {
  const observed = [67.64, 68.10, 68.59, 68.97, 69.22, 69.36, 69.36, 69.29, 69.20, 69.18, 69.12, 69.10];
  if (y >= 2015 && y < 2027) {
    const i = Math.min(Math.floor(y - 2015), observed.length - 2), f = y - 2015 - i;
    return observed[i] + (observed[i + 1] - observed[i]) * f;
  }
  if (y >= 2027 && y < 2050) return 69.10 + 0.30 * (y - 2026);
  let t, u;
  if (y < 1900) { u = (y - 1820) / 100; return -20 + 32 * u * u; }
  if (y < 1920) { t = y - 1900; return -2.79 + 1.494119 * t - 0.0598939 * t * t + 0.0061966 * t ** 3 - 0.000197 * t ** 4; }
  if (y < 1941) { t = y - 1920; return 21.20 + 0.84493 * t - 0.076100 * t * t + 0.0020936 * t ** 3; }
  if (y < 1961) { t = y - 1950; return 29.07 + 0.407 * t - t * t / 233 + t ** 3 / 2547; }
  if (y < 1986) { t = y - 1975; return 45.45 + 1.067 * t - t * t / 260 - t ** 3 / 718; }
  if (y < 2005) { t = y - 2000; return 63.86 + 0.3345 * t - 0.060374 * t * t + 0.0017275 * t ** 3 + 0.000651814 * t ** 4 + 0.00002373599 * t ** 5; }
  if (y < 2015) { t = y - 2005; return 64.69 + 0.2930 * t; }
  if (y < 2150) return -20 + 32 * ((y - 1820) / 100) ** 2 - 0.5628 * (2150 - y);
  u = (y - 1820) / 100; return -20 + 32 * u * u;
}

export function jde(ms) {
  const jd = julianDay(ms);
  return jd + deltaT(2000 + (jd - 2451545) / 365.25) / 86400;
}

// ---------- Core ----------
function precess(lon, lat, jde) {
  const t = (jde - 2451545) / 36525;
  const eta = (47.0029 * t - 0.03302 * t * t + 0.000060 * t ** 3) * ARCSEC;
  const pi = 174.876384 * RAD + (-869.8089 * t + 0.03536 * t * t) * ARCSEC;
  const p = (5029.0966 * t + 1.11113 * t * t - 0.000006 * t ** 3) * ARCSEC;
  const a = Math.cos(eta) * Math.cos(lat) * Math.sin(pi - lon) - Math.sin(eta) * Math.sin(lat);
  const b = Math.cos(lat) * Math.cos(pi - lon);
  const c = Math.cos(eta) * Math.sin(lat) + Math.sin(eta) * Math.cos(lat) * Math.sin(pi - lon);
  return [p + pi - Math.atan2(a, b), Math.asin(c)];
}

function nutation(jde) {
  const T = (jde - 2451545) / 36525;
  const D = (297.85036 + 445267.111480 * T - 0.0019142 * T * T + T ** 3 / 189474) * RAD;
  const M = (357.52772 + 35999.050340 * T - 0.0001603 * T * T - T ** 3 / 300000) * RAD;
  const N = (134.96298 + 477198.867398 * T + 0.0086972 * T * T + T ** 3 / 56250) * RAD;
  const F = (93.27191 + 483202.017538 * T - 0.0036825 * T * T + T ** 3 / 327270) * RAD;
  const O = (125.04452 - 1934.136261 * T + 0.0020708 * T * T + T ** 3 / 450000) * RAD;
  let dpsi = 0, deps = 0;
  for (const r of TABLES.nutation) {
    const a = r[0] * D + r[1] * M + r[2] * N + r[3] * F + r[4] * O;
    dpsi += Math.sin(a) * (r[5] + r[6] * T);
    deps += Math.cos(a) * (r[7] + r[8] * T);
  }
  return { dpsi: dpsi * 1e-4 * ARCSEC, deps: deps * 1e-4 * ARCSEC };
}

function sun(jde) {
  const e = vsop('earth', jde);
  let [l, b] = precess(e.l + Math.PI, -e.b, jde);
  l += -0.09033 * ARCSEC + nutation(jde).dpsi - 20.4898 * ARCSEC / e.r;
  return { lon: norm(l / RAD), lat: b / RAD };
}

function pluto(jde) {
  const T = (jde - 2451545) / 36525;
  const J = 34.35 + 3034.9057 * T, S = 50.08 + 1222.1138 * T, P = 238.96 + 144.96 * T;
  let l = 0, b = 0, r = 0;
  for (const t of TABLES.pluto) {
    const a = (t[0] * J + t[1] * S + t[2] * P) * RAD, sa = Math.sin(a), ca = Math.cos(a);
    l += t[3] * sa + t[4] * ca; b += t[5] * sa + t[6] * ca; r += t[7] * sa + t[8] * ca;
  }
  return { l: (l + 238.958116 + 144.96 * T) * RAD, b: (b - 3.908239) * RAD, r: r + 40.7241346 };
}

const rect = (l, b, r) => [r * Math.cos(b) * Math.cos(l), r * Math.cos(b) * Math.sin(l), r * Math.sin(b)];

function planet(body, jde) {
  let tau = 0, dx = 0, dy = 0, dz = 0;
  for (let i = 0; i < 3; i++) {
    const p = body === 'pluto' ? pluto(jde - tau) : vsop(body, jde - tau);
    const e = vsop('earth', jde - tau);
    const [x, y, z] = rect(p.l, p.b, p.r), [x0, y0, z0] = rect(e.l, e.b, e.r);
    dx = x - x0; dy = y - y0; dz = z - z0;
    tau = 0.0057755183 * Math.sqrt(dx * dx + dy * dy + dz * dz);
  }
  let [l, b] = precess(Math.atan2(dy, dx), Math.atan2(dz, Math.sqrt(dx * dx + dy * dy)), jde);
  l += -0.09033 * ARCSEC + nutation(jde).dpsi;
  return { lon: norm(l / RAD), lat: b / RAD };
}

function moon(jde) {
  const T = (jde - 2451545) / 36525, T2 = T * T, T3 = T2 * T, T4 = T3 * T;
  const Lp = (218.3164477 + 481267.88123421 * T - 0.0015786 * T2 + T3 / 538841 - T4 / 65194000) * RAD;
  const D = (297.8501921 + 445267.1114034 * T - 0.0018819 * T2 + T3 / 545868 - T4 / 113065000) * RAD;
  const M = (357.5291092 + 35999.0502909 * T - 0.0001536 * T2 + T3 / 24490000) * RAD;
  const Mp = (134.9633964 + 477198.8675055 * T + 0.0087414 * T2 + T3 / 69699 - T4 / 14712000) * RAD;
  const F = (93.2720950 + 483202.0175233 * T - 0.0036539 * T2 - T3 / 3526000 + T4 / 863310000) * RAD;
  const A1 = (119.75 + 131.849 * T) * RAD, A2 = (53.09 + 479264.290 * T) * RAD, A3 = (313.45 + 481266.484 * T) * RAD;
  const E = 1 - 0.002516 * T - 0.0000074 * T2;
  let sl = 3958 * Math.sin(A1) + 1962 * Math.sin(Lp - F) + 318 * Math.sin(A2);
  let sb = -2235 * Math.sin(Lp) + 382 * Math.sin(A3) + 175 * Math.sin(A1 - F) + 175 * Math.sin(A1 + F) + 127 * Math.sin(Lp - Mp) - 115 * Math.sin(Lp + Mp);
  for (const r of TABLES.moonLR) sl += r[4] * E ** Math.abs(r[1]) * Math.sin(r[0] * D + r[1] * M + r[2] * Mp + r[3] * F);
  for (const r of TABLES.moonB) sb += r[4] * E ** Math.abs(r[1]) * Math.sin(r[0] * D + r[1] * M + r[2] * Mp + r[3] * F);
  return { lon: norm((Lp + sl * 1e-6 * RAD + nutation(jde).dpsi) / RAD), lat: sb * 1e-6 };
}

function meanNode(jde) {
  const T = (jde - 2451545) / 36525;
  return norm(125.0445479 - 1934.1362891 * T + 0.0020754 * T * T + T ** 3 / 467441 - T ** 4 / 60616000);
}

/** Apparent longitude (degrees) of a body at a Julian Ephemeris Day. */
export function rawLongitude(body, jde) {
  if (body === 'sun') return sun(jde).lon;
  if (body === 'moon') return moon(jde).lon;
  if (body === 'node') return meanNode(jde);
  return planet(body, jde).lon;
}

/** Longitude and daily motion (negative = retrograde) at a civil instant (ms since 1970, UTC). */
export function position(body, ms) {
  const t = jde(ms), h = 0.5;
  const a = rawLongitude(body, t - h), b = rawLongitude(body, t), c = rawLongitude(body, t + h);
  let speed = (c - a) / (2 * h);
  if (speed > 180) speed -= 360; else if (speed < -180) speed += 360;
  return { longitude: b, speed };
}

export const longitude = (body, ms) => rawLongitude(body, jde(ms));

export const PLANETS = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
export const GLYPHS = { sun: '☉', moon: '☽', mercury: '☿', venus: '♀', mars: '♂', jupiter: '♃', saturn: '♄', uranus: '♅', neptune: '♆', pluto: '♇', node: '☊' };
export const SIGNS = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'];
export const signIndex = lon => Math.floor(norm(lon) / 30) % 12;

export const lunarElongation = ms => norm(longitude('moon', ms) - longitude('sun', ms));
export const moonPhaseIndex = elong => Math.floor((elong + 22.5) / 45) % 8;
export const illumination = elong => (1 - Math.cos(elong * RAD)) / 2;

/** Next instant after `ms` when the Sun–Moon elongation reaches `target` degrees. */
export function nextLunarEvent(ms, target) {
  const offset = t => norm(lunarElongation(t) - target);
  let lo = ms, previous = offset(lo), step = lo;
  for (let i = 0; i < 32; i++) {
    step += 86400000;
    const current = offset(step);
    if (current < previous) break;
    lo = step; previous = current;
  }
  let hi = step;
  for (let i = 0; i < 17; i++) {
    const mid = (lo + hi) / 2;
    if (offset(mid) > 180) lo = mid; else hi = mid;
  }
  return hi;
}

// ---------- Aspects and charts ----------
export const ASPECTS = [
  { id: 'conjunction', angle: 0, symbol: '☌', orb: l => (l ? 10 : 8) },
  { id: 'sextile', angle: 60, symbol: '⚹', orb: l => (l ? 6 : 5) },
  { id: 'square', angle: 90, symbol: '□', orb: l => (l ? 8 : 7) },
  { id: 'trine', angle: 120, symbol: '△', orb: l => (l ? 8 : 7) },
  { id: 'quincunx', angle: 150, symbol: '⚻', orb: () => 3 },
  { id: 'opposition', angle: 180, symbol: '☍', orb: l => (l ? 10 : 8) },
];

export function angularDiff(a, b) {
  let d = (b - a) % 360;
  if (d > 180) d -= 360; else if (d <= -180) d += 360;
  return d;
}

/** Birth chart for an instant. `timeKnown` false uses local noon and solar whole-sign houses, as the app does. */
export function natalChart(ms, timeKnown) {
  const placements = [...PLANETS, 'node'].map(id => { const p = position(id, ms); return { id, longitude: p.longitude, speed: p.speed, retrograde: id !== 'node' && p.speed < 0 }; });
  const sunLon = placements[0].longitude;
  const first = Math.floor(sunLon / 30) * 30;
  const cusps = timeKnown ? null : Array.from({ length: 12 }, (_, i) => norm(first + i * 30));
  const aspects = [];
  for (let i = 0; i < placements.length; i++) for (let j = i + 1; j < placements.length; j++) {
    const a = placements[i], b = placements[j];
    const lum = [a.id, b.id].some(x => x === 'sun' || x === 'moon');
    const sep = Math.abs(angularDiff(a.longitude, b.longitude));
    let best = null;
    for (const t of ASPECTS) {
      const off = Math.abs(sep - t.angle);
      if (off <= t.orb(lum) && off < (best?.orb ?? Infinity)) best = { type: t, orb: off };
    }
    if (best) aspects.push({ a: a.id, b: b.id, type: best.type, orb: best.orb });
  }
  aspects.sort((x, y) => x.orb - y.orb);
  const house = lon => {
    if (!cusps) return null;
    for (let i = 0; i < 12; i++) {
      const span = norm(cusps[(i + 1) % 12] - cusps[i]), off = norm(lon - cusps[i]);
      if (off < span) return i + 1;
    }
    return 1;
  };
  return { ms, timeKnown, placements, cusps, aspects, house };
}

// ---------- Time zones ----------
/** Offset (minutes east of UTC) of an IANA zone at an instant. */
export function zoneOffset(ms, zone) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(new Date(ms));
  const v = Object.fromEntries(parts.filter(p => p.type !== 'literal').map(p => [p.type, +p.value]));
  const asUTC = Date.UTC(v.year, v.month - 1, v.day, v.hour % 24, v.minute, v.second);
  return Math.round((asUTC - Math.floor(ms / 1000) * 1000) / 60000);
}

/** The UTC instant of a wall-clock time in a zone (historical daylight-saving rules included). */
export function zonedTime(y, m, d, hh, mm, zone) {
  const wall = Date.UTC(y, m - 1, d, hh, mm);
  let ms = wall - zoneOffset(wall, zone) * 60000;
  ms = wall - zoneOffset(ms, zone) * 60000;
  return ms;
}

/** Calendar parts of an instant in a zone. */
export function zonedParts(ms, zone) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', weekday: 'short' }).formatToParts(new Date(ms));
  const v = Object.fromEntries(parts.filter(p => p.type !== 'literal').map(p => [p.type, p.value]));
  return { year: +v.year, month: +v.month, day: +v.day, hour: +v.hour % 24, minute: +v.minute };
}
