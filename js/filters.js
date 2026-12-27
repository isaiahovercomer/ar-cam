// All artwork is drawn here in code, in "face units": 1 unit = 1% of the face width.
// No image files, no characters or designs from anywhere else.
import { OVAL } from './face.js';

const TAU = Math.PI * 2;
const rad = (d) => (d * Math.PI) / 180;
const lerp = (a, b, k) => a + (b - a) * k;
const rng = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed & 0xfffffff) / 0x10000000; };

// ---------- sprites: complex art is drawn once, then stamped ----------
let makeCanvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
export const setCanvasFactory = (fn) => { makeCanvas = fn; };
let cache = new Map(); let held = 0; const ROOM = 22e6; // about 90 MB of artwork at most: phones limit what a page may hold
let detail = 5;
export const setDetail = (d) => { if (d !== detail) { detail = d; dropSprites(); } };
export const dropSprites = () => { for (const s of cache.values()) s.cv.width = s.cv.height = 0; cache.clear(); held = 0; };
export const spriteLoad = () => held;

function sprite(key, [x, y, w, h], draw) {
  let s = cache.get(key);
  if (!s) {
    const cv = makeCanvas(Math.ceil(w * detail), Math.ceil(h * detail));
    const c = cv.getContext('2d');
    c.scale(detail, detail); c.translate(-x, -y);
    c.lineCap = 'round'; c.lineJoin = 'round';
    draw(c);
    s = { cv, x, y, w, h };
    cache.set(key, s); held += cv.width * cv.height;
    for (const [k, o] of cache) { if (held <= ROOM || o === s) break; held -= o.cv.width * o.cv.height; o.cv.width = o.cv.height = 0; cache.delete(k); } // least used first
  } else if (held > ROOM * 0.6) { cache.delete(key); cache.set(key, s); }
  return s;
}
const stamp = (c, s) => c.drawImage(s.cv, s.x, s.y, s.w, s.h);

// run fn with the origin at point p, turned with the head, 1 = one face unit
function on(c, f, p, fn, turn = f.angle) {
  c.save(); c.translate(p.x, p.y); c.rotate(turn); c.scale(f.unit, f.unit); fn(c); c.restore();
}
const softShadow = (c, blur = 3, y = 1.5, a = 0.28) => {
  c.shadowColor = `rgba(40,20,10,${a})`; c.shadowBlur = blur * detail; c.shadowOffsetY = y * detail;
};
const noShadow = (c) => { c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0; };

// keep drawing off the face: everything outside the face outline
function behindFace(c, f, grow = 1) {
  const m = f.centre;
  c.beginPath(); c.rect(-1e4, -1e4, 3e4, 3e4);
  OVAL.forEach((i, n) => {
    const p = f.P[i]; const x = m.x + (p.x - m.x) * grow; const y = m.y + (p.y - m.y) * grow;
    if (n) c.lineTo(x, y); else c.moveTo(x, y);
  });
  c.closePath(); c.clip('evenodd');
}
// same, for the whole head including hair (approximate)
function behindHead(c, f) {
  on(c, f, f.centre, (g) => {
    g.beginPath(); g.rect(-3000, -3000, 6000, 6000); g.ellipse(-Math.sin(f.yaw) * 14, -12, 57, 80, 0, 0, TAU);
  });
  c.clip('evenodd');
}

// ---------- small vocabulary of shapes ----------
function leaf(c, x, y, len, wid, ang, a, b) {
  c.save(); c.translate(x, y); c.rotate(ang);
  c.fillStyle = a; c.beginPath(); c.moveTo(0, 0);
  c.bezierCurveTo(len * 0.25, -wid, len * 0.75, -wid * 0.8, len, 0);
  c.bezierCurveTo(len * 0.75, wid * 0.8, len * 0.25, wid, 0, 0); c.fill();
  noShadow(c);
  c.fillStyle = b; c.beginPath(); c.moveTo(0, 0);
  c.bezierCurveTo(len * 0.25, wid, len * 0.75, wid * 0.8, len, 0); c.lineTo(0, 0); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = Math.max(0.35, wid * 0.08);
  c.beginPath(); c.moveTo(len * 0.08, 0); c.lineTo(len * 0.86, 0); c.stroke();
  c.restore();
}
function petals(c, r, n, wide, col, turn = 0) {
  for (let i = 0; i < n; i++) {
    c.save(); c.rotate((i / n) * TAU + turn);
    c.fillStyle = col; c.beginPath(); c.moveTo(0, 0);
    c.bezierCurveTo(-wide, -r * 0.35, -wide * 0.95, -r * 1.02, 0, -r * 0.96);
    c.bezierCurveTo(wide * 0.95, -r * 1.02, wide, -r * 0.35, 0, 0); c.fill();
    c.strokeStyle = 'rgba(120,20,30,.13)'; c.lineWidth = r * 0.035; c.stroke();
    c.restore();
  }
}
function camellia(c, r, cols, heart = '#f7c548') {
  softShadow(c, 2, 1); petals(c, r, 7, r * 0.46, cols[0]); noShadow(c);
  petals(c, r * 0.76, 6, r * 0.36, cols[1], 0.4);
  petals(c, r * 0.5, 5, r * 0.26, cols[2], 0.1);
  c.fillStyle = heart; c.beginPath(); c.arc(0, 0, r * 0.17, 0, TAU); c.fill();
  c.fillStyle = 'rgba(150,80,10,.5)';
  for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(Math.cos(i * 1.05) * r * 0.1, Math.sin(i * 1.05) * r * 0.1, r * 0.025, 0, TAU); c.fill(); }
}
function daisy(c, r, col = '#fffaf0', heart = '#f0a92e') {
  softShadow(c, 1.5, 1); petals(c, r, 11, r * 0.2, col); noShadow(c);
  c.fillStyle = heart; c.beginPath(); c.arc(0, 0, r * 0.32, 0, TAU); c.fill();
  c.fillStyle = 'rgba(160,80,10,.28)'; c.beginPath(); c.arc(r * 0.05, r * 0.07, r * 0.24, 0, TAU); c.fill();
}
function star(c, r, col) {
  c.fillStyle = col; c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU - Math.PI / 2; const q = i % 2 ? r * 0.5 : r;
    c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q);
  }
  c.closePath(); c.fill();
}
function cloud(c) {
  softShadow(c, 4, 2, 0.22); c.fillStyle = '#fffdf8'; c.beginPath();
  for (const [x, y, r] of [[-22, 4, 13], [-8, -5, 17], [12, -2, 15], [26, 6, 11], [2, 8, 16]]) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); }
  c.fill(); noShadow(c);
  c.fillStyle = 'rgba(150,185,205,.35)'; c.beginPath(); c.ellipse(2, 15, 28, 6, 0, 0, TAU); c.fill();
}
function wheat(c, col = '#e3a93b', dark = '#b97a1d') {
  c.strokeStyle = dark; c.lineWidth = 1.3; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(3, -18, 0, -40); c.stroke();
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) {
    c.save(); c.translate(1.2 - i * 0.2, -19 - i * 4.4); c.rotate(s * 0.55);
    c.strokeStyle = col; c.lineWidth = 0.5; c.beginPath(); c.moveTo(0, -5); c.lineTo(s * 1.2, -15); c.stroke();
    c.fillStyle = s < 0 ? col : dark; c.beginPath(); c.ellipse(s * 1.6, -3, 2, 4.4, 0, 0, TAU); c.fill(); c.restore();
  }
  c.fillStyle = col; c.beginPath(); c.ellipse(0, -47, 2, 5, 0, 0, TAU); c.fill();
}

// Things worn around the head: put at angle deg on a ring, so they turn with the head
function ring(c, f, items, { r = 55, y = 7, sag = 20, back = false } = {}) {
  const list = items.map((it) => ({ it, a: rad(it.deg) + f.yaw })).filter(({ a }) => (Math.cos(a) > (back ? -2 : 0.02)));
  list.sort((p, q) => (p.it.z || 0) - (q.it.z || 0) || Math.cos(p.a) - Math.cos(q.a));
  on(c, f, f.top, (g) => {
    for (const { it, a } of list) {
      const z = Math.cos(a);
      g.save();
      g.translate(Math.sin(a) * r, y + sag * (1 - z) + z * Math.sin(f.pitch) * r * 0.5 + (it.dy || 0));
      g.rotate(Math.sin(a) * 0.75 + (it.turn || 0));
      g.scale(lerp(0.62, 1, z) * (it.s || 1), it.s || 1);
      it.draw(g);
      g.restore();
    }
  });
}

