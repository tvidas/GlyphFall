// Shared look, sound and background wall for the Glyph games.
(() => {
'use strict';
const TAU = Math.PI * 2;
const COLORS = ['#FFD21F', '#FF6B2C', '#FF4F9E', '#8B46FF', '#1F7BFF', '#5BD12E', '#7EF0BE'];
const HOLE = '#0b0b12';
const rand = n => Math.random() * n | 0;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const easeOut = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const easeBack = t => { t = clamp(t, 0, 1); const s = 1.7; return 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2); };
const easeInOut = t => { t = clamp(t, 0, 1); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
let now = performance.now();

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  let r = n >> 16, g = n >> 8 & 255, b = n & 255;
  if (f < 0) { r *= 1 + f; g *= 1 + f; b *= 1 + f; } else { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; }
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}

// ---------- morphable glyphs ----------
// Each glyph is 5 rounded-rect "blobs" [x, y, w, h, rot, roundness] so any two can morph.
const B = (x, y, w, h, r = 0, q = 1) => [x, y, w, h, r, q];
const Z0 = B(.5, .5, 0, 0);
const rep = (b, n) => Array.from({ length: n }, () => b.slice());
const WG = [
  rep(B(.5, .5, .44, .44), 5),                                                                        // dot
  [B(.32, .5, .22, .38), B(.68, .5, .22, .38), B(.32, .5, .22, .38), B(.68, .5, .22, .38), Z0],       // twin ovals
  [B(.5, .32, .27, .27), B(.33, .64, .27, .27), B(.67, .64, .27, .27), Z0, Z0],                       // trio
  [B(.5, .5, .27, .27), B(.24, .24, .17, .17), B(.76, .24, .17, .17), B(.24, .76, .17, .17), B(.76, .76, .17, .17)], // five
  [B(.35, .35, .32, .32), B(.65, .65, .32, .32), B(.5, .5, .4, .2, Math.PI / 4), Z0, Z0],             // peanut
  [B(.5, .36, .64, .2), B(.5, .64, .64, .2), B(.5, .36, .64, .2), B(.5, .64, .64, .2), Z0],           // bars
  rep(B(.5, .5, .4, .4, Math.PI / 4, .2), 5),                                                        // diamond
  rep(B(.5, .5, .2, .58), 5),                                                                         // slot
  [B(.5, .3, .27, .27), B(.7, .5, .27, .27), B(.5, .7, .27, .27), B(.3, .5, .27, .27), B(.5, .5, .32, .32)], // flower
  [B(.27, .27, .24, .24, Math.PI / 4, .4), B(.73, .27, .24, .24, Math.PI / 4, .4), B(.27, .73, .24, .24, Math.PI / 4, .4), B(.73, .73, .24, .24, Math.PI / 4, .4), Z0], // corners
  [B(.5, .5, .5, .5, 0, .35), B(.5, .5, .5, .5, 0, .35), B(.5, .5, .5, .5, 0, .35), B(.5, .5, .5, .5, 0, .35), Z0], // rounded square
  [B(.5, .5, .5, .24, Math.PI / 4), B(.5, .5, .5, .24, -Math.PI / 4), Z0, Z0, Z0],                   // cross
];
// Blob versions of Glyphfall's 9 in-game glyphs.
const GAME_BLOBS = [
  rep(B(.5, .5, .42, .42), 5),
  [B(.32, .5, .22, .34), B(.68, .5, .22, .34), Z0, Z0, Z0],
  [B(.5, .32, .26, .26), B(.33, .63, .26, .26), B(.67, .63, .26, .26), Z0, Z0],
  [B(.5, .5, .24, .24), B(.24, .24, .17, .17), B(.76, .24, .17, .17), B(.24, .76, .17, .17), B(.76, .76, .17, .17)],
  [B(.317, .715, .19, .19), B(.365, .574, .19, .19), B(.454, .454, .19, .19), B(.574, .365, .19, .19), B(.715, .317, .19, .19)],
  [B(.45, .5, .12, .52, 0, 0), B(.52, .5, .26, .52), Z0, Z0, Z0],
  [B(.36, .36, .3, .3), B(.64, .64, .3, .3), B(.5, .5, .4, .2, Math.PI / 4), Z0, Z0],
  [B(.5, .36, .6, .18), B(.5, .64, .6, .18), Z0, Z0, Z0],
  [B(.5, .5, .72, .12), B(.5, .5, .12, .72), B(.5, .5, .26, .26, Math.PI / 4, .3), Z0, Z0],
];
const lerpBlobs = (a, b, p) => a.map((x, i) => x.map((v, j) => v + (b[i][j] - v) * p));
const WCOLORS = [...COLORS, '#C49BFF', '#FF9BC8'];
const WSIDE = WCOLORS.map(c => shade(c, -.45)), WDARK = WCOLORS.map(c => shade(c, -.6));

function blobPath(c, b) {
  const [x, y, w, h, rot, q] = b;
  if (w < .01 || h < .01) return;
  const r = Math.min(w, h) / 2 * q;
  c.save(); c.translate(x, y); c.rotate(rot); c.translate(-w / 2, -h / 2);
  c.moveTo(r, 0); c.arcTo(w, 0, w, h, r); c.arcTo(w, h, 0, h, r); c.arcTo(0, h, 0, 0, r); c.arcTo(0, 0, w, 0, r); c.closePath();
  c.restore();
}
// An extruded tile with a glyph cut through it, drawn in a unit square. k = cells wide (mega = 2).
function paintBlobTile(c, ci, k, blobs, spin, gs) {
  const gap = .05 / k, d = .075 / k, f = 1 - 2 * gap - d, x = gap, y = gap;
  c.fillStyle = WSIDE[ci];
  c.beginPath(); c.moveTo(x + f, y); c.lineTo(x + f + d, y + d); c.lineTo(x + f + d, y + f + d); c.lineTo(x + d, y + f + d); c.lineTo(x, y + f); c.lineTo(x + f, y + f); c.closePath(); c.fill();
  c.fillStyle = WCOLORS[ci]; c.fillRect(x, y, f, f);
  c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(x, y, f, f * .035);
  const glyph = o => { c.save(); c.translate(x + o, y + o); c.scale(f, f); c.translate(.5, .5); c.rotate(spin); c.scale(gs, gs); c.translate(-.5, -.5); for (const b of blobs) blobPath(c, b); c.restore(); };
  c.save();
  c.beginPath(); glyph(0); c.fillStyle = WDARK[ci]; c.fill(); c.clip();
  c.beginPath(); glyph(.045 * f); c.fillStyle = HOLE; c.fill();
  c.restore();
}
function blobSprite(ci, blobs, size, dpr, gs = 1) {
  const px = Math.max(4, Math.ceil(size * dpr)), cv = document.createElement('canvas');
  cv.width = cv.height = px;
  const c = cv.getContext('2d');
  c.scale(px, px); paintBlobTile(c, ci, 1, blobs, 0, gs);
  return cv;
}

// Tiles that morph to a new shape now and then (wall tiles, mega tiles): {ci, k, g, from, mt, s0, s1, next}
const MORPH = 650;
function tileBlobs(t) {
  if (!t.mt) return WG[t.g];
  const p = easeInOut((now - t.mt) / MORPH), to = WG[t.g];
  if (p >= 1) return to;
  return lerpBlobs(t.from, to, p);
}
const tileSpin = t => t.mt ? t.s0 + (t.s1 - t.s0) * easeInOut((now - t.mt) / MORPH) : t.s1;
function morphTile(t) {
  t.from = tileBlobs(t); t.s0 = tileSpin(t);
  let g; do g = rand(WG.length); while (g === t.g);
  t.g = g; t.s1 = t.s0 + (Math.random() < .35 ? (Math.random() < .5 ? 1 : -1) * Math.PI / 2 : 0);
  t.mt = now;
}
function paintWallTile(c, t) { paintBlobTile(c, t.ci, t.k, tileBlobs(t), tileSpin(t), 1.15); }

// ---------- storage ----------
function store(prefix) {
  return {
    get(k, d) { try { const v = localStorage.getItem(prefix + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(prefix + k, JSON.stringify(v)); } catch (e) {} },
  };
}

// ---------- audio (synthesized) ----------
const shared = store('glyph.');
const audio = { on: shared.get('sound', store('glyphfall.').get('settings', {}).sound !== false) };
function setSound(v) { audio.on = v; shared.set('sound', v); }
let actx = null, master = null, noiseBuf = null;
function ensureAudio() {
  if (!actx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    actx = new AC();
    master = actx.createGain(); master.gain.value = .5; master.connect(actx.destination);
    noiseBuf = actx.createBuffer(1, actx.sampleRate * .5, actx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (actx.state === 'suspended') actx.resume();
}
function tone(type, f0, f1, dur, vol, delay = 0) {
  if (!audio.on || !actx) return;
  const t = actx.currentTime + delay, o = actx.createOscillator(), g = actx.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .03);
}
function noise(dur, vol, freq, delay = 0) {
  if (!audio.on || !actx) return;
  const t = actx.currentTime + delay, s = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain();
  s.buffer = noiseBuf; f.type = 'lowpass'; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(80, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur);
}

// ---------- background tile wall ----------
// Clusters hang from the top edge; cut-outs morph between shapes; bottom tiles drop away.
const REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const ENTER = 520;
const wall = { cv: null, ctx: null, tiles: [], occ: [], depth: [], u: 60, cols: 0, rows: 0, ox: 0, acc: 0, chk: 0, reshape: 0, dpr: 1 };
function wallLayout(dpr) {
  const w = innerWidth, h = innerHeight;
  wall.dpr = Math.min(dpr, 1.5);
  const u = clamp(Math.round(Math.min(w, h) / 6.5), 40, 100);
  wall.cv.width = Math.round(w * wall.dpr); wall.cv.height = Math.round(h * wall.dpr);
  const cols = Math.ceil(w / u), rows = Math.ceil(h / u);
  if (u === wall.u && cols === wall.cols && rows === wall.rows) return;
  wall.u = u; wall.cols = cols; wall.rows = rows; wall.ox = (w - cols * u) / 2;
  wall.tiles = []; wall.occ = Array(cols * rows).fill(null);
  wall.depth = Array.from({ length: cols }, newDepth);
}
function newDepth() { return Math.random() < .22 ? 0 : Math.round(wall.rows * (.18 + Math.random() * .5)); }
const occAt = (x, y) => x < 0 || x >= wall.cols || y < 0 || y >= wall.rows ? null : wall.occ[y * wall.cols + x];
function occSet(t, v) { for (let i = 0; i < t.k; i++) for (let j = 0; j < t.k; j++) wall.occ[(t.y + i) * wall.cols + t.x + j] = v; }
function regionFree(x, y, k) {
  if (x + k > wall.cols || y + k > wall.rows) return false;
  for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) if (occAt(x + j, y + i)) return false;
  return true;
}
function wallSpawn() {
  const k = Math.random() < .14 ? 2 : 1, x = rand(wall.cols - k + 1);
  let y = 0;
  while (y < wall.rows && !regionFree(x, y, k)) y++;
  for (let j = 0; j < k; j++) if (y + k > wall.depth[x + j]) return;
  const t = { x, y, k, small: k === 1 && Math.random() < .14, ci: rand(WCOLORS.length), g: rand(WG.length), from: null, s0: 0, s1: 0, mt: 0,
    born: now, state: 'in', next: now + ENTER + 600 + Math.random() * 3000, life: 6000 + Math.random() * 12000, fy: 0, vy: 0, rot: 0, vr: 0 };
  occSet(t, t); wall.tiles.push(t);
}
function isBottom(t) { for (let j = 0; j < t.k; j++) if (occAt(t.x + j, t.y + t.k)) return false; return true; }
function dropTile(t) {
  occSet(t, null); t.state = 'fall'; t.vy = 0; t.vr = (Math.random() - .5) * .0012;
  // tiles above sometimes follow, so clusters shed in short chains
  for (let j = 0; j < t.k; j++) { const a = occAt(t.x + j, t.y - 1); if (a && a.state === 'idle' && Math.random() < .45) a.life = Math.min(a.life, now - a.born + 150 + Math.random() * 250); }
}
function wallUpdate(dt) {
  const slow = REDUCED ? 3 : 1;
  wall.acc += dt;
  while (wall.acc > 90 * slow) { wall.acc -= 90 * slow; if (wall.tiles.length < wall.cols * wall.rows * .4) wallSpawn(); }
  if ((wall.reshape += dt) > 2600 * slow) { wall.reshape = 0; wall.depth[rand(wall.cols)] = newDepth(); }
  for (const t of wall.tiles) {
    if (t.state === 'in' && now - t.born > ENTER) t.state = 'idle';
    else if (t.state === 'idle') {
      if (now > t.next) { morphTile(t); t.next = now + MORPH + (900 + Math.random() * 3500) * slow; }
    } else if (t.state === 'fall') {
      t.vy += dt * .000022; t.fy += t.vy * dt; t.rot += t.vr * dt;
    }
  }
  if ((wall.chk += dt) > 200) {
    wall.chk = 0;
    for (const t of wall.tiles) {
      if (t.state !== 'idle' || !isBottom(t)) continue;
      let deep = false;
      for (let j = 0; j < t.k; j++) if (t.y + t.k > wall.depth[t.x + j]) deep = true;
      if (deep || now - t.born > t.life * slow) dropTile(t);
    }
  }
  wall.tiles = wall.tiles.filter(t => t.state !== 'fall' || t.y + t.fy < wall.rows + 2);
}
function wallDraw() {
  const c = wall.ctx, u = wall.u;
  c.setTransform(wall.dpr, 0, 0, wall.dpr, 0, 0);
  c.clearRect(0, 0, wall.cv.width, wall.cv.height);
  // entering/falling tiles first so they slide out from behind the cluster
  for (const pass of [0, 1]) for (const t of wall.tiles) {
    if ((t.state === 'idle') !== (pass === 1)) continue;
    let gy = t.y, alpha = 1;
    if (t.state === 'in') { const p = (now - t.born) / ENTER; gy = t.y - t.k * (1 - easeBack(p)); alpha = clamp(p * 3, 0, 1); }
    else if (t.state === 'fall') gy = t.y + t.fy;
    const size = t.k * u, s = size * (t.small ? .55 : 1);
    c.save(); c.globalAlpha = alpha;
    c.translate(wall.ox + t.x * u + size / 2, gy * u + size / 2);
    if (t.rot) c.rotate(t.rot);
    c.translate(-s / 2, -s / 2); c.scale(s, s);
    paintWallTile(c, t);
    c.restore();
  }
}

// Title made of falling letter tiles.
function title(el, text, colorIdx) {
  text.split('').forEach((ch, i) => {
    const s = document.createElement('span');
    s.textContent = ch; s.style.background = COLORS[colorIdx[i % colorIdx.length]]; s.style.animationDelay = i * 60 + 'ms';
    el.appendChild(s);
  });
}

window.Glyph = {
  TAU, COLORS, HOLE, rand, clamp, easeOut, easeBack, easeInOut, shade,
  WG, GAME_BLOBS, lerpBlobs, WCOLORS, paintBlobTile, blobSprite, MORPH, tileBlobs, tileSpin, morphTile, paintWallTile,
  store, audio, setSound, ensureAudio, tone, noise, title, REDUCED,
  tick(t) { now = t; },
  wall: {
    init(cv) { wall.cv = cv; wall.ctx = cv.getContext('2d'); },
    layout: wallLayout, update: wallUpdate, draw: wallDraw,
  },
};
})();