// full-frame drifting pieces (confetti, snow, petals): purely a function of time
function drift(c, env, n, seed, piece, { speed = 0.12, sway = 0.03, size = [0.012, 0.024] } = {}) {
  const r = rng(seed); const { W, H, t } = env;
  for (let i = 0; i < n; i++) {
    const x0 = r(); const y0 = r(); const v = lerp(0.6, 1.4, r()) * speed; const ph = r() * TAU; const s = lerp(size[0], size[1], r()) * W; const k = r();
    const y = ((y0 + t * v) % 1.12) - 0.06;
    c.save(); c.translate((x0 + Math.sin(t * 1.1 + ph) * sway) * W, y * H); piece(c, s, ph + t * lerp(0.7, 2.4, k), i, k); c.restore();
  }
}

// ---------- the filters ----------
const wreath = {
  id: 'wreath', face: true,
  draw(c, f) {
    const L = (k, a, b) => ({ draw: (g) => stamp(g, sprite(`w-leaf${k}`, [-4, -15, 40, 30], (q) => { softShadow(q, 1.5, 1); leaf(q, 0, 0, 27, 10, 0, a, b); })) });
    const cam = (k, r, cols) => (g) => stamp(g, sprite(`w-cam${k}`, [-r - 5, -r - 5, 2 * r + 10, 2 * r + 12], (q) => camellia(q, r, cols)));
    const red = ['#d9473f', '#e8695c', '#f49a86']; const peach = ['#f6a27c', '#fbbd9b', '#ffdcc4']; const cream = ['#f7e3c5', '#fdf0da', '#fff9ec'];
    const day = (g) => stamp(g, sprite('w-day', [-13, -13, 26, 28], (q) => daisy(q, 10)));
    const items = [];
    for (let d = -84; d <= 84; d += 12) {
      const k = (d / 12) & 1;
      items.push({ deg: d - 3, turn: -Math.PI / 2 - 0.7, z: 0, dy: -2, ...L(k, k ? '#2f7d4f' : '#5d9e4b', k ? '#22623d' : '#457f38') });
      items.push({ deg: d + 3, turn: d < 0 ? Math.PI - 0.5 : 0.5, z: 0, dy: 3, s: 0.8, ...L(k ? 0 : 1, k ? '#5d9e4b' : '#2f7d4f', k ? '#457f38' : '#22623d') });
    }
    items.push({ deg: -10, z: 3, dy: -4, draw: cam('r', 19, red) }, { deg: 24, z: 2, draw: cam('p', 16, peach) }, { deg: -46, z: 2, draw: cam('c', 15, cream) },
      { deg: 58, z: 2, draw: cam('r2', 13, red) }, { deg: -76, z: 2, draw: cam('p2', 12, peach) }, { deg: 84, z: 1, draw: cam('c2', 12, cream) },
      { deg: 7, z: 4, dy: 8, s: 0.8, draw: day }, { deg: -29, z: 4, dy: 7, s: 0.9, draw: day }, { deg: 41, z: 4, dy: -8, draw: day }, { deg: -62, z: 4, dy: -7, s: 0.8, draw: day }, { deg: 72, z: 4, dy: 8, s: 0.75, draw: day });
    ring(c, f, items, { y: -7 });
  },
  frame(c, env) {
    const cols = ['#f49a86', '#fbbd9b', '#fff0da'];
    drift(c, env, 13, 41, (g, s, a, i) => { g.rotate(a); g.scale(s, s * (0.55 + 0.45 * Math.sin(a * 1.3))); g.fillStyle = cols[i % 3]; g.beginPath(); g.moveTo(0, -1); g.bezierCurveTo(1, -0.6, 0.7, 0.8, 0, 1); g.bezierCurveTo(-0.7, 0.8, -1, -0.6, 0, -1); g.fill(); }, { speed: 0.07 });
  },
};

const olive = {
  id: 'olive', face: true,
  draw(c, f, env) {
    const L = (k, a, b) => (g) => stamp(g, sprite(`o-leaf${k}`, [-3, -8, 34, 18], (q) => { softShadow(q, 1.2, 0.8); leaf(q, 0, 0, 26, 5.4, 0, a, b); }));
    const fruit = (g) => stamp(g, sprite('o-fruit', [-7, -8, 14, 18], (q) => { softShadow(q, 1.2, 0.8); q.fillStyle = '#5c6b2f'; q.beginPath(); q.ellipse(0, 0, 4.4, 6, 0.2, 0, TAU); q.fill(); noShadow(q); q.fillStyle = 'rgba(255,255,220,.5)'; q.beginPath(); q.ellipse(-1.5, -2.2, 1, 1.9, 0.3, 0, TAU); q.fill(); }));
    const items = []; const cols = [['#7d9a55', '#5f7d3f'], ['#a7ba7c', '#86a05c'], ['#94a96b', '#6f8a4b']];
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) {
      const d = s * (9 + i * 9.5); const dir = s > 0 ? Math.PI : 0;
      const [a, b] = cols[(i + (s > 0 ? 1 : 0)) % 3];
      items.push({ deg: d, turn: dir + s * 0.62, z: i % 2, dy: -1, draw: L(a, a, b) }, { deg: d + s * 4, turn: dir - s * 0.5, z: 1, dy: 1, s: 0.92, draw: L(cols[i % 3][0], ...cols[i % 3]) });
      if (i % 3 === 1) items.push({ deg: d + s * 3, z: 3, dy: 6, draw: fruit });
    }
    ring(c, f, items, { y: -7, sag: 22 });
    // a white dove with a twig, hovering beside the head
    const side = f.yaw > 0.12 ? -1 : 1; f.mem.side = lerp(f.mem.side ?? side, side, Math.min(1, env.dt * 3));
    const t = env.t; const bob = Math.sin(t * 2.1) * 4;
    const p = f.at(f.top, f.mem.side * 76 + Math.sin(t * 0.9) * 5, -44 + bob); const edge = f.unit * 50;
    p.x = Math.min(env.W - edge, Math.max(edge, p.x)); p.y = Math.max(edge * 0.9, p.y);
    on(c, f, p, (g) => { const k = f.mem.side >= 0 ? -1.12 : 1.12; g.scale(k, Math.abs(k)); dove(g, t); }, f.angle * 0.35);
  },
};
function dove(c, t) {
  const flap = Math.sin(t * 9);
  const wing = (key, col, shade) => sprite(key, [-34, -44, 60, 52], (q) => {
    softShadow(q, 2, 1.2, 0.2); q.fillStyle = col; q.beginPath(); q.moveTo(-6, 4);
    q.bezierCurveTo(-10, -18, 2, -36, 20, -41); q.bezierCurveTo(17, -34, 20, -31, 18, -27); q.bezierCurveTo(22, -24, 18, -18, 17, -16);
    q.bezierCurveTo(20, -12, 15, -7, 14, -5); q.bezierCurveTo(14, 2, 6, 6, -6, 4); q.fill(); noShadow(q);
    q.strokeStyle = shade; q.lineWidth = 1; for (const [a, b] of [[17, -27], [16, -16], [13, -6]]) { q.beginPath(); q.moveTo(a, b); q.quadraticCurveTo(a - 9, b + 1, a - 14, b + 8); q.stroke(); }
  });
  c.save(); c.translate(2, -4); c.scale(0.9, 0.28 + 0.82 * flap); c.rotate(0.25); stamp(c, wing('d-far', '#dfe6e6', '#b9c7c8')); c.restore();
  stamp(c, sprite('d-body', [-44, -22, 90, 44], (q) => {
    softShadow(q, 2.5, 1.5, 0.24); q.fillStyle = '#fdfcf8'; q.beginPath(); q.moveTo(-28, -8);
    q.bezierCurveTo(-24, -17, -12, -15, -9, -8); q.bezierCurveTo(2, -9, 14, -6, 20, -1); q.lineTo(40, -6); q.lineTo(37, 0); q.lineTo(42, 4); q.lineTo(35, 7); q.lineTo(36, 12); q.lineTo(19, 8);
    q.bezierCurveTo(8, 15, -14, 15, -20, 1); q.bezierCurveTo(-24, 1, -28, -2, -28, -8); q.fill(); noShadow(q);
    q.fillStyle = 'rgba(150,175,180,.32)'; q.beginPath(); q.ellipse(0, 9, 15, 3.4, 0.05, 0, TAU); q.fill();
    q.fillStyle = '#e8954a'; q.beginPath(); q.moveTo(-27.5, -9); q.lineTo(-34.5, -5.4); q.lineTo(-27, -4.6); q.fill();
    q.fillStyle = '#33302c'; q.beginPath(); q.arc(-21.5, -9.4, 1.5, 0, TAU); q.fill();
    q.strokeStyle = '#6f8a4b'; q.lineWidth = 1.2; q.beginPath(); q.moveTo(-28, -5); q.quadraticCurveTo(-36, -4, -41, 6); q.stroke();
    leaf(q, -33, -4, 9, 2.6, 2.4, '#7d9a55', '#5f7d3f'); leaf(q, -36, -1, 9, 2.6, 0.7, '#a7ba7c', '#86a05c'); leaf(q, -39.5, 3, 9, 2.6, 2.2, '#7d9a55', '#5f7d3f');
  }));
  c.save(); c.translate(0, -3); c.scale(1, 0.28 + 0.82 * flap); stamp(c, wing('d-near', '#ffffff', '#ccd8d8')); c.restore();
}

const straw = {
  id: 'straw', face: true,
  draw(c, f, env) {
    const sway = Math.sin(f.pitch);
    on(c, f, f.top, (g) => {
      g.translate(0, -9); g.scale(1, 1 + sway * 0.12);
      stamp(g, sprite('s-hat', [-112, -84, 224, 116], (q) => {
        const weave = (x0, x1, y0, y1, a) => { q.strokeStyle = `rgba(140,85,20,${a})`; q.lineWidth = 0.7; for (let y = y0; y < y1; y += 3.4) { q.beginPath(); for (let x = x0; x <= x1; x += 4) q.lineTo(x, y + ((x / 4) & 1 ? 0.8 : -0.8) + 0.0016 * x * x); q.stroke(); } };
        // brim
        softShadow(q, 5, 4, 0.34); q.fillStyle = '#e4b662'; q.beginPath(); q.moveTo(-106, 6); q.bezierCurveTo(-92, -26, 92, -26, 106, 6); q.bezierCurveTo(78, 30, -78, 30, -106, 6); q.fill(); noShadow(q);
        q.save(); q.clip(); weave(-108, 108, -26, 34, 0.26); q.fillStyle = 'rgba(120,65,10,.28)'; q.beginPath(); q.ellipse(0, -7, 66, 15, 0, 0, TAU); q.fill(); q.restore();
        q.strokeStyle = '#c48f38'; q.lineWidth = 1.8; q.beginPath(); q.moveTo(-105, 6); q.bezierCurveTo(-78, 29, 78, 29, 105, 6); q.stroke();
        // crown
        const dome = () => { q.beginPath(); q.moveTo(-59, -6); q.bezierCurveTo(-60, -52, -44, -79, 0, -79); q.bezierCurveTo(44, -79, 60, -52, 59, -6); q.bezierCurveTo(38, 7, -38, 7, -59, -6); };
        q.fillStyle = '#efc777'; dome(); q.fill(); q.save(); dome(); q.clip(); weave(-64, 64, -82, 8, 0.24);
        q.fillStyle = 'rgba(255,240,190,.4)'; q.beginPath(); q.ellipse(-22, -52, 19, 27, 0.35, 0, TAU); q.fill(); q.fillStyle = 'rgba(130,70,10,.16)'; q.beginPath(); q.ellipse(52, -30, 18, 52, 0, 0, TAU); q.fill();
        q.fillStyle = '#c8452f'; q.beginPath(); q.moveTo(-62, -27); q.bezierCurveTo(-38, -13, 38, -13, 62, -27); q.lineTo(62, -7); q.bezierCurveTo(38, 7, -38, 7, -62, -7); q.fill();
        q.strokeStyle = 'rgba(255,220,190,.55)'; q.lineWidth = 0.9; q.setLineDash([3, 2.4]); for (const y of [-24, -10]) { q.beginPath(); q.moveTo(-62, y); q.bezierCurveTo(-38, y + 14, 38, y + 14, 62, y); q.stroke(); } q.restore();
      }));
    });
    const ear = (k, a) => ({ deg: 38 + k, z: 1, turn: a + Math.sin(env.t * 1.7 + k) * 0.05, draw: (g) => stamp(g, sprite('s-wheat', [-16, -70, 32, 76], (q) => { softShadow(q, 1.5, 1); wheat(q); })) });
    ring(c, f, [ear(-6, -0.5), ear(2, -0.12), ear(9, 0.3), { deg: 40, z: 2, dy: 2, draw: (g) => stamp(g, sprite('s-day', [-14, -14, 28, 30], (q) => daisy(q, 11))) }, { deg: 52, z: 3, dy: 5, s: 0.75, draw: (g) => stamp(g, sprite('s-day', [-14, -14, 28, 30], (q) => daisy(q, 11))) }], { r: 59, y: -13, sag: -10 });
  },
};

const lamb = {
  id: 'lamb', face: true,
  draw(c, f, env) {
    const flick = Math.sin(env.t * 1.6) > 0.93 ? Math.sin(env.t * 40) * 0.12 : 0;
    on(c, f, f.top, (g) => {
      for (const s of [-1, 1]) {
        g.save(); g.translate(s * 53 + Math.sin(f.yaw) * 14, 12); g.scale(s, 1); g.rotate(0.32 + f.open * -0.25 + flick * s + s * f.angle * 0.5);
        stamp(g, sprite('l-ear', [-6, -18, 66, 38], (q) => {
          softShadow(q, 2.5, 1.5); q.fillStyle = '#f3e6d3'; q.beginPath(); q.moveTo(0, -9); q.bezierCurveTo(22, -20, 50, -12, 56, 4); q.bezierCurveTo(46, 19, 16, 17, 0, 9); q.fill(); noShadow(q);
          q.fillStyle = '#f2b3a4'; q.beginPath(); q.moveTo(8, -3); q.bezierCurveTo(24, -11, 42, -7, 48, 4); q.bezierCurveTo(38, 11, 18, 10, 8, 5); q.fill();
        }));
        g.restore();
      }
    });
    c.save(); behindFace(c, f, 0.97);
    on(c, f, f.centre, (g) => stamp(g, sprite('l-wool', [-92, -108, 184, 170], (q) => {
      const r = rng(7); const puffs = [];
      for (let a = 158; a <= 382; a += 9) for (const [k, big] of [[0.98, 15], [0.8, 13]]) puffs.push([Math.cos(rad(a)) * 66 * k, Math.sin(rad(a)) * 88 * k + 4, big + r() * 5]);
      softShadow(q, 4, 2.5, 0.3); q.fillStyle = '#fbf3e4'; q.beginPath(); for (const [x, y, s] of puffs) { q.moveTo(x + s, y); q.arc(x, y, s, 0, TAU); } q.fill(); noShadow(q);
      for (const [x, y, s] of puffs) { q.fillStyle = 'rgba(255,255,255,.55)'; q.beginPath(); q.arc(x - s * 0.2, y - s * 0.25, s * 0.68, 0, TAU); q.fill(); q.strokeStyle = 'rgba(196,164,122,.55)'; q.lineWidth = 1.1; q.beginPath(); q.arc(x, y, s * 0.55, 0.4 + r() * 2, 3.6 + r() * 2); q.stroke(); }
    })));
    c.restore();
    blush(c, f, 'rgba(240,120,105,.3)');
    on(c, f, f.nose, (g) => stamp(g, sprite('l-nose', [-14, -11, 28, 30], (q) => {
      softShadow(q, 1.6, 1); q.fillStyle = '#e58f86'; q.beginPath(); q.moveTo(-10, -5); q.bezierCurveTo(-6, -9, 6, -9, 10, -5); q.bezierCurveTo(10, 2, 3, 7, 0, 7); q.bezierCurveTo(-3, 7, -10, 2, -10, -5); q.fill(); noShadow(q);
      q.fillStyle = 'rgba(255,255,255,.55)'; q.beginPath(); q.ellipse(-3.5, -4.6, 3.2, 1.5, -0.2, 0, TAU); q.fill();
    })));
  },
};
function blush(c, f, col) {
  for (const [p, s] of [[f.cheekL, -1], [f.cheekR, 1]]) on(c, f, p, (g) => { g.globalAlpha *= Math.max(0, Math.min(1, 1.15 - s * f.yaw * 2)); stamp(g, sprite(`blush${col}`, [-18, -14, 36, 28], (q) => {
    const gr = q.createRadialGradient(0, 0, 1, 0, 0, 16); gr.addColorStop(0, col); gr.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); q.fillStyle = gr; q.fillRect(-18, -14, 36, 28);
  })); }); // the cheek turned away fades
}

const lion = {
  id: 'lion', face: true,
  draw(c, f, env) {
    const puff = 1 + f.open * 0.1 + Math.sin(env.t * 1.4) * 0.008;
    c.save(); behindFace(c, f, 0.96);
    on(c, f, f.centre, (g) => {
      g.translate(0, -4);
      const mane = (key, col, dark, rx, ry, n, len, wid) => sprite(key, [-122, -128, 244, 256], (q) => {
        const r = rng(n); softShadow(q, 4, 2.5, 0.32);
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU; const l = len * lerp(0.86, 1.14, r());
          q.save(); q.translate(Math.cos(a) * rx, Math.sin(a) * ry); q.rotate(a + lerp(-0.12, 0.22, r()));
          q.fillStyle = i % 2 ? col : dark; q.beginPath(); q.moveTo(-16, -wid); q.bezierCurveTo(l * 0.4, -wid * 1.15, l * 0.8, -wid * 0.5, l, wid * 0.35); q.bezierCurveTo(l * 0.7, wid * 0.7, l * 0.3, wid * 1.2, -16, wid); q.fill(); q.restore();
        }
      });
      g.save(); g.scale(puff, puff); stamp(g, mane('n-back', '#a34a1d', '#8a3a15', 66, 76, 26, 46, 13)); g.restore();
      for (const s of [-1, 1]) { g.save(); g.translate(s * 57 + Math.sin(f.yaw) * 10, -88); g.rotate(s * (0.25 + f.open * 0.2)); stamp(g, sprite('n-ear', [-30, -30, 60, 62], (q) => { softShadow(q, 2.5, 1.5); q.fillStyle = '#eda44c'; q.beginPath(); q.arc(0, 0, 19.5, 0, TAU); q.fill(); noShadow(q); q.fillStyle = '#7d3a1b'; q.beginPath(); q.arc(0, 3, 11, 0, TAU); q.fill(); })); g.restore(); }
      stamp(g, mane('n-front', '#e58a2c', '#d2701f', 52, 68, 24, 36, 12));
    });
    c.restore();
    on(c, f, f.nose, (g) => stamp(g, sprite('n-nose', [-46, -14, 92, 42], (q) => {
      softShadow(q, 1.6, 1); q.fillStyle = '#6b3423'; q.beginPath(); q.moveTo(-12, -5); q.bezierCurveTo(-6, -10, 6, -10, 12, -5); q.bezierCurveTo(12, 2, 4, 9, 0, 9); q.bezierCurveTo(-4, 9, -12, 2, -12, -5); q.fill(); noShadow(q);
      q.fillStyle = 'rgba(255,235,220,.5)'; q.beginPath(); q.ellipse(-4, -4.8, 3.8, 1.6, -0.2, 0, TAU); q.fill();
      q.fillStyle = 'rgba(110,55,30,.75)'; for (const s of [-1, 1]) for (const [x, y] of [[17, 10], [23, 14], [16, 17]]) { q.beginPath(); q.arc(s * x, y, 1.25, 0, TAU); q.fill(); }
      q.strokeStyle = 'rgba(255,250,240,.85)'; q.lineWidth = 0.9; for (const s of [-1, 1]) for (const [y0, y1] of [[9, 3], [13, 12], [16, 21]]) { q.beginPath(); q.moveTo(s * 20, y0); q.quadraticCurveTo(s * 32, (y0 + y1) / 2 - 1, s * 43, y1); q.stroke(); }
    })));
  },
};

const NOTE = ['#c8452f', '#1f7a6c', '#e0982a', '#5b4b9a', '#d56a86'];
function note(c, k, i) {
  stamp(c, sprite(`note${k}-${i}`, [-16, -34, 40, 46], (q) => {
    const body = () => {
      q.beginPath(); q.ellipse(0, 0, 6.6, 4.9, -0.35, 0, TAU); if (k === 1) q.ellipse(17, -3, 6.6, 4.9, -0.35, 0, TAU); q.fill(); q.stroke();
      q.beginPath(); q.moveTo(5.6, -2); q.lineTo(5.6, -25);
      if (k === 0) { q.bezierCurveTo(8, -18, 15, -17, 13, -8); q.bezierCurveTo(13, -13, 8, -14, 5.6, -15); }
      if (k === 1) { q.lineTo(22.6, -28); q.lineTo(22.6, -5); q.moveTo(5.6, -21); q.lineTo(22.6, -24); }
      q.stroke();
    };
    softShadow(q, 2, 1); q.fillStyle = q.strokeStyle = '#fffaf0'; q.lineWidth = 6; body(); noShadow(q);
    q.fillStyle = q.strokeStyle = NOTE[i]; q.lineWidth = 2.5; body(); q.lineWidth = 0.1; q.beginPath(); q.ellipse(0, 0, 6.6, 4.9, -0.35, 0, TAU); if (k === 1) q.ellipse(17, -3, 6.6, 4.9, -0.35, 0, TAU); q.fill();
  }));
}
const sing = {
  id: 'sing', face: true,
  draw(c, f, env) {
    const m = f.mem; m.notes ??= []; m.last ??= 0; m.n ??= 0;
    if (env.dt > 0 && f.open > 0.22 && env.t - m.last > 0.2) { m.last = env.t; m.n++; m.notes.push({ t: env.t, n: m.n, x: f.mouth.x, y: f.mouth.y, u: f.unit, s: m.n % 2 ? 1 : -1 }); }
    m.notes = m.notes.filter((n) => env.t - n.t < 2.4 && env.t >= n.t);
    for (const n of m.notes) {
      const a = (env.t - n.t) / 2.4; const r = rng(n.n * 97 + 3); r(); const spread = lerp(58, 122, r());
      c.save(); c.globalAlpha = a > 0.75 ? (1 - a) * 4 : 1;
      c.translate(n.x + n.s * n.u * (spread * a ** 0.36 + Math.sin(a * 9 + n.n) * 7), n.y - n.u * a * 175); c.rotate(Math.sin(a * 8 + n.n) * 0.3);
      const z = n.u * lerp(0.5, 1.45, Math.min(1, a * 3)); c.scale(z, z); note(c, n.n % 3 === 2 ? 1 : 0, n.n % 5); c.restore();
    }
    on(c, f, f.top, (g) => {
      const t = env.t; const hop = Math.abs(Math.sin(t * 3)) * (f.open > 0.2 ? 5 : 1.2);
      for (const [i, x, y] of [[0, -52, -34], [2, 58, -44]]) { g.save(); g.translate(x + Math.sin(t * 1.2 + i) * 4, y + Math.cos(t * 1.5 + i) * 5); g.rotate(Math.sin(t * 1.3 + i) * 0.2); g.scale(1.1, 1.1); note(g, i ? 1 : 0, i); g.restore(); }
      g.translate(2, -31 - hop); bird(g, f.open, t);
    });
  },
};
function bird(c, open, t) {
  c.scale(1.12, 1.12);
  c.save(); c.translate(-24, -13); c.rotate(-open * 0.35); c.fillStyle = '#e0982a'; c.beginPath(); c.moveTo(2, -4); c.lineTo(-10, -2 - open); c.lineTo(2, 1); c.fill(); c.restore();
  c.save(); c.translate(-24, -10); c.rotate(open * 0.5); c.fillStyle = '#bf7414'; c.beginPath(); c.moveTo(2, -1.5); c.lineTo(-8, 0.8); c.lineTo(3, 3); c.fill(); c.restore();
  stamp(c, sprite('b-body', [-32, -34, 80, 60], (q) => {
    q.strokeStyle = '#a3611c'; q.lineWidth = 1.7; for (const x of [-3, 5]) { q.beginPath(); q.moveTo(x, 12); q.lineTo(x - 1, 21); q.moveTo(x - 5, 22); q.lineTo(x - 1, 20.5); q.lineTo(x + 4, 22); q.stroke(); }
    softShadow(q, 2.5, 1.6); q.fillStyle = '#2f8f9d'; q.beginPath(); q.moveTo(-25, -14); q.bezierCurveTo(-25, -30, -5, -32, 0, -18); q.bezierCurveTo(8, -12, 20, -6, 42, -14); q.lineTo(40, -6); q.lineTo(44, -3); q.bezierCurveTo(28, 10, 16, 16, 2, 16); q.bezierCurveTo(-18, 16, -26, 2, -25, -14); q.fill(); noShadow(q);
    q.fillStyle = '#f6d9a8'; q.beginPath(); q.moveTo(-24, -8); q.bezierCurveTo(-14, -8, 2, -2, 8, 14); q.bezierCurveTo(-14, 20, -25, 6, -24, -8); q.fill();
    q.fillStyle = '#fffdf6'; q.beginPath(); q.arc(-15, -17, 4, 0, TAU); q.fill(); q.fillStyle = '#26231f'; q.beginPath(); q.arc(-15.7, -17, 2.5, 0, TAU); q.fill(); q.fillStyle = '#fff'; q.beginPath(); q.arc(-16.5, -18, 0.8, 0, TAU); q.fill();
  }));
  c.save(); c.translate(6, -3); c.rotate(-0.1 - open * (0.35 + 0.3 * Math.sin(t * 16))); stamp(c, sprite('b-wing', [-6, -9, 34, 24], (q) => { softShadow(q, 1.5, 1, 0.2); q.fillStyle = '#1f6f7d'; q.beginPath(); q.moveTo(-3, -4); q.bezierCurveTo(8, -9, 20, -4, 27, -3); q.bezierCurveTo(20, 9, 2, 14, -3, -4); q.fill(); })); c.restore();
}

const glasses = {
  id: 'glasses', face: true,
  draw(c, f, env) {
    // pencil behind the ear
    const s = f.yaw > 0.15 ? -1 : 1;
    on(c, f, f.at(f.eye, s * 66 - Math.sin(f.yaw) * 34, -20), (g) => { g.scale(s, 1); g.rotate(-0.42); stamp(g, sprite('g-pencil', [-34, -8, 72, 18], (q) => {
      softShadow(q, 2, 1.4); q.fillStyle = '#d9473f'; q.fillRect(-20, -4, 40, 8); noShadow(q); q.fillStyle = 'rgba(255,255,255,.28)'; q.fillRect(-20, -2.4, 40, 2); q.fillStyle = 'rgba(90,10,10,.25)'; q.fillRect(-20, 1.6, 40, 2.4);
      q.fillStyle = '#c9ccc6'; q.fillRect(-25, -4, 5, 8); q.fillStyle = '#f1a49a'; q.beginPath(); q.arc(-25, 0, 4, Math.PI / 2, -Math.PI / 2); q.fill();
      q.fillStyle = '#f2d3a0'; q.beginPath(); q.moveTo(20, -4); q.lineTo(32, 0); q.lineTo(20, 4); q.fill(); q.fillStyle = '#38302b'; q.beginPath(); q.moveTo(28.4, -1.2); q.lineTo(32, 0); q.lineTo(28.4, 1.2); q.fill();
    })); });
    const gap = 29; const mid = f.at(f.eye, Math.sin(f.yaw) * 4, 3);
    on(c, f, mid, (g) => {
      const sq = Math.cos(f.yaw); const far = f.yaw;
      // arms reach back to the ears
      g.strokeStyle = '#7a3f1d'; g.lineCap = 'round'; g.lineWidth = 3.4;
      for (const s of [-1, 1]) { const x0 = s * (gap + 20) * sq; const x1 = s * 50 - Math.sin(far) * 34; if (s * (x1 - x0) > 0) { g.beginPath(); g.moveTo(x0, -4); g.lineTo(x1, -3); g.stroke(); } }
      g.scale(sq, 1);
      for (const s of [-1, 1]) {
        g.save(); g.translate(s * gap, 0); g.scale(1 - s * far * 0.12, 1);
        stamp(g, sprite('g-lens', [-28, -28, 56, 58], (q) => {
          q.fillStyle = 'rgba(214,236,232,.16)'; q.beginPath(); q.arc(0, 0, 20.5, 0, TAU); q.fill();
          softShadow(q, 2, 1.5, 0.35); q.strokeStyle = '#8c4a22'; q.lineWidth = 4.6; q.beginPath(); q.arc(0, 0, 21.5, 0, TAU); q.stroke(); noShadow(q);
          const r = rng(19); for (let i = 0; i < 26; i++) { const a = r() * TAU; q.fillStyle = r() > 0.5 ? 'rgba(236,170,88,.85)' : 'rgba(70,28,12,.7)'; q.beginPath(); q.ellipse(Math.cos(a) * 21.5, Math.sin(a) * 21.5, 1 + r() * 2.2, 0.9 + r() * 0.8, a + 1.57, 0, TAU); q.fill(); }
          q.strokeStyle = 'rgba(255,240,215,.6)'; q.lineWidth = 0.8; q.beginPath(); q.arc(0, 0, 22.8, 3.5, 4.9); q.stroke();
        }));
        const gl = ((env.t * 0.35 + (s > 0 ? 0.08 : 0)) % 1) * 90 - 45;
        g.beginPath(); g.arc(0, 0, 19, 0, TAU); g.clip(); g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.moveTo(gl - 4, -24); g.lineTo(gl + 6, -24); g.lineTo(gl - 8, 24); g.lineTo(gl - 18, 24); g.fill();
        g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(-9, -9, 5, 2.6, -0.8, 0, TAU); g.fill(); g.restore();
      }
      g.strokeStyle = '#8c4a22'; g.lineWidth = 4.2; g.beginPath(); g.moveTo(-8.5, -4); g.quadraticCurveTo(0, -10, 8.5, -4); g.stroke();
    });
  },
};

const PARTY = ['#d9473f', '#1f7a6c', '#f0b440', '#f49a86', '#4f86b8', '#fff3dc'];
const party = {
  id: 'party', face: true,
  draw(c, f, env) {
    on(c, f, f.top, (g) => {
      g.translate(Math.sin(f.yaw) * 6, -2); g.rotate(-0.14 + Math.sin(env.t * 2) * 0.015);
      stamp(g, sprite('p-cone', [-52, -126, 104, 146], (q) => {
        const cone = () => { q.beginPath(); q.moveTo(-38, -4); q.lineTo(0, -106); q.lineTo(38, -4); q.bezierCurveTo(22, 9, -22, 9, -38, -4); };
        softShadow(q, 4, 3); q.fillStyle = '#fff3dc'; cone(); q.fill(); noShadow(q); q.save(); cone(); q.clip();
        ['#d9473f', '#f0b440', '#1f7a6c', '#d9473f'].forEach((col, i) => { q.fillStyle = col; q.beginPath(); const y = 2 - i * 29; q.moveTo(-46, y); q.quadraticCurveTo(0, y + 16, 46, y - 12); q.lineTo(46, y - 25); q.quadraticCurveTo(0, y + 3, -46, y - 13); q.fill(); });
        q.fillStyle = 'rgba(60,20,10,.14)'; q.beginPath(); q.moveTo(0, -106); q.lineTo(42, 0); q.lineTo(12, 8); q.fill(); q.fillStyle = 'rgba(255,255,255,.22)'; q.beginPath(); q.moveTo(0, -106); q.lineTo(-26, 4); q.lineTo(-15, 7); q.fill(); q.restore();
        const r = rng(5); for (let i = 0; i < 34; i++) { const a = (i / 34) * TAU; q.save(); q.translate(0, -106); q.rotate(a); q.fillStyle = i % 2 ? '#f49a86' : '#ffe0cf'; q.beginPath(); q.ellipse(0, -7.5, 1.6, 7 + r() * 3, 0, 0, TAU); q.fill(); q.restore(); }
        q.fillStyle = '#e8695c'; q.beginPath(); q.arc(0, -106, 5, 0, TAU); q.fill();
        for (let x = -36; x <= 36; x += 6) { q.fillStyle = (x / 6) & 1 ? '#fff9ec' : '#f7e3c5'; q.beginPath(); q.arc(x, -2 + 6.5 * (1 - (x / 38) ** 2), 5, 0, TAU); q.fill(); }
      }));
    });
    // paper blower: open your mouth and it rolls out
    const m = f.mem; m.blow = lerp(m.blow ?? 0, f.open, Math.min(1, env.dt * 14));
    const dir = f.yaw < -0.12 ? -1 : 1; const len = 16 + m.blow * 82;
    on(c, f, f.mouth, (g) => {
      g.scale(dir, 1); g.rotate(0.24 - m.blow * 0.1);
      g.fillStyle = 'rgba(40,20,10,.2)'; g.fillRect(4, 3, len, 6);
      for (let x = 0, i = 0; x < len; x += 7, i++) { g.fillStyle = i % 2 ? '#fff3dc' : '#1f7a6c'; g.fillRect(4 + x, -5, Math.min(7.2, len - x), 10); }
      g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(4, -4, len, 2.4);
      const r = lerp(13, 5.5, m.blow); g.save(); g.translate(4 + len, 5 - r); g.fillStyle = '#17614f'; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.strokeStyle = '#fff3dc'; g.lineWidth = 1.5; g.beginPath(); for (let a = 0; a < 9; a += 0.3) g.lineTo(Math.cos(a) * r * (1 - a / 10), Math.sin(a) * r * (1 - a / 10)); g.stroke(); g.restore();
      g.fillStyle = '#f0b440'; g.beginPath(); g.moveTo(-5, -3.4); g.lineTo(8, -5.4); g.lineTo(8, 5.4); g.lineTo(-5, 3.4); g.fill();
    });
  },
  frame(c, env) {
    drift(c, env, 44, 11, (g, s, a, i, k) => { g.rotate(a); g.scale(1, Math.cos(a * 1.7)); g.fillStyle = PARTY[i % 6]; if (k > 0.66) { g.beginPath(); g.arc(0, 0, s * 0.42, 0, TAU); g.fill(); } else if (k > 0.33) g.fillRect(-s * 0.5, -s * 0.28, s, s * 0.56); else { g.strokeStyle = PARTY[i % 6]; g.lineWidth = s * 0.26; g.beginPath(); for (let x = -1; x <= 1; x += 0.25) g.lineTo(x * s * 0.9, Math.sin(x * 6) * s * 0.3); g.stroke(); } }, { speed: 0.16 });
  },
};

const rainbow = {
  id: 'rainbow', face: true,
  draw(c, f, env) {
    c.save(); behindHead(c, f);
    on(c, f, f.centre, (g) => {
      f.mem.born ??= env.t; const grow = Math.max(0, Math.min(1, (env.t - f.mem.born) / 1.1)); const cols = ['#d9473f', '#ee8a3c', '#f5c84c', '#4f9d62', '#3f86b5', '#6a5aa8'];
      g.lineWidth = 8.4; g.lineCap = 'butt';
      cols.forEach((col, i) => { g.strokeStyle = col; g.beginPath(); g.arc(0, 2, 128 - i * 8, Math.PI, Math.PI + Math.PI * (1 - (1 - grow) ** 3)); g.stroke(); });
      g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 2; g.beginPath(); g.arc(0, 2, 130, Math.PI, Math.PI * (1 + grow)); g.stroke();
      for (const s of [-1, 1]) { g.save(); g.translate(s * 107 + Math.sin(env.t * 0.9 + s) * 4, 8 + Math.cos(env.t * 1.2 + s) * 2); g.scale(s * 1.15, 1.15); stamp(g, sprite('r-cloud', [-46, -30, 92, 60], cloud)); g.restore(); }
    });
    c.restore();
    blush(c, f, 'rgba(240,130,100,.28)');
    on(c, f, f.top, (g) => { const r = rng(23); for (let i = 0; i < 8; i++) { const x = lerp(-78, 78, r()); const y = lerp(-62, 26, r()); const a = Math.max(0, Math.sin(env.t * 2.4 + i * 1.9)); if (Math.abs(x) < 44 && y > -30) continue; g.save(); g.translate(x, y); g.scale(a * 7, a * 7); g.fillStyle = '#fffbe9'; g.beginPath(); g.moveTo(0, -1); g.quadraticCurveTo(0.12, -0.12, 1, 0); g.quadraticCurveTo(0.12, 0.12, 0, 1); g.quadraticCurveTo(-0.12, 0.12, -1, 0); g.quadraticCurveTo(-0.12, -0.12, 0, -1); g.fill(); g.restore(); } });
  },
};

const stars = {
  id: 'stars', face: true,
  draw(c, f, env) {
    const all = Array.from({ length: 11 }, (_, i) => ({ i, a: (i / 11) * TAU + env.t * 0.8 }));
    const put = (g, { i, a }) => { const z = Math.cos(a); const s = lerp(0.55, 1.25, (z + 1) / 2) * [1, 0.62, 0.8][i % 3]; g.save(); g.translate(Math.sin(a) * 84, z * 19 + Math.sin(env.t * 2 + i) * 3); g.rotate(Math.sin(env.t * 1.5 + i * 2) * 0.35); g.scale(s, s); stamp(g, sprite(`st${i % 3}`, [-20, -20, 40, 42], (q) => { q.shadowColor = 'rgba(255,214,110,.95)'; q.shadowBlur = 7 * detail; star(q, 11.5, '#fff4d2'); noShadow(q); star(q, 11.5, ['#ffe08a', '#fff4d2', '#ffc85a'][i % 3]); q.fillStyle = 'rgba(255,255,255,.75)'; q.beginPath(); q.arc(-2.6, -3, 2.2, 0, TAU); q.fill(); })); g.restore(); };
    const p = f.at(f.top, 0, -20);
    c.save(); behindHead(c, f); on(c, f, p, (g) => { g.rotate(-0.12); all.filter(({ a }) => Math.cos(a) < 0).forEach((s) => put(g, s)); }); c.restore();
    on(c, f, p, (g) => { g.rotate(-0.12); all.filter(({ a }) => Math.cos(a) >= 0).sort((x, y) => Math.cos(x.a) - Math.cos(y.a)).forEach((s) => put(g, s)); });
  },
  back(c, { W, H }) { c.save(); c.globalCompositeOperation = 'multiply'; const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8f8cc4'); g.addColorStop(0.45, '#d8d3ec'); g.addColorStop(1, '#bdb9de'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); },
  frame(c, env) {
    const r = rng(77); const { W, H, t } = env;
    for (let i = 0; i < 34; i++) { const x = r() * W; const y = r() ** 1.4 * H * 0.8; const s = lerp(0.0016, 0.0046, r()) * W; c.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * lerp(0.5, 1.6, r()) + i)); c.fillStyle = '#fff3cf'; c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill(); }
    c.globalAlpha = 1;
  },
};

const beanie = {
  id: 'beanie', face: true,
  draw(c, f, env) {
    on(c, f, f.top, (g) => {
      g.translate(0, -7);
      g.save(); g.translate(-Math.sin(f.yaw) * 8 - Math.sin(f.angle) * 6, -77); g.rotate(Math.sin(env.t * 2.4) * 0.05 - f.angle * 0.5); stamp(g, sprite('k-pom', [-28, -30, 56, 58], (q) => { const r = rng(3); softShadow(q, 3, 2); q.fillStyle = '#f7ead4'; q.beginPath(); q.arc(0, 0, 16, 0, TAU); q.fill(); noShadow(q); q.lineWidth = 1.7; for (let i = 0; i < 90; i++) { const a = r() * TAU; const l = 9 + r() * 12; q.strokeStyle = ['#fffaf0', '#f3dfc1', '#e6c9a0'][i % 3]; q.beginPath(); q.moveTo(Math.cos(a) * 5, Math.sin(a) * 5); q.lineTo(Math.cos(a + 0.12) * l, Math.sin(a + 0.12) * l); q.stroke(); } })); g.restore();
      stamp(g, sprite('k-hat', [-72, -76, 144, 108], (q) => {
        const body = () => { q.beginPath(); q.moveTo(-60, 12); q.bezierCurveTo(-68, -44, -38, -71, 0, -71); q.bezierCurveTo(38, -71, 68, -44, 60, 12); q.closePath(); };
        softShadow(q, 4, 3); q.fillStyle = '#1f7a6c'; body(); q.fill(); noShadow(q); q.save(); body(); q.clip();
        const band = (y, h, col) => { q.fillStyle = col; q.beginPath(); q.moveTo(-72, y); q.quadraticCurveTo(0, y - 13, 72, y); q.lineTo(72, y + h); q.quadraticCurveTo(0, y + h - 13, -72, y + h); q.fill(); };
        band(-34, 15, '#f7ead4'); q.fillStyle = '#c8452f';
        for (let x = -60; x <= 60; x += 12) { const y = -33 + 0.0023 * x * x - 0.5; q.beginPath(); q.moveTo(x, y - 6); q.lineTo(x + 5, y); q.lineTo(x, y + 6); q.lineTo(x - 5, y); q.fill(); }
        q.strokeStyle = 'rgba(0,30,25,.16)'; q.lineWidth = 0.9; for (let y = -76; y < 14; y += 5) for (let x = -70; x < 70; x += 6) { q.beginPath(); q.moveTo(x, y); q.lineTo(x + 3, y + 3.4); q.lineTo(x + 6, y); q.stroke(); }
        q.fillStyle = 'rgba(0,20,20,.14)'; q.beginPath(); q.ellipse(56, -22, 20, 50, 0, 0, TAU); q.fill(); q.restore();
        softShadow(q, 3, 2.4); q.fillStyle = '#c8452f'; q.beginPath(); q.moveTo(-63, 4); q.quadraticCurveTo(0, -13, 63, 4); q.quadraticCurveTo(68, 14, 63, 25); q.quadraticCurveTo(0, 7, -63, 25); q.quadraticCurveTo(-68, 14, -63, 4); q.fill(); noShadow(q);
        q.lineWidth = 1.7; for (let x = -60; x <= 60; x += 5.2) { const y = 4 + 17 * ((x / 63) ** 2 - 1) * 0.5; q.strokeStyle = 'rgba(70,10,5,.3)'; q.beginPath(); q.moveTo(x, y + 2); q.lineTo(x * 1.01, y + 19); q.stroke(); q.strokeStyle = 'rgba(255,200,170,.25)'; q.beginPath(); q.moveTo(x + 2.3, y + 2); q.lineTo(x * 1.01 + 2.3, y + 19); q.stroke(); }
      }));
    });
    blush(c, f, 'rgba(230,90,80,.28)');
  },
  frame(c, env) { drift(c, env, 46, 29, (g, s, a, i, k) => { g.fillStyle = `rgba(255,255,255,${0.6 + k * 0.4})`; if (k > 0.75) { g.rotate(a * 0.4); g.strokeStyle = '#fff'; g.lineWidth = s * 0.16; for (let j = 0; j < 3; j++) { g.rotate(TAU / 6); g.beginPath(); g.moveTo(-s, 0); g.lineTo(s, 0); for (const e of [-1, 1]) { g.moveTo(e * s * 0.55, 0); g.lineTo(e * s * 0.85, s * 0.3); g.moveTo(e * s * 0.55, 0); g.lineTo(e * s * 0.85, -s * 0.3); } g.stroke(); } } else { g.beginPath(); g.arc(0, 0, s * 0.42, 0, TAU); g.fill(); } }, { speed: 0.1, size: [0.008, 0.024] }); },
};

const vine = {
  id: 'vine', face: true,
  draw(c, f) {
    const V = (k, a, b) => (g) => stamp(g, sprite(`v-leaf${k}`, [-20, -36, 40, 44], (q) => {
      softShadow(q, 1.8, 1.2); q.fillStyle = a; q.beginPath(); q.moveTo(0, 3); q.bezierCurveTo(-7, 5, -13, 1, -12, -4); q.lineTo(-17, -8); q.quadraticCurveTo(-14, -13, -10.5, -15); q.lineTo(-11, -22); q.quadraticCurveTo(-6, -22, -4, -21); q.lineTo(0, -31); q.lineTo(4, -21); q.quadraticCurveTo(6, -22, 11, -22); q.lineTo(10.5, -15); q.quadraticCurveTo(14, -13, 17, -8); q.lineTo(12, -4); q.bezierCurveTo(13, 1, 7, 5, 0, 3); q.fill(); noShadow(q);
      q.fillStyle = b; q.globalAlpha = 0.45; q.beginPath(); q.moveTo(0, 3); q.lineTo(0, -31); q.lineTo(4, -21); q.quadraticCurveTo(6, -22, 11, -22); q.lineTo(10.5, -15); q.quadraticCurveTo(14, -13, 17, -8); q.lineTo(12, -4); q.bezierCurveTo(13, 1, 7, 5, 0, 3); q.fill(); q.globalAlpha = 1;
      q.strokeStyle = 'rgba(245,255,215,.6)'; q.lineWidth = 0.8; q.beginPath(); q.moveTo(0, 3); q.lineTo(0, -26); for (const s of [-1, 1]) { q.moveTo(0, -3); q.lineTo(s * 12, -8); q.moveTo(0, -10); q.lineTo(s * 8, -19); } q.stroke();
    }));
    const bunch = (g) => stamp(g, sprite('v-grape', [-20, -8, 40, 60], (q) => {
      q.strokeStyle = '#7a5a2c'; q.lineWidth = 2; q.beginPath(); q.moveTo(0, -5); q.lineTo(0, 6); q.stroke(); softShadow(q, 2, 1.4);
      for (const [y, xs] of [[7, [-9, 0, 9]], [14, [-12, -4, 4, 12]], [21, [-9, 0, 9]], [28, [-6, 3]], [34, [-3, 5]], [41, [1]]]) for (const x of xs) { q.fillStyle = (x + y) & 1 ? '#6d3f86' : '#83529d'; q.beginPath(); q.arc(x, y, 6, 0, TAU); q.fill(); q.fillStyle = 'rgba(255,240,255,.5)'; q.beginPath(); q.arc(x - 2, y - 2.2, 1.5, 0, TAU); q.fill(); }
    }));
    const items = [];
    for (let i = -7; i <= 7; i++) { const k = ((i % 3) + 3) % 3; const col = [['#4f8a3c', '#2f6a2b'], ['#79a83f', '#517f2a'], ['#3b7a45', '#255c33']][k]; items.push({ deg: i * 12.4, turn: (i % 2 ? 0.45 : -0.45), z: i % 2 ? 1 : 0, dy: i % 2 ? 5 : 0, s: i % 2 ? 0.88 : 1, draw: V(k, ...col) }); }
    // twisted branch under the leaves
    on(c, f, f.top, (g) => { g.lineCap = 'round'; for (const [o, col] of [[0, '#7a5a2c'], [2.4, '#a07c44']]) { g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); for (let a = -86; a <= 86; a += 6) { const q = rad(a) + f.yaw; if (Math.cos(q) < 0) continue; g.lineTo(Math.sin(q) * 55, -2 + 20 * (1 - Math.cos(q)) + Math.cos(q) * Math.sin(f.pitch) * 27 + Math.sin(a * 0.12 + o) * 2); } g.stroke(); } });
    ring(c, f, items, { y: -2 });
    // grapes always hang straight down
    const swing = f.mem; swing.a = lerp(swing.a ?? f.angle, f.angle, 0.12);
    ring(c, f, [-82, 80].map((deg, i) => ({ deg, dy: 3, s: i ? 0.95 : 1.08, turn: -Math.sin(rad(deg) + f.yaw) * 0.75 - swing.a, draw: bunch })), { y: -2 });
    ring(c, f, [{ deg: -82, dy: 2, turn: -0.5, s: 0.8, draw: V(1, '#79a83f', '#517f2a') }, { deg: 80, dy: 2, turn: 0.5, s: 0.8, draw: V(0, '#4f8a3c', '#2f6a2b') }], { y: -2 });
  },
};

const together = {
  id: 'together', face: false, caption: true,
  frame(c, env) {
    const { W, H } = env; const m = W * 0.042; const r = W * 0.06;
    const hole = () => { c.moveTo(m + r, m); c.arcTo(W - m, m, W - m, H - m, r); c.arcTo(W - m, H - m, m, H - m, r); c.arcTo(m, H - m, m, m, r); c.arcTo(m, m, W - m, m, r); c.closePath(); };
    c.fillStyle = '#fbf1de'; c.beginPath(); c.rect(0, 0, W, H); hole(); c.fill('evenodd');
    c.strokeStyle = 'rgba(200,69,47,.75)'; c.lineWidth = W * 0.004; c.setLineDash([W * 0.014, W * 0.01]); c.strokeRect(m * 0.5, m * 0.5, W - m, H - m); c.setLineDash([]);
    const posy = sprite('t-posy', [-12, -14, 128, 128], (q) => {
      const lf = [[8, 40, 40, 11, 0.95], [40, 6, 40, 11, 0.55], [16, 62, 38, 9, 1.35], [66, 10, 36, 9, 0.2], [30, 34, 40, 11, 0.8], [6, 80, 26, 7, 1.7], [88, 6, 22, 6, 0]];
      lf.forEach(([x, y, l, w, a], i) => { softShadow(q, 1.6, 1); leaf(q, x, y, l, w, a, i % 2 ? '#2f7d4f' : '#6ea04f', i % 2 ? '#22623d' : '#4f8038'); });
      const at = (x, y, fn) => { q.save(); q.translate(x, y); fn(); q.restore(); };
      at(22, 22, () => camellia(q, 21, ['#d9473f', '#e8695c', '#f49a86'])); at(58, 14, () => camellia(q, 14, ['#f6a27c', '#fbbd9b', '#ffdcc4'])); at(12, 60, () => camellia(q, 13, ['#f7e3c5', '#fdf0da', '#fff9ec'])); at(44, 40, () => daisy(q, 10)); at(82, 10, () => daisy(q, 7.5)); at(8, 86, () => daisy(q, 7));
    });
    const s = W / 330; const sway = Math.sin(env.t * 1.2) * 0.02;
    for (const [x, y, k] of [[0, 0, 1], [W, H, -1]]) { c.save(); c.translate(x, y); c.scale(k * s, k * s); c.rotate(sway); stamp(c, posy); c.restore(); }
  },
};

// the tray, group by group; js/more.js, js/funny.js and js/guise.js add the filters that are not in this file
export const GROUPS = {
  funny: ['food', 'bigface', 'accordion', 'googly', 'bighead', 'clones', 'brows', 'teeth', 'popeyes', 'candy', 'noodles', 'kettle', 'tears', 'gum', 'bag', 'zoom'],
  guise: ['grandpa', 'grandma', 'baby', 'wigs', 'hats', 'knight', 'astronaut', 'diver', 'detective', 'snowman', 'burger', 'sunflower', 'alien'],
  lens: ['mirror', 'peep', 'kaleido', 'planet', 'waterfall', 'scan', 'puzzle', 'popart', 'pixel'],
  play: ['frog', 'blink', 'lean', 'rank', 'pick', 'ask', 'catch', 'sing'],
  animal: ['lamb', 'lion', 'puppy', 'cat', 'bunny', 'elephant'],
  nature: ['wreath', 'olive', 'vine', 'butterfly', 'bird', 'rainbow', 'stars'],
  dress: ['glasses', 'shades', 'china', 'sakura', 'koi', 'freckles', 'sparkle', 'gent', 'straw', 'sunhat', 'pilot', 'gradcap', 'phones', 'party', 'beanie'],
  scene: ['blur', 'meadow', 'shore', 'mybg'],
  style: ['together', 'polaroid', 'film', 'camcorder', 'comic', 'sketch', 'glitch'],
};
const RANK = ['none', ...Object.values(GROUPS).flat()];
const inOrder = (list) => list.sort((a, b) => RANK.indexOf(a.id) - RANK.indexOf(b.id));
export const groupOf = (id) => Object.keys(GROUPS).find((g) => GROUPS[g].includes(id));
export const FILTERS = inOrder([{ id: 'none', face: false }, wreath, olive, sing, lamb, lion, straw, vine, rainbow, stars, glasses, party, beanie, together]);
export function addFilters(list) { for (const f of list) if (!FILTERS.some((g) => g.id === f.id)) FILTERS.push(f); inOrder(FILTERS); }
// drawing tools shared with js/more.js
export const kit = { TAU, rad, lerp, rng, sprite, stamp, on, ring, drift, behindFace, behindHead, blush, softShadow, noShadow, leaf, daisy, cloud, canvas: (w, h) => makeCanvas(w, h) };
export const byId = (id) => FILTERS.find((f) => f.id === id) || FILTERS[0];

// ---------- colour looks: only blending, so every phone can do them ----------
export const LOOKS = ['natural', 'warm', 'fresh', 'coffee', 'dusk', 'mono', 'memory'];
export function applyLook(c, look, W, H) {
  if (look === 'natural') return;
  const wash = (mode, col) => { c.globalCompositeOperation = mode; c.fillStyle = col; c.fillRect(0, 0, W, H); };
  c.save();
  if (look === 'warm') { wash('soft-light', 'rgba(255,176,92,.42)'); wash('screen', 'rgba(60,26,6,.4)'); }
  if (look === 'fresh') { wash('soft-light', 'rgba(170,222,235,.42)'); wash('screen', 'rgba(18,36,44,.55)'); }
  if (look === 'coffee') { wash('saturation', 'rgba(140,120,100,.4)'); wash('soft-light', 'rgba(150,92,48,.5)'); wash('screen', 'rgba(52,34,22,.55)'); }
  if (look === 'dusk') { wash('soft-light', 'rgba(214,96,120,.36)'); wash('screen', 'rgba(38,16,58,.5)'); }
  if (look === 'mono') { wash('saturation', '#808080'); wash('soft-light', 'rgba(255,255,255,.12)'); }
  if (look === 'memory') {
    wash('saturation', 'rgba(128,128,128,.45)'); wash('multiply', 'rgba(246,224,188,.75)'); wash('screen', 'rgba(38,22,30,.6)');
    const g = c.createRadialGradient(W / 2, H * 0.46, W * 0.3, W / 2, H * 0.5, H * 0.72); g.addColorStop(0, 'rgba(60,30,10,0)'); g.addColorStop(1, 'rgba(60,30,10,.5)'); c.globalCompositeOperation = 'multiply'; c.fillStyle = g; c.fillRect(0, 0, W, H);
  }
  c.restore();
}

// ---------- caption label ----------
export function drawCaption(c, env, text) {
  if (!text) return;
  const { W, H } = env; const size = W * 0.05; const y = H - (env.bottom || 0) - W * 0.11;
  c.save(); c.font = `600 ${size}px "Huninn UI","PingFang TC","Noto Sans TC","Microsoft JhengHei",system-ui,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  const max = W * 0.8; const w = Math.min(max, c.measureText(text).width) + size * 1.7; const h = size * 1.9;
  c.translate(W / 2, y); c.rotate(-0.018);
  c.fillStyle = 'rgba(40,20,10,.22)'; c.fillRect(-w / 2 + size * 0.1, -h / 2 + size * 0.14, w, h);
  c.fillStyle = '#fffaf0'; c.beginPath(); c.moveTo(-w / 2, -h / 2); c.lineTo(w / 2, -h / 2); c.lineTo(w / 2 - size * 0.4, 0); c.lineTo(w / 2, h / 2); c.lineTo(-w / 2, h / 2); c.lineTo(-w / 2 + size * 0.4, 0); c.closePath(); c.fill();
  c.fillStyle = '#6d2a1c'; c.fillText(text, 0, size * 0.06, max); c.restore();
}

/** One picture: source image already drawn; adds look, filter and caption. */
export function decorate(c, { filter, look, faces, env, caption }) {
  applyLook(c, look, env.W, env.H);
  c.save(); if (!(filter.solid && env.has3d)) filter.back?.(c, env); // the drawn backdrops belong to the drawn costumes
  const in3d = filter.solid && env.solid?.(c);
  if (filter.draw && !in3d) {
    const order = [...faces].sort((a, b) => a.unit - b.unit); // far to near
    order.forEach((f, i) => { c.save(); for (const near of order.slice(i + 1)) behindFace(c, near); filter.draw(c, f, env); c.restore(); });
  }
  if (!in3d) filter.frame?.(c, env); c.restore();
  if (!filter.writes) drawCaption(c, env, caption); // some frames write the words themselves
}

/** Little preview for the filter tray: the real filter on a paper face. */
export function thumbnail(...a) { // small copies of the artwork, let go straight after
  const was = [cache, held, detail]; cache = new Map(); held = 0; detail = 1.8; try { draftThumb(...a); } finally { dropSprites(); [cache, held, detail] = was; }
}
function draftThumb(c, filter, size, restingFace, words) {
  const W = size; const H = size;
  c.save(); c.clearRect(0, 0, W, H);
  if (filter.thumb) { filter.thumb(c, size, restingFace); c.restore(); return; }
  if (filter.id === 'together') { const q = size * 1.02; paper(c, restingFace(W / 2, H * 0.52, size / 30)); c.scale(size / q, size / q); filter.frame(c, { W: q, H: q, t: 0, dt: 0 }); c.restore(); return; }
  const wide = ['rainbow', 'lion', 'straw', 'stars'].includes(filter.id) || filter.view?.wide; const low = ['party', 'beanie'].includes(filter.id) || filter.view?.low;
  const f = restingFace(W / 2, H * (low ? 0.7 : 0.6), size / (wide ? 40 : low ? 38 : 32), { open: ['sing', 'party'].includes(filter.id) ? 1 : 0 });
  f.mem = { born: -9, blow: 0.45, notes: [{ t: 0.4, n: 4, x: f.mouth.x, y: f.mouth.y, u: f.unit, s: 1 }, { t: 0.9, n: 7, x: f.mouth.x, y: f.mouth.y, u: f.unit, s: -1 }], last: 9, ...filter.demo };
  paper(c, f); filter.draw?.(c, f, { W, H, t: 1.32, dt: 0, words }); c.restore();
}
export function paper(c, f, skin = '#f4c9a4', hair = '#5a3a2b') {
  on(c, f, f.centre, (g) => {
    g.fillStyle = hair; g.beginPath(); g.ellipse(0, -14, 56, 74, 0, 0, TAU); g.fill();
    g.fillStyle = skin; g.beginPath(); g.ellipse(0, 4, 48, 58, 0, 0, TAU); g.fill();
  });
  for (const e of [f.eyeL, f.eyeR]) on(c, f, e, (g) => { g.fillStyle = '#3a2620'; g.beginPath(); g.ellipse(0, 0, 4, 5.4, 0, 0, TAU); g.fill(); });
  on(c, f, f.mouth, (g) => { if (f.open > 0.3) { g.fillStyle = '#8c2f2a'; g.beginPath(); g.ellipse(0, 0, 9, 9, 0, 0, TAU); g.fill(); } else { g.strokeStyle = '#8c3a2a'; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.arc(0, -10, 14, 0.5, Math.PI - 0.5); g.stroke(); } });
}
