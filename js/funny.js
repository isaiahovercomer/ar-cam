// The funny set, fetched with the camera. Popular kinds of joke filter (big mouths, faces on food,
// bobbleheads, wavy mirrors, line scans…), each made again from scratch as an obvious paper cartoon:
// cut-outs keep a white edge and bent pictures sit in a drawn frame, so none can pass for a real photo.
import { kit, paper } from './filters.js';
const { TAU, lerp, rng, sprite, stamp, on, behindHead, softShadow, noShadow, leaf, canvas } = kit;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = (a, b, dt, speed) => lerp(a, b, 1 - Math.exp(-dt * speed));
const HEAD = '"Huninn UI","PingFang TC","Noto Sans TC","Microsoft JhengHei",system-ui,sans-serif';
const PAPER = '#fffaf0'; const INK = '#2c1712';
const box = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
const apart = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const say = (g, text, x, y, size, col, max, edge) => { g.font = `${size}px ${HEAD}`; g.textAlign = 'center'; g.textBaseline = 'middle'; if (edge) { g.lineJoin = 'round'; g.lineWidth = size * 0.2; g.strokeStyle = edge; g.strokeText(text, x, y, max); } g.fillStyle = col; g.fillText(text, x, y, max); };

// taps count from the moment a filter is chosen, and people side by side start on different ones
let first = null; let people = 0;
const reset = () => { first = null; people = 0; };
const taps = (env) => (env.px ? Math.max(0, env.taps - (first ??= env.taps)) : 0);
const kindOf = (f, env, n) => (!env.px ? 0 : ((f.mem.who ??= env.dt > 0 ? people++ : 0) + taps(env)) % n);

// ---------- paper cut-outs of the live picture ----------
const pool = {};
/** the picture as it looks now (color look included), copied once before anything is drawn on it */
function shotOf(c, env) {
  if (env.shot) return env.shot;
  const { width: w, height: h } = c.canvas; const key = env.px ? 'live' : 'thumb'; let s = pool[key];
  if (!s || s.width !== w || s.height !== h) s = pool[key] = canvas(w, h);
  const g = s.getContext('2d'); g.clearRect(0, 0, w, h); g.drawImage(c.canvas, 0, 0); return (env.shot = s);
}
// filters marked `sync` show the very frame the face was found in, so a cut-out never misses the eye it is cut round;
// `src(f)` is the face in that frame, while f itself is eased for steady artwork
const src = (f) => f.raw || f;
/** cuts the shape around `from` and sticks it at `to`, k times larger, with a white paper edge */
function piece(c, f, env, from, to, shape, k, { turn = 0, rim = 2.6, shade = 1 } = {}) {
  const s = shotOf(c, env); const u = f.unit;
  c.save(); c.translate(to.x, to.y); c.rotate(f.angle + turn); c.scale(k * u, k * u); c.save();
  if (shade) { const z = u * (env.px || 1); c.shadowColor = 'rgba(40,20,10,.34)'; c.shadowBlur = 3.5 * z; c.shadowOffsetY = 1.8 * z; }
  c.fillStyle = c.strokeStyle = PAPER; c.lineJoin = 'round'; c.lineWidth = (2 * rim) / k; c.beginPath(); shape(c); c.stroke(); c.fill(); c.restore();
  c.beginPath(); shape(c); c.clip(); c.scale(1 / u, 1 / u); c.rotate(-(f.raw || f).angle); c.translate(-from.x, -from.y); c.drawImage(s, 0, 0, env.W, env.H); c.restore();
}
const eyeShape = (f, s) => { const w = (s < 0 ? apart(f.P[33], f.P[133]) : apart(f.P[263], f.P[362])) / f.unit; const r = clamp(w * 0.66, 8, 13); return (g) => g.ellipse(0, -0.6, r, r * 0.74, 0, 0, TAU); };
const mouthShape = (f) => { const w = apart(f.P[61], f.P[291]) / f.unit; const gap = apart(f.P[13], f.P[14]) / f.unit; const rx = clamp(w * 0.62, 13, 24); const ry = clamp(gap / 2 + 8.5, 8.5, 26); return (g) => g.ellipse(0, 0, rx, ry, 0, 0, TAU); };
const headShape = (g) => { g.moveTo(0, -92); g.bezierCurveTo(40, -92, 63, -62, 60, -20); g.bezierCurveTo(57, 24, 36, 62, 0, 63); g.bezierCurveTo(-36, 62, -57, 24, -60, -20); g.bezierCurveTo(-63, -62, -40, -92, 0, -92); };

// ==================== your eyes and mouth on food ====================
const FOOD = {
  potato(q) { q.fillStyle = '#c99455'; q.beginPath(); q.moveTo(-14, -108); q.bezierCurveTo(34, -122, 78, -84, 76, -32); q.bezierCurveTo(75, -6, 92, 26, 78, 58); q.bezierCurveTo(62, 96, 10, 98, -26, 90); q.bezierCurveTo(-72, 80, -90, 38, -80, -2); q.bezierCurveTo(-74, -30, -82, -88, -14, -108); q.fill(); noShadow(q); q.fillStyle = 'rgba(255,226,168,.45)'; q.beginPath(); q.ellipse(-32, -66, 26, 13, -0.5, 0, TAU); q.fill(); q.strokeStyle = '#94632e'; q.lineWidth = 3; for (const [x, y, a] of [[34, -74, 0.3], [-60, 26, -0.4], [58, 34, 0.6], [6, 80, 0], [-22, -92, -0.2], [62, -14, 1]]) { q.save(); q.translate(x, y); q.rotate(a); q.beginPath(); q.arc(0, -5, 8, 0.6, Math.PI - 0.6); q.stroke(); q.restore(); } leaf(q, 6, -108, 24, 8, -0.8, '#7fae4a', '#557f2c'); leaf(q, 6, -108, 20, 7, -2.1, '#6e9e40', '#4a7327'); },
  lemon(q) { q.fillStyle = '#f5cf3c'; q.beginPath(); q.moveTo(0, -116); q.bezierCurveTo(12, -112, 14, -102, 28, -96); q.bezierCurveTo(72, -80, 86, -36, 82, 0); q.bezierCurveTo(78, 44, 50, 74, 22, 82); q.bezierCurveTo(14, 86, 12, 98, 0, 101); q.bezierCurveTo(-12, 98, -14, 86, -22, 82); q.bezierCurveTo(-50, 74, -78, 44, -82, 0); q.bezierCurveTo(-86, -36, -72, -80, -28, -96); q.bezierCurveTo(-14, -102, -12, -112, 0, -116); q.fill(); noShadow(q); q.fillStyle = 'rgba(255,250,205,.6)'; q.beginPath(); q.ellipse(-44, -54, 11, 24, 0.55, 0, TAU); q.fill(); q.fillStyle = 'rgba(190,135,0,.35)'; const r = rng(5); for (let i = 0; i < 46; i++) { const a = r() * TAU; const d = Math.sqrt(r()); q.beginPath(); q.arc(Math.cos(a) * 70 * d, -7 + Math.sin(a) * 82 * d, 1.5, 0, TAU); q.fill(); } leaf(q, 2, -110, 40, 12, -0.35, '#6ea04f', '#4f8038'); },
  toast(q) { const bread = (k) => { q.beginPath(); q.moveTo(-64 * k, 88 * k); q.lineTo(-64 * k, -28 * k); q.bezierCurveTo(-100 * k, -56 * k, -84 * k, -106 * k, -40 * k, -104 * k); q.lineTo(40 * k, -104 * k); q.bezierCurveTo(84 * k, -106 * k, 100 * k, -56 * k, 64 * k, -28 * k); q.lineTo(64 * k, 88 * k); q.quadraticCurveTo(0, 95 * k, -64 * k, 88 * k); q.fill(); }; q.scale(1.1, 1); q.fillStyle = '#a8642c'; bread(1); noShadow(q); q.fillStyle = '#f0c987'; bread(0.89); q.fillStyle = 'rgba(200,130,60,.3)'; const r = rng(9); for (let i = 0; i < 34; i++) { q.beginPath(); q.ellipse(lerp(-52, 52, r()), lerp(-80, 72, r()), 2.4, 1.5, r() * 3, 0, TAU); q.fill(); } q.fillStyle = '#ffe27a'; q.save(); q.translate(20, -70); q.rotate(0.18); box(q, -19, -13, 38, 25, 5); q.fill(); q.fillStyle = 'rgba(255,255,255,.65)'; box(q, -14, -9, 18, 6, 3); q.fill(); q.restore(); },
  rice(q) { q.fillStyle = '#fffdf6'; q.beginPath(); q.moveTo(0, -116); q.bezierCurveTo(28, -116, 40, -88, 86, 26); q.bezierCurveTo(108, 78, 78, 90, 40, 90); q.lineTo(-40, 90); q.bezierCurveTo(-78, 90, -108, 78, -86, 26); q.bezierCurveTo(-40, -88, -28, -116, 0, -116); q.fill(); noShadow(q); q.fillStyle = 'rgba(214,200,172,.55)'; const r = rng(21); for (let i = 0; i < 60; i++) { const y = lerp(-90, 50, r()); const w = lerp(14, 78, (y + 90) / 150); q.save(); q.translate(lerp(-w, w, r()), y); q.rotate(r() * 3); q.beginPath(); q.ellipse(0, 0, 4.2, 1.9, 0, 0, TAU); q.fill(); q.restore(); } q.fillStyle = '#26382f'; q.beginPath(); q.moveTo(-34, 56); q.lineTo(34, 56); q.lineTo(37, 92); q.lineTo(-37, 92); q.fill(); q.strokeStyle = 'rgba(120,160,130,.5)'; q.lineWidth = 1.4; for (const x of [-20, -4, 14, 26]) { q.beginPath(); q.moveTo(x, 58); q.lineTo(x + 2, 90); q.stroke(); } },
  cloud(q) { q.fillStyle = '#ffffff'; q.beginPath(); for (const [x, y, r] of [[0, -62, 48], [-46, -42, 42], [48, -40, 44], [-62, 10, 40], [64, 12, 40], [-36, 48, 42], [38, 48, 42], [0, 0, 74], [0, 58, 38]]) { q.moveTo(x + r, y); q.arc(x, y, r, 0, TAU); } q.fill(); noShadow(q); q.fillStyle = 'rgba(150,196,220,.38)'; q.beginPath(); for (const [x, y, r] of [[-40, 66, 22], [0, 76, 20], [40, 66, 22]]) { q.moveTo(x + r, y); q.arc(x, y, r, 0, TAU); } q.fill(); },
  tomato(q) { q.fillStyle = '#dc4630'; q.beginPath(); q.moveTo(0, -84); q.bezierCurveTo(46, -106, 92, -68, 92, -6); q.bezierCurveTo(92, 58, 50, 90, 0, 88); q.bezierCurveTo(-50, 90, -92, 58, -92, -6); q.bezierCurveTo(-92, -68, -46, -106, 0, -84); q.fill(); noShadow(q); q.fillStyle = 'rgba(255,214,190,.55)'; q.beginPath(); q.ellipse(-56, -44, 10, 22, 0.5, 0, TAU); q.fill(); for (const a of [-2.95, -2.3, -0.85, -0.2, 0.55, 2.6]) leaf(q, 0, -84, 40, 11, a, '#5d9e4b', '#3f7a34'); q.strokeStyle = '#4f8038'; q.lineWidth = 7; q.beginPath(); q.moveTo(0, -84); q.quadraticCurveTo(2, -102, 12, -110); q.stroke(); },
};
const FOODS = Object.keys(FOOD);
const food = {
  id: 'food', face: true, sync: true, view: { wide: true, low: true }, reset,
  draw(c, f, env) {
    const m = f.mem; const k = kindOf(f, env, FOODS.length); if (m.food !== k) { m.food = k; m.at = env.dt > 0 ? env.t : -9; }
    const a = env.t - m.at; const pop = 1 + 0.22 * Math.exp(-a * 5) * Math.cos(a * 16); const side = Math.sin(f.yaw) * 30; const nod = Math.sin(f.pitch) * 14; shotOf(c, env);
    const back = -Math.sin(f.yaw) * 18;
    on(c, f, f.at(f.centre, back, -8), (g) => {
      g.translate(0, 90); g.scale(2 - pop, pop * (1 + f.open * 0.05)); g.translate(0, -90); stamp(g, sprite(`fo-${FOODS[k]}`, [-114, -132, 228, 246], (q) => { softShadow(q, 5, 3, 0.36); FOOD[FOODS[k]](q); }));
      g.translate(side, nod); g.fillStyle = k === 5 ? 'rgba(255,170,140,.5)' : 'rgba(238,120,92,.42)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 48, 19, 13, 8.5, 0, 0, TAU); g.fill(); }
    });
    const put = (x, y) => f.at(f.centre, back + side * 1.25 + x, nod - 8 + y);
    piece(c, f, env, src(f).mouth, put(0, 37 + f.open * 5), mouthShape(f), 1.45); piece(c, f, env, src(f).eyeL, put(-29, -17), eyeShape(f, -1), 1.75); piece(c, f, env, src(f).eyeR, put(29, -17), eyeShape(f, 1), 1.75);
  },
};

// ==================== big eyes, big mouth ====================
const bigface = {
  id: 'bigface', face: true, sync: true, reset,
  draw(c, f, env) {
    const k = kindOf(f, env, 3); const w = Math.sin(env.t * 5) * 0.025; shotOf(c, env);
    if (k !== 2) piece(c, f, env, src(f).mouth, f.at(f.mouth, 0, 5 + f.open * 6), mouthShape(f), 2.25 + f.open * 0.35, { turn: w, rim: 3 });
    if (k !== 1) for (const s of [-1, 1]) piece(c, f, env, s < 0 ? src(f).eyeL : src(f).eyeR, f.at(s < 0 ? f.eyeL : f.eyeR, s * 8, -5), eyeShape(f, s), 2.35, { turn: -w * s, rim: 3 });
  },
};

// ==================== the jaw drops on a paper accordion ====================
const accordion = {
  id: 'accordion', face: true, sync: true, demo: { drop: 34 },
  draw(c, f, env) {
    const m = f.mem; m.v ??= 0; m.drop ??= 0; const want = f.open > 0.12 ? 16 + f.open * 78 : 0; shotOf(c, env);
    if (env.dt > 0) { const n = 4; for (let i = 0; i < n; i++) { const h = env.dt / n; m.v += ((want - m.drop) * 190 - m.v * 13) * h; m.drop = Math.max(0, m.drop + m.v * h); } }
    const d = m.drop; if (d < 1.5) return;
    const lip = f.P[14]; const chin = apart(lip, f.P[152]) / f.unit; const w = 41 * Math.cos(f.yaw); const x0 = -Math.sin(f.yaw) * 12; const gap = apart(f.P[13], lip) / f.unit; const bend = Math.sin(env.t * 2.4) * Math.min(5, d * 0.08);
    on(c, f, f.P[13], (g) => { // the folds between the lips
      const tall = d + gap; const n = 7; const row = tall / n; g.lineJoin = 'round';
      const edge = (s, i) => x0 + s * (w - 3 + (i % 2 ? 5 : 0)) + Math.sin((i / n) * Math.PI) * bend; const shade = env.px ? env.px * f.unit : 1;
      g.save(); g.shadowColor = 'rgba(40,20,10,.35)'; g.shadowBlur = 4 * shade; g.shadowOffsetY = 2 * shade; g.fillStyle = '#8f2817'; g.beginPath(); for (let i = 0; i <= n; i++) g.lineTo(edge(-1, i), i * row); for (let i = n; i >= 0; i--) g.lineTo(edge(1, i), i * row); g.closePath(); g.fill(); g.restore();
      for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? '#c8452f' : '#f0b440'; g.beginPath(); g.moveTo(edge(-1, i), i * row); g.lineTo(edge(1, i), i * row); g.lineTo(edge(1, i + 1), (i + 1) * row); g.lineTo(edge(-1, i + 1), (i + 1) * row); g.closePath(); g.fill(); g.fillStyle = i % 2 ? 'rgba(80,10,0,.22)' : 'rgba(255,255,255,.28)'; g.beginPath(); g.moveTo(edge(-1, i), i * row); g.lineTo(edge(1, i), i * row); g.lineTo(edge(1, i), (i + 0.45) * row); g.lineTo(edge(-1, i), (i + 0.45) * row); g.closePath(); g.fill(); }
      g.strokeStyle = PAPER; g.lineWidth = 3; g.beginPath(); g.moveTo(x0 - w, 0); g.lineTo(x0 + w, 0); g.stroke();
    });
    piece(c, f, env, src(f).P[14], f.at(lip, 0, d), (g) => { g.moveTo(x0 - w, 0); g.lineTo(x0 + w, 0); g.bezierCurveTo(x0 + w - 3, chin * 0.5, x0 * 0.6 + 20, chin + 2, x0 * 0.4, chin + 3.5); g.bezierCurveTo(x0 * 0.6 - 20, chin + 2, x0 - w + 3, chin * 0.5, x0 - w, 0); }, 1, { turn: Math.sin(env.t * 2.4) * Math.min(0.05, d * 0.001) });
  },
};

// ==================== wobbly craft eyes that spring out ====================
const googly = {
  id: 'googly', face: true, demo: { out: 0, eyes: [{ x: 3, y: 5, vx: 0, vy: 0 }, { x: -4, y: 4, vx: 0, vy: 0 }] },
  draw(c, f, env) {
    const m = f.mem; const dt = env.dt; m.eyes ??= [0, 1].map(() => ({ x: 0, y: 6, vx: 0, vy: 0 })); m.out ??= 0;
    if (dt > 0) {
      const mx = m.px ? clamp((f.eye.x - m.px.x) / f.unit, -20, 20) : 0; const my = m.px ? clamp((f.eye.y - m.px.y) / f.unit, -20, 20) : 0; m.px = { ...f.eye }; m.out = ease(m.out, f.open > 0.28 ? 1 : 0, dt, 11);
      m.eyes.forEach((e, i) => { e.vx += -mx * 13 + Math.sin(env.t * 21 + i * 2) * m.out * 14; e.vy += 420 * dt - my * 13; e.vx *= 1 - 1.6 * dt; e.vy *= 1 - 1.6 * dt; e.x += e.vx * dt; e.y += e.vy * dt; const r = Math.hypot(e.x, e.y); if (r > 9) { const nx = e.x / r; const ny = e.y / r; e.x = nx * 9; e.y = ny * 9; const v = e.vx * nx + e.vy * ny; if (v > 0) { e.vx -= 1.55 * v * nx; e.vy -= 1.55 * v * ny; } } });
    }
    for (const s of [-1, 1]) on(c, f, s < 0 ? f.eyeL : f.eyeR, (g) => {
      const o = m.out; const len = o * (46 + Math.sin(env.t * 19 + s) * 5); const a = s < 0 ? Math.PI - 0.22 - Math.sin(env.t * 7) * 0.1 * o : 0.22 + Math.sin(env.t * 8) * 0.1 * o;
      if (len > 4) {
        g.fillStyle = '#4a241b'; g.beginPath(); g.ellipse(0, 0, 11, 11, 0, 0, TAU); g.fill(); g.save(); g.rotate(a); g.lineCap = 'round';
        for (const [col, wd] of [['#5a5f66', 5], ['#c3c9cf', 2.6]]) { g.strokeStyle = col; g.lineWidth = wd; g.beginPath(); for (let i = 0; i <= 60; i++) { const q = i / 60; g.lineTo(q * len - Math.cos(q * TAU * 5) * 3, Math.sin(q * TAU * 5) * 8); } g.stroke(); } g.restore();
      }
      g.translate(Math.cos(a) * len, Math.sin(a) * len); const big = 1 + o * 0.25; g.scale(big, big);
      stamp(g, sprite('go-eye', [-30, -30, 60, 62], (q) => { softShadow(q, 3, 2.2, 0.4); q.fillStyle = INK; q.beginPath(); q.arc(0, 0, 22, 0, TAU); q.fill(); noShadow(q); q.fillStyle = '#ffffff'; q.beginPath(); q.arc(0, 0, 19.8, 0, TAU); q.fill(); q.fillStyle = 'rgba(120,150,170,.22)'; q.beginPath(); q.arc(0, 0, 19.8, 0, TAU); q.arc(-1.5, -3, 18.5, 0, TAU); q.fill('evenodd'); }));
      const e = m.eyes[s < 0 ? 0 : 1]; g.fillStyle = '#17100e'; g.beginPath(); g.arc(e.x, e.y, 10, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(e.x - 3.4, e.y - 3.8, 3, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-8, -11, 6, 3, -0.7, 0, TAU); g.fill();
    });
  },
};

// ==================== bobblehead ====================
const bighead = {
  id: 'bighead', face: true, sync: true, view: { low: true }, demo: { sway: 0.1 },
  draw(c, f, env) {
    const m = f.mem; m.sway ??= 0; m.sv ??= 0; shotOf(c, env);
    if (env.dt > 0) { const dx = m.lastX === undefined ? 0 : clamp((f.nose.x - m.lastX) / f.unit, -25, 25); m.lastX = f.nose.x; m.sv -= dx * 0.075; if (f.open > 0.3 && !m.wide) m.sv += (m.kick = -(m.kick || 1)) * 2.6; m.wide = f.open > 0.2; const n = 4; for (let i = 0; i < n; i++) { const h = env.dt / n; m.sv += (-m.sway * 95 - m.sv * 1.9) * h; m.sway = clamp(m.sway + m.sv * h, -0.42, 0.42); } }
    const thumb = !env.px; const foot = f.at(f.P[152], 0, 6); const lift = 15; const k = clamp(Math.min((env.W * 0.96) / (122 * f.unit), (foot.y - env.H * 0.015 - lift * f.unit) / (156 * f.unit)), 1.2, thumb ? 1.12 : 1.7); const q = src(f); const from = q.at(q.centre, -Math.sin(q.yaw) * 11, 0); const a = f.angle * 0.5 + m.sway * 0.9;
    on(c, f, foot, (g) => { // the spring in the neck
      g.lineCap = 'round'; const tip = -lift - 8; for (const [col, wd] of [['#4c5157', 8], ['#cfd5da', 4.4]]) { g.strokeStyle = col; g.lineWidth = wd; g.beginPath(); for (let i = 0; i <= 70; i++) { const q = i / 70; g.lineTo(Math.sin(q * TAU * 3.5) * 21 + Math.sin(m.sway) * lift * q * 2, lerp(14, tip, q)); } g.stroke(); }
    }, f.angle * 0.5);
    const reach = apart(f.centre, f.P[152]) / f.unit + 6; const up = f.unit * (reach * k + lift); const to = { x: foot.x + Math.sin(a) * up, y: foot.y - Math.cos(a) * up };
    piece(c, f, env, from, to, headShape, k, { turn: a - f.angle, rim: 4 });
  },
};

// ==================== lots of little you ====================
const clones = {
  id: 'clones', face: true, sync: true, view: { wide: true }, demo: {},
  draw(c, f, env) {
    const m = f.mem; const { W, H, t } = env; const S = Math.min(W, H); shotOf(c, env); const mini = (m.mini ??= canvas(168, 208)); const g = mini.getContext('2d'); g.clearRect(0, 0, 168, 208); const px = 1.18;
    const q = src(f); piece(g, f, { ...env, px: 1 }, q.at(q.centre, -Math.sin(q.yaw) * 11, 0), { x: 84, y: 121 }, headShape, px / f.unit, { turn: -f.angle, rim: 4, shade: 0 });
    const X = (x) => (env.flip ? W - x : x); const one = (x, y, h, r) => { c.save(); c.translate(X(x), y); c.rotate(env.flip ? -r : r); c.drawImage(mini, (-h * 168) / 208 / 2, -h * 0.58, (h * 168) / 208, h); c.restore(); };
    c.save(); behindHead(c, f); const n = Math.max(4, Math.round(17 / Math.max(1, env.faces?.length || 1))); const r = rng(77 + (m.who ??= env.dt > 0 ? people++ : 0) * 13);
    for (let i = 0; i < n; i++) { const x = (i + 0.5 + (r() - 0.5) * 0.8) / n; const big = lerp(0.17, 0.33, r()); const y = ((r() + t * lerp(0.05, 0.1, r())) % 1.36) - 0.18; one((((x * 5) % 1) + Math.sin(t * 0.9 + i) * 0.02) * W, y * H, big * S, Math.sin(t * lerp(0.8, 1.8, r()) + i) * 0.4); } c.restore();
    const list = (m.spit ??= []);
    if (env.dt > 0) { if (f.open > 0.26 && t - (m.shot ?? -9) > 0.13) { m.shot = t; const a = -Math.PI / 2 + f.yaw * 1.6 + (Math.random() - 0.5) * 1.7; const v = lerp(0.75, 1.15, Math.random()) * S; list.push({ x: f.mouth.x, y: f.mouth.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 0, w: (Math.random() - 0.5) * 9, at: t }); } for (const o of list) { o.vy += S * 2.1 * env.dt; o.x += o.vx * env.dt; o.y += o.vy * env.dt; o.r += o.w * env.dt; } m.spit = list.filter((o) => o.y < H * 1.25); }
    for (const o of m.spit) one(env.flip ? W - o.x : o.x, o.y, S * 0.27 * clamp((t - o.at) * 4 + 0.15, 0, 1), o.r);
  },
  reset,
};

// ==================== a river of tears ====================
let pond = { level: 0 };
const tears = {
  id: 'tears', face: true, view: { wide: true }, reset() { pond = { level: 0 }; },
  draw(c, f, env) {
    const m = f.mem; const t = env.t; m.cry = env.dt > 0 ? ease(m.cry ?? 0.35, 0.35 + f.open * 0.75, env.dt, 6) : m.cry ?? 0.7; const k = m.cry;
    for (const s of [-1, 1]) on(c, f, s < 0 ? f.eyeL : f.eyeR, (g) => {
      g.scale(s, 1); g.translate(2, 4); g.lineCap = 'round'; const wob = Math.sin(t * 9 + s) * 1.6; const flow = () => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(14 + k * 22, -8 - k * 34 + wob, 30 + k * 52, -k * 30, 32 + k * 62 + wob, 56); g.lineTo(36 + k * 66, 230); };
      const w = 7 + k * 11; for (const [col, wd] of [['rgba(255,250,240,.95)', w + 5], ['#3b93c4', w], ['#86cdec', w * 0.68]]) { g.strokeStyle = col; g.lineWidth = wd; flow(); g.stroke(); }
      g.strokeStyle = 'rgba(255,255,255,.92)'; g.lineWidth = w * 0.17; g.setLineDash([9, 15]); g.lineDashOffset = -t * 170; flow(); g.stroke(); g.setLineDash([]);
      g.fillStyle = PAPER; g.beginPath(); g.ellipse(-2, 1, 13, 6.4, 0, 0, TAU); g.fill(); g.fillStyle = '#86cdec'; g.beginPath(); g.ellipse(-2, 1, 11, 4.6, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-6, 0, 3.4, 1.5, -0.2, 0, TAU); g.fill();
      for (let i = 0; i < 6; i++) { const a = (t * 1.15 + i / 6) % 1; const x = lerp(6, 64 + i * 9, a) * (0.6 + k * 0.6); const y = -Math.sin(a * Math.PI) * (26 + ((i * 13) % 20)) * k * 1.4 + a * a * 60; g.save(); g.translate(x, y); g.scale(0.55 + 0.5 * k, 0.55 + 0.5 * k); g.fillStyle = PAPER; g.beginPath(); g.moveTo(0, -11); g.bezierCurveTo(3, -4, 8, 0, 8, 4); g.arc(0, 4, 8, 0, Math.PI); g.bezierCurveTo(-8, 0, -3, -4, 0, -11); g.fill(); g.fillStyle = '#4ba6d3'; g.beginPath(); g.moveTo(0, -7); g.bezierCurveTo(2, -2, 5.6, 1, 5.6, 4); g.arc(0, 4, 5.6, 0, Math.PI); g.bezierCurveTo(-5.6, 1, -2, -2, 0, -7); g.fill(); g.restore(); }
    });
  },
  frame(c, env) { // it fills the picture from below, with a duck on top
    const { W, H, t, faces } = env; const S = Math.min(W, H); const cry = Math.max(0, ...(faces || []).map((f) => f.open)); if (env.dt > 0) pond.level = clamp(pond.level + (cry > 0.2 ? 0.075 * cry : faces?.length ? 0.012 : -0.05) * env.dt, 0, 0.34); const top = H * (1 - 0.05 - pond.level);
    const wave = (y, amp, ph, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, H); for (let i = 0; i <= 30; i++) c.lineTo((i / 30) * W, y + Math.sin(i * 0.62 + ph) * amp); c.lineTo(W, H); c.fill(); };
    wave(top - S * 0.012, S * 0.014, t * 1.7, PAPER); wave(top, S * 0.014, t * 1.7, 'rgba(75,166,211,.74)');
    const x = W * (0.5 + Math.sin(t * 0.33) * 0.33); const dir = Math.cos(t * 0.33) > 0 ? 1 : -1; c.save(); c.translate(x, top - S * 0.045 + Math.sin(t * 1.7 + (x / W) * 18.6) * S * 0.012); c.rotate(Math.sin(t * 2.1) * 0.09); const k = S * 0.0036; c.scale(k * dir, k);
    stamp(c, sprite('te-duck', [-38, -40, 76, 66], (q) => { softShadow(q, 2, 1.4, 0.25); q.fillStyle = '#f7c744'; q.beginPath(); q.moveTo(-30, -6); q.bezierCurveTo(-24, 0, -12, -6, -2, -6); q.bezierCurveTo(6, -6, 24, -8, 22, 6); q.bezierCurveTo(20, 20, -4, 22, -14, 18); q.bezierCurveTo(-28, 14, -32, 2, -30, -6); q.fill(); q.beginPath(); q.arc(12, -18, 13, 0, TAU); q.fill(); noShadow(q); q.fillStyle = '#e8862c'; q.beginPath(); q.moveTo(23, -20); q.quadraticCurveTo(34, -20, 34, -15); q.quadraticCurveTo(28, -11, 22, -13); q.fill(); q.fillStyle = INK; q.beginPath(); q.arc(16, -21, 2.2, 0, TAU); q.fill(); q.strokeStyle = 'rgba(190,120,10,.6)'; q.lineWidth = 2; q.beginPath(); q.arc(-8, 3, 9, 0.2, 2.5); q.stroke(); })); c.restore();
    wave(top + S * 0.03, S * 0.016, t * 1.2 + 2, 'rgba(47,127,176,.5)');
  },
};

// ==================== bubble gum ====================
const gum = {
  id: 'gum', face: true, demo: { size: 0.72 },
  draw(c, f, env) {
    const m = f.mem; const t = env.t; m.size ??= 0;
    if (env.dt > 0) { if (m.pop !== undefined && t - m.pop < 1.5) m.size = 0; else { m.size += env.dt * (f.open < 0.2 ? 0.3 : 0); if (m.size > 0.12 && (m.size >= 1.18 || f.open > 0.32)) { m.pop = t; m.big = m.size; m.size = 0; m.seed = Math.floor(t * 100) + 1; } } }
    const a = m.pop === undefined ? 9 : t - m.pop;
    if (a < 1.5) on(c, f, f.at(f.mouth, 0, 2), (g) => { // splat on the face
      const k = clamp(a * 14, 0, 1); const R = 20 + 26 * m.big; const r = rng(m.seed || 3); g.save(); g.globalAlpha = clamp((1.5 - a) * 3, 0, 1); g.scale(k, k * (1 + a * 0.12)); g.fillStyle = PAPER; const blob = (grow) => { g.beginPath(); const q = rng(m.seed || 3); for (let i = 0; i <= 22; i++) { const v = (i % 22) / 22 * TAU; const d = (i % 2 ? 1 : 0.62) * R * lerp(0.8, 1.15, q()) + grow; g.lineTo(Math.cos(v) * d, Math.sin(v) * d * 0.86); } g.closePath(); g.lineJoin = 'round'; g.lineWidth = 9; g.stroke(); g.fill(); };
      g.strokeStyle = PAPER; blob(2.5); g.strokeStyle = g.fillStyle = '#ee7fa8'; blob(-1.5); g.fillStyle = 'rgba(255,225,236,.8)'; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse((r() - 0.5) * R, (r() - 0.5) * R * 0.8, 5, 2.4, -0.5, 0, TAU); g.fill(); } g.restore();
      if (a < 0.4) { g.strokeStyle = '#ee7fa8'; g.lineCap = 'round'; g.lineWidth = 4; for (let i = 0; i < 12; i++) { const v = (i / 12) * TAU; const d = 40 + 70 * m.big * (a / 0.4); g.beginPath(); g.moveTo(Math.cos(v) * d, Math.sin(v) * d); g.lineTo(Math.cos(v) * (d + 12), Math.sin(v) * (d + 12)); g.stroke(); } say(g, env.words?.pop || '', 0, -64 - a * 40, 34, '#c43f74', 150, PAPER); }
    });
    if (m.size > 0.02) on(c, f, f.at(f.mouth, Math.sin(f.yaw) * 14, 0), (g) => {
      const R = 6 + 50 * Math.pow(m.size, 0.8); const near = clamp((m.size - 0.85) / 0.3, 0, 1); g.translate(Math.sin(t * 31) * near * 1.6, R * 0.55); const w = 1 + Math.sin(t * 4) * 0.02; g.scale(w, 2 - w);
      stamp(g, { ...sprite('gu-ball', [-60, -60, 120, 122], (q) => { softShadow(q, 5, 3, 0.36); const gr = q.createRadialGradient(-16, -20, 4, 0, 0, 52); gr.addColorStop(0, '#ffc4d8'); gr.addColorStop(0.6, '#f28db2'); gr.addColorStop(1, '#dd6394'); q.fillStyle = gr; q.beginPath(); q.arc(0, 0, 50, 0, TAU); q.fill(); noShadow(q); q.fillStyle = 'rgba(255,255,255,.85)'; q.beginPath(); q.ellipse(-20, -26, 12, 6.5, -0.7, 0, TAU); q.fill(); q.beginPath(); q.arc(-32, -9, 3.4, 0, TAU); q.fill(); q.strokeStyle = 'rgba(255,240,246,.6)'; q.lineWidth = 3; q.beginPath(); q.arc(0, 0, 42, 0.35, 1.3); q.stroke(); }), x: -60 * (R / 50), y: -60 * (R / 50), w: 120 * (R / 50), h: 122 * (R / 50) });
    });
  },
};

// ==================== paper bag heads that copy your expression ====================
const BAG = [
  { skin: '#d0a06a', dark: '#b58350', ink: '#3b2013' }, { skin: '#7cc0a4', dark: '#5ba389', ink: '#143d33' }, { skin: '#b9c4cc', dark: '#93a1ab', ink: '#26323a' },
];
const bag = {
  id: 'bag', face: true, view: { wide: true, low: true }, reset,
  draw(c, f, env) {
    const m = f.mem; const k = kindOf(f, env, BAG.length); const col = BAG[k]; const lid = (a, b, x, y) => clamp((apart(f.P[a], f.P[b]) / Math.max(1, apart(f.P[x], f.P[y])) - 0.12) / 0.15, 0, 1);
    const want = Math.max(lid(159, 145, 33, 133), lid(386, 374, 263, 362)); m.lid = env.dt > 0 ? ease(m.lid ?? 1, want, env.dt, 26) : m.lid ?? 1; const o = f.open; const x = Math.sin(f.yaw) * 26; const y = Math.sin(f.pitch) * 14;
    on(c, f, f.at(f.centre, -Math.sin(f.yaw) * 18, -12), (g) => {
      stamp(g, sprite(`ba-${k}`, [-98, -146, 196, 254], (q) => {
        softShadow(q, 5, 3, 0.36); if (k === 2) { q.strokeStyle = '#6d7a83'; q.lineWidth = 4; q.beginPath(); q.moveTo(0, -100); q.lineTo(0, -126); q.stroke(); q.fillStyle = '#d9473f'; q.beginPath(); q.arc(0, -131, 8, 0, TAU); q.fill(); }
        q.fillStyle = col.skin; q.beginPath(); q.moveTo(-76, 92); q.lineTo(-72, -96); if (k === 1) { for (const [a, b] of [[-54, -124], [-34, -100], [-14, -128], [6, -102], [28, -126], [46, -100], [60, -122]]) q.lineTo(a, b); } else if (k === 0) for (let i = 1; i < 14; i++) q.lineTo(-72 + (144 * i) / 14, i % 2 ? -104 : -96); q.lineTo(72, -96); q.lineTo(76, 92); for (let i = 1; i < 12; i++) q.lineTo(76 - (152 * i) / 12, i % 2 ? 97 : 90); q.closePath(); q.fill(); noShadow(q);
        q.fillStyle = col.dark; q.globalAlpha = 0.55; q.beginPath(); q.moveTo(-76, 92); q.lineTo(-72, -96); q.lineTo(-58, -90); q.lineTo(-61, 90); q.fill(); q.beginPath(); q.moveTo(76, 92); q.lineTo(72, -96); q.lineTo(58, -90); q.lineTo(61, 90); q.fill(); q.globalAlpha = 1; q.strokeStyle = 'rgba(255,255,255,.28)'; q.lineWidth = 1.6; for (const [a, b, d, e] of [[-40, -78, -18, -60], [30, -86, 44, -58], [-46, 72, -20, 62], [22, 80, 44, 66]]) { q.beginPath(); q.moveTo(a, b); q.lineTo(d, e); q.stroke(); }
        if (k === 2) { q.fillStyle = '#7f8d97'; for (const s of [-1, 1]) for (const v of [-84, 80]) { q.beginPath(); q.arc(s * 48, v, 4, 0, TAU); q.fill(); } }
      }));
      g.translate(x, y); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = col.ink; const L = m.lid;
      const eye = (ex, ey, r) => { if (L < 0.3) { g.lineWidth = 5; g.beginPath(); g.arc(ex, ey - 3, r * 0.8, 0.4, Math.PI - 0.4); g.stroke(); return; } if (k === 2) { g.fillStyle = col.ink; box(g, ex - r, ey - r * L, r * 2, r * 2 * L, Math.min(5, r * L)); g.fill(); g.fillStyle = '#ffd76a'; box(g, ex - r * 0.55, ey - r * 0.55 * L, r * 1.1, r * 1.1 * L, 3); g.fill(); return; } g.fillStyle = k === 1 ? '#fffdf6' : col.ink; g.beginPath(); g.ellipse(ex, ey, r, r * L * (1 + o * 0.12), 0, 0, TAU); g.fill(); if (k === 1) { g.lineWidth = 4; g.stroke(); g.fillStyle = col.ink; g.beginPath(); g.ellipse(ex + x * 0.4, ey + y * 0.5, r * 0.45, r * 0.45 * L, 0, 0, TAU); g.fill(); } g.fillStyle = '#fff'; g.beginPath(); g.arc(ex - r * 0.3 + (k === 1 ? x * 0.4 : 0), ey - r * 0.32 * L, r * (k === 1 ? 0.14 : 0.27), 0, TAU); g.fill(); };
      if (k === 1) eye(0, -30, 28); else { eye(-29, -24, k === 2 ? 15 : 13); eye(29, -24, k === 2 ? 15 : 13); } if (k === 0) { g.strokeStyle = col.ink; g.lineWidth = 5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 40, -49 - o * 8); g.quadraticCurveTo(s * 30, -57 - o * 12, s * 19, -51 - o * 8); g.stroke(); } g.fillStyle = 'rgba(214,82,60,.5)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 47, 8, 11, 7.5, 0, 0, TAU); g.fill(); } }
      g.fillStyle = g.strokeStyle = col.ink; g.translate(0, 34);
      if (k === 2) { const h = 10 + o * 34; box(g, -34, -h / 2, 68, h, 6); g.fill(); g.fillStyle = '#ffd76a'; for (let i = -3; i <= 3; i++) { box(g, i * 9 - 3, -h / 2 + 3, 6, h - 6, 1.5); g.fill(); } } else if (o < 0.12) { g.lineWidth = 6; g.beginPath(); g.arc(0, -16, 27, 0.5, Math.PI - 0.5); g.stroke(); if (k === 1) { g.fillStyle = '#fffdf6'; g.beginPath(); g.moveTo(-15, 7); g.lineTo(-10, 17); g.lineTo(-4, 11); g.fill(); g.beginPath(); g.moveTo(15, 7); g.lineTo(10, 17); g.lineTo(4, 11); g.fill(); } } else { const rx = 20 + o * 8; const ry = 6 + o * 24; g.beginPath(); g.ellipse(0, 2, rx, ry, 0, 0, TAU); g.fill(); g.save(); g.clip(); g.fillStyle = '#e06a5a'; g.beginPath(); g.ellipse(0, ry + 3, rx * 0.8, ry * 0.7, 0, 0, TAU); g.fill(); g.fillStyle = '#fffdf6'; if (k === 1) { for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 11 - 5.5, -ry); g.lineTo(i * 11, -ry + 13); g.lineTo(i * 11 + 5.5, -ry); g.fill(); } } else g.fillRect(-9, -ry, 18, 9 + o * 3); g.restore(); }
    });
  },
};

// ==================== the dramatic close-up ====================
let push = { k: 0, x: 0.5, y: 0.45, until: -9, n: 0 };
const lines = (c, W, H, k, t) => { // drawn speed lines around the edge
  const r = rng(1 + Math.floor(t * 12)); const cx = W / 2; const cy = H * 0.47; const far = Math.hypot(W, H) * 0.62; c.save(); c.globalAlpha = clamp(k * 1.4 - 0.25, 0, 1);
  for (let i = 0; i < 54; i++) { const a = ((i + r() * 0.8) / 54) * TAU; const d = lerp(0.8, 1.1, r()) / Math.hypot(Math.cos(a) / (W * 0.5), Math.sin(a) / (H * 0.5)); const w = lerp(0.012, 0.034, r()); c.fillStyle = i % 3 ? PAPER : INK; c.beginPath(); c.moveTo(cx + Math.cos(a) * d * 0.86, cy + Math.sin(a) * d * 0.86); c.lineTo(cx + Math.cos(a - w) * far * 1.3, cy + Math.sin(a - w) * far * 1.3); c.lineTo(cx + Math.cos(a + w) * far * 1.3, cy + Math.sin(a + w) * far * 1.3); c.fill(); } c.restore();
};
const zoom = {
  id: 'zoom', face: true, reset() { push = { k: 0, x: 0.5, y: 0.45, until: -9, n: 0 }; },
  thumb(c, size, resting) { c.fillStyle = '#c8452f'; c.fillRect(0, 0, size, size); paper(c, resting(size * 0.5, size * 0.6, size / 22, { open: 1 })); lines(c, size, size, 1, 3.3); },
  base(c, env) {
    const { W, H, faces } = env; const z = push;
    if (env.dt > 0) { const f = faces.reduce((a, b) => (!a || b.open > a.open ? b : a), null); if (f && f.open > 0.3) { if (env.t > z.until) z.n++; z.until = env.t + 0.9; } if (f) { const e = z.k < 0.05 ? 1 : 1 - Math.exp(-env.dt * 7); z.x = lerp(z.x, f.nose.x / W, e); z.y = lerp(z.y, f.nose.y / H, e); z.big = clamp((W * 0.82) / (f.unit * 100), 1.35, 3.2); } z.k = ease(z.k, env.t < z.until ? 1 : 0, env.dt, env.t < z.until ? 13 : 5); }
    const k = z.k; if (k < 0.01) { env.drawSrc(c); return; } const s = lerp(1, z.big || 2, k); const shake = k > 0.6 ? Math.sin(env.t * 47) * W * 0.004 : 0; const x = (env.flip ? 1 - z.x : z.x) * W; const y = z.y * H;
    const dx = clamp(W / 2 - x * s, W - W * s, 0); const dy = clamp(H * 0.47 - y * s, H - H * s, 0); c.save(); c.translate(lerp(0, dx, k) + shake, lerp(0, dy, k)); c.scale(s, s); env.drawSrc(c); c.restore();
  },
  frame(c, env) { const { W, H } = env; const S = Math.min(W, H); if (push.k < 0.2) return; lines(c, W, H, push.k, env.t); const w = env.words.gasp; c.save(); c.translate(W / 2, H * 0.83); c.rotate(-0.06 + Math.sin(env.t * 40) * 0.01); const k = clamp(push.k * 1.2, 0, 1); c.scale(k, k); say(c, w[(push.n || 0) % w.length], 0, 0, S * 0.17, '#e0482f', W * 0.9, PAPER); c.restore(); },
};

// ==================== pictures bent by the graphics chip (js/gl.js), always inside a drawn frame ====================
const plates = {};
function plate(key, env, paint) { const w = Math.round(env.W * (env.px || 1)); const h = Math.round(env.H * (env.px || 1)); let p = plates[key]; if (!p || p.width !== w || p.height !== h) { p = plates[key] = canvas(w, h); const q = p.getContext('2d'); q.scale(env.px || 1, env.px || 1); paint(q, env.W, env.H); } return p; }
let mid = null; // where the face is, followed gently
const centre = (env) => { const f = env.faces?.[0]; const { W, H } = env; if (env.dt > 0 || !mid) { const to = f ? { x: f.nose.x / W, y: f.nose.y / H } : { x: 0.5, y: 0.45 }; mid = mid ? { x: ease(mid.x, to.x, env.dt, 6), y: ease(mid.y, to.y, env.dt, 6) } : to; } return [(env.flip ? 1 - mid.x : mid.x) * W, mid.y * H]; };
const bend = (name, n = 1) => (c, env) => { const cv = env.shade?.(name, { mode: taps(env) % n, mid: centre(env) }); if (cv) c.drawImage(cv, 0, 0, env.W, env.H); else env.drawSrc(c); };
const again = () => { reset(); mid = null; };
const goldFrame = (q, W, H) => {
  const S = Math.min(W, H); const m = S * 0.05; const ring2 = (a, b, col) => { q.fillStyle = col; box(q, a, a, W - 2 * a, H - 2 * a, Math.max(1, S * 0.09 - a)); const p = b; q.moveTo(p + S * 0.05, p); q.arcTo(p, p, p, p + S * 0.05, S * 0.05); q.arcTo(p, H - p, p + S * 0.05, H - p, S * 0.05); q.arcTo(W - p, H - p, W - p, H - p - S * 0.05, S * 0.05); q.arcTo(W - p, p, W - p - S * 0.05, p, S * 0.05); q.closePath(); q.fill('evenodd'); };
  q.fillStyle = '#8f2817'; q.beginPath(); q.rect(0, 0, W, H); const p = m; q.moveTo(p, p); q.lineTo(p, H - p); q.lineTo(W - p, H - p); q.lineTo(W - p, p); q.closePath(); q.fill('evenodd'); ring2(S * 0.012, m * 1.05, '#e3a437'); ring2(m * 0.82, m * 1.12, '#a86a14'); ring2(S * 0.012, S * 0.02, '#ffdf92');
};
const mirror = {
  id: 'mirror', face: true, shade: 'mirror', base: bend('mirror', 3), reset: again,
  thumb(c, size, resting) { const s = canvas(size, size); const g = s.getContext('2d'); g.fillStyle = '#9fcfc6'; g.fillRect(0, 0, size, size); paper(g, resting(size / 2, size * 0.6, size / 34)); for (let y = 0; y < size; y += 1) { const k = 1 + 0.42 * Math.sin((y / size) * 9.5); c.drawImage(s, 0, y, size, 1, (size - size * k) / 2 + Math.sin(y / size * 6) * size * 0.05, y, size * k, 1.2); } goldFrame(c, size, size); },
  frame(c, env) {
    const { W, H, t } = env; const S = Math.min(W, H); c.drawImage(plate('mirror', env, goldFrame), 0, 0, W, H); const m = S * 0.026; const nx = Math.max(5, Math.round((W / S) * 8)); const ny = Math.max(5, Math.round((H / S) * 8)); let i = 0; // lamps that take turns
    const lamp = (x, y) => { const lit = (i++ + Math.floor(t * 4)) % 3 === 0; c.fillStyle = lit ? '#fff8d8' : '#f7c65a'; c.beginPath(); c.arc(x, y, S * (lit ? 0.0125 : 0.0098), 0, TAU); c.fill(); }; for (let k = 0; k < nx; k++) lamp(lerp(m * 2, W - m * 2, (k + 0.5) / nx), m); for (let k = 0; k < ny; k++) lamp(W - m, lerp(m * 2, H - m * 2, (k + 0.5) / ny)); for (let k = nx - 1; k >= 0; k--) lamp(lerp(m * 2, W - m * 2, (k + 0.5) / nx), H - m); for (let k = ny - 1; k >= 0; k--) lamp(m, lerp(m * 2, H - m * 2, (k + 0.5) / ny));
  },
};
const door = (q, W, H) => {
  const S = Math.min(W, H); const cx = W / 2; const cy = H * 0.47; const R = S * 0.44; q.save(); q.beginPath(); q.rect(0, 0, W, H); q.arc(cx, cy, R, 0, TAU, true); q.clip('evenodd'); q.fillStyle = '#2f6d62'; q.fillRect(0, 0, W, H); const n = Math.max(3, Math.round((W / S) * 4)); for (let i = 0; i < n; i++) { const x = (i / n) * W; q.fillStyle = i % 2 ? '#34776b' : '#2b655b'; q.fillRect(x, 0, W / n, H); q.fillStyle = 'rgba(10,40,34,.45)'; q.fillRect(x, 0, S * 0.006, H); }
  const r = rng(4); q.strokeStyle = 'rgba(12,48,40,.28)'; q.lineWidth = S * 0.003; for (let i = 0; i < 34; i++) { const x = r() * W; const y = r() * H; q.beginPath(); q.moveTo(x, y); q.lineTo(x + (r() - 0.5) * S * 0.008, y + S * lerp(0.06, 0.2, r())); q.stroke(); }
  q.restore(); for (const [a, w, col] of [[1.075, 0.15, '#8d5b16'], [1.07, 0.12, '#d79b34'], [1.045, 0.035, '#ffe0a0'], [1.0, 0.03, '#5f3b0c']]) { q.strokeStyle = col; q.lineWidth = R * w; q.beginPath(); q.arc(cx, cy, R * a, 0, TAU); q.stroke(); }
  const g = q.createRadialGradient(cx, cy, R * 0.6, cx, cy, R); g.addColorStop(0, 'rgba(20,10,5,0)'); g.addColorStop(1, 'rgba(20,10,5,.6)'); q.fillStyle = g; q.beginPath(); q.arc(cx, cy, R, 0, TAU); q.fill(); q.strokeStyle = 'rgba(255,255,255,.4)'; q.lineCap = 'round'; q.lineWidth = R * 0.03; q.beginPath(); q.arc(cx, cy, R * 0.86, -2.6, -1.9); q.stroke();
};
const peep = {
  id: 'peep', face: true, shade: 'peep', base: bend('peep'), reset: again,
  thumb(c, size, resting) { c.fillStyle = '#e6cfa4'; c.fillRect(0, 0, size, size); const f = resting(size / 2, size * 0.52, size / 27); paper(c, f); on(c, f, f.nose, (g) => { g.fillStyle = '#e39f74'; g.beginPath(); g.ellipse(0, 4, 16, 14, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(-5, -1, 5, 3, -0.5, 0, TAU); g.fill(); }); door(c, size, size); },
  frame(c, env) {
    const { W, H, t } = env; const S = Math.min(W, H); c.drawImage(plate('door', env, door), 0, 0, W, H); if (H < W * 1.15) return;
    const k = Math.floor(t / 3.2) % env.words.door.length; const a = (t % 3.2) / 3.2; c.save(); c.translate(W / 2, H * 0.47 + S * 0.44 + (H * 0.53 - S * 0.44) * 0.5); const p = clamp(a * 12, 0, 1); c.scale(p, p); const u = S / 330; c.scale(u, u);
    stamp(c, sprite('pe-tag', [-116, -34, 232, 72], (q) => { softShadow(q, 4, 3, 0.34); q.fillStyle = PAPER; box(q, -106, -25, 212, 50, 25); q.fill(); })); say(c, env.words.door[k], 0, 1, 21, '#8f2817', 190); c.restore();
  },
};
const kaleido = {
  id: 'kaleido', face: true, shade: 'kaleido', base: bend('kaleido', 3), reset: again,
  thumb(c, size, resting) { c.fillStyle = '#1f7a6c'; c.fillRect(0, 0, size, size); for (let i = 0; i < 6; i++) { c.save(); c.translate(size / 2, size / 2); c.rotate((i * TAU) / 6); if (i % 2) c.scale(-1, 1); c.beginPath(); c.moveTo(0, 0); c.lineTo(-size * 0.58, -size); c.lineTo(size * 0.58, -size); c.clip(); c.fillStyle = i % 2 ? '#f0b440' : '#e2734f'; c.fillRect(-size, -size, size * 2, size); paper(c, resting(size * 0.03, -size * 0.3, size / 62)); c.restore(); } },
};

// ==================== the line that freezes the picture ====================
let scan = null; const SCAN = 6.5;
const scanner = {
  id: 'scan', reset() { scan = null; first = null; },
  thumb(c, size, resting) { c.fillStyle = '#f0c98f'; c.fillRect(0, 0, size, size); c.save(); c.beginPath(); c.rect(0, 0, size, size * 0.55); c.clip(); for (let y = 0; y < 0.56; y += 0.02) { c.save(); c.beginPath(); c.rect(0, y * size, size, size * 0.022); c.clip(); paper(c, resting(size * (0.5 + Math.sin(y * 13) * 0.17), size * 0.58, size / 32)); c.restore(); } c.restore(); c.save(); c.beginPath(); c.rect(0, size * 0.55, size, size); c.clip(); paper(c, resting(size * 0.56, size * 0.58, size / 32)); c.restore(); c.fillStyle = '#12a594'; c.fillRect(0, size * 0.53, size, size * 0.035); c.fillStyle = 'rgba(18,165,148,.25)'; c.fillRect(0, size * 0.42, size, size * 0.12); },
  base(c, env) {
    const { W, H } = env; env.drawSrc(c); const live = env.dt > 0 && env.px === 1 && !env.flip;
    if (live) {
      if (!scan || scan.cv.width !== W || scan.cv.height !== H) scan = { cv: canvas(W, H), at: 0, side: 0, taps: env.taps, wait: 0.9 };
      if (scan.taps !== env.taps) { scan.taps = env.taps; scan.at = 0; scan.wait = 0.5; scan.side = 1 - scan.side; }
      if (scan.wait > 0) scan.wait -= env.dt; else if (scan.at < 1) { const L = scan.side ? W : H; const a = Math.floor(scan.at * L); scan.at = Math.min(1, scan.at + env.dt / SCAN); const b = Math.ceil(scan.at * L); const g = scan.cv.getContext('2d', { alpha: false }); g.save(); g.beginPath(); if (scan.side) g.rect(a, 0, b - a, H); else g.rect(0, a, W, b - a); g.clip(); env.drawSrc(g); g.restore(); }
    }
    if (!scan || !scan.at) return; const L = Math.ceil(scan.at * (scan.side ? W : H)); c.save(); if (env.flip) { c.translate(W, 0); c.scale(-1, 1); } if (scan.side) c.drawImage(scan.cv, 0, 0, L, scan.cv.height, 0, 0, L, H); else c.drawImage(scan.cv, 0, 0, scan.cv.width, L, 0, 0, W, L); c.restore();
  },
  frame(c, env) {
    const { W, H, t } = env; const S = Math.min(W, H); const m = S * 0.03; c.fillStyle = PAPER; c.beginPath(); c.rect(0, 0, W, H); c.moveTo(m, m); c.lineTo(m, H - m); c.lineTo(W - m, H - m); c.lineTo(W - m, m); c.closePath(); c.fill('evenodd'); c.fillStyle = '#8f2817'; // a scanner's edge with a ruler on it
    for (let i = 1; i * S * 0.04 < H - m; i++) { const w = m * (i % 5 ? 0.32 : 0.66); c.fillRect(0, i * S * 0.04, w, S * 0.004); c.fillRect(W - w, i * S * 0.04, w, S * 0.004); } if (!scan) return;
    if (scan.at < 1) { const d = scan.at; const glow = S * 0.09; c.save(); if (scan.side) { let x = d * W; if (env.flip) { c.translate(W, 0); c.scale(-1, 1); } const g = c.createLinearGradient(x - glow, 0, x, 0); g.addColorStop(0, 'rgba(18,165,148,0)'); g.addColorStop(1, 'rgba(18,165,148,.45)'); c.fillStyle = g; c.fillRect(x - glow, 0, glow, H); c.fillStyle = '#7ff3df'; c.fillRect(x - S * 0.004, 0, S * 0.009, H); } else { const y = d * H; const g = c.createLinearGradient(0, y - glow, 0, y); g.addColorStop(0, 'rgba(18,165,148,0)'); g.addColorStop(1, 'rgba(18,165,148,.45)'); c.fillStyle = g; c.fillRect(0, y - glow, W, glow); c.fillStyle = '#7ff3df'; c.fillRect(0, y - S * 0.004, W, S * 0.009); } c.restore(); }
  },
};

// ==================== sliding picture puzzle ====================
let jig = null; const NP = 3;
const newJig = (env) => { const at = [...Array(9).keys()]; const moves = []; let last = -1; for (let i = 0; i < 9; i++) { let a; let b; do { a = Math.floor(Math.random() * 9); b = Math.floor(Math.random() * 9); } while (a === b || a === last); [at[a], at[b]] = [at[b], at[a]]; moves.push([a, b]); last = a; } return { at, moves, hold: 2.4, taps: env.taps }; };
const cell = (i) => [i % NP, Math.floor(i / NP)];
const puzzle = {
  id: 'puzzle', reset() { jig = null; },
  thumb(c, size, resting) { const s = canvas(size, size); const g = s.getContext('2d'); g.fillStyle = '#e8a07c'; g.fillRect(0, 0, size, size); paper(g, resting(size / 2, size * 0.58, size / 31)); c.fillStyle = PAPER; c.fillRect(0, 0, size, size); const q = size / 3; const gap = size * 0.012; [4, 1, 2, 3, 0, 8, 6, 7, 5].forEach((from, i) => { const [a, b] = cell(from); const [x, y] = cell(i); c.drawImage(s, a * q, b * q, q, q, x * q + gap, y * q + gap, q - 2 * gap, q - 2 * gap); }); },
  base(c, env) {
    const { W, H, dt } = env; if (!jig) jig = newJig(env); const J = jig;
    if (dt > 0) { if (J.taps !== env.taps) { jig = newJig(env); return this.base(c, { ...env, dt: 0 }); } if (J.swap) { J.swap.k += dt / 0.34; if (J.swap.k >= 1) { const { a, b } = J.swap; [J.at[a], J.at[b]] = [J.at[b], J.at[a]]; J.swap = null; J.hold = J.moves.length ? 0.16 : 2.6; } } else if ((J.hold -= dt) <= 0) { const mv = J.moves.pop(); if (mv) J.swap = { a: mv[0], b: mv[1], k: 0 }; else jig = newJig(env); } }
    const l = env.layer(); env.drawSrc(l); const src = l.canvas; const sx = src.width / W; const sy = src.height / H; const w = W / NP; const h = H / NP; const gap = Math.min(W, H) * 0.007; const done = !J.moves.length && !J.swap; c.fillStyle = PAPER; c.fillRect(0, 0, W, H); const col = (x) => (env.flip ? NP - 1 - x : x);
    const tile = (from, x, y, lift) => { const [a, b] = cell(from); const g = done ? 0 : gap; c.save(); c.translate((x + 0.5) * w, (y + 0.5) * h); const z = 1 + lift * 0.1; c.scale(z, z); if (lift) { c.fillStyle = PAPER; c.shadowColor = 'rgba(40,20,10,.5)'; c.shadowBlur = gap * 5 * env.px; c.fillRect(-w / 2, -h / 2, w, h); c.shadowColor = 'transparent'; } c.drawImage(src, col(a) * w * sx, b * h * sy, w * sx, h * sy, -w / 2 + g, -h / 2 + g, w - 2 * g, h - 2 * g); c.restore(); };
    const s = J.swap; for (let i = 0; i < 9; i++) if (!s || (i !== s.a && i !== s.b)) { const [x, y] = cell(i); tile(J.at[i], col(x), y, 0); }
    if (s) { const k = clamp(s.k, 0, 1); const e = k * k * (3 - 2 * k); const [ax, ay] = cell(s.a); const [bx, by] = cell(s.b); const up = Math.sin(e * Math.PI); tile(J.at[s.a], lerp(col(ax), col(bx), e), lerp(ay, by, e), up); tile(J.at[s.b], lerp(col(bx), col(ax), e), lerp(by, ay, e), up); }
  },
};

// ==================== lean to choose (in the play group) ====================
let vote = null;
const lean = {
  id: 'lean', face: true, reset() { vote = null; },
  thumb(c, size, resting) { const f = resting(size / 2, size * 0.72, size / 40); c.save(); c.translate(size / 2, size); c.rotate(0.2); c.translate(-size / 2, -size); paper(c, f); c.restore(); for (const s of [-1, 1]) { c.save(); c.translate(size * (0.5 + s * 0.27), size * (s > 0 ? 0.17 : 0.2)); c.rotate(s * 0.06); c.fillStyle = s > 0 ? '#c8452f' : '#1f7a6c'; box(c, -size * 0.21, -size * 0.12, size * 0.42, size * 0.24, size * 0.06); c.fill(); say(c, s < 0 ? 'A' : 'B', 0, size * 0.01, size * 0.16, PAPER); c.restore(); } },
  frame(c, env) {
    const { W, H, t, dt, faces } = env; const S = Math.min(W, H); const Q = env.words.either; const next = () => { let q; do { q = Math.floor(Math.random() * Q.length); } while (vote && Q.length > 1 && q === vote.q); return { q, at: t, taps: env.taps, round: (vote?.round || 0) + 1 }; }; if (!vote) vote = next(); if (dt > 0 && vote.taps !== env.taps) vote = next(); const v = vote; const pair = Q[v.q % Q.length]; const tally = [0, 0];
    for (const f of faces) { const m = f.mem; if (m.round !== v.round) { m.round = v.round; m.lean = 0; m.pick = null; } const a = env.flip ? -f.angle : f.angle; if (dt > 0 && m.pick === null && t - v.at > 0.7) { const s = a > 0.2 ? 1 : a < -0.2 ? -1 : 0; m.lean = s ? (Math.sign(m.lean) === s ? m.lean : 0) + s * dt * 1.7 : ease(m.lean, 0, dt, 6); if (Math.abs(m.lean) >= 1) { m.pick = m.lean > 0 ? 1 : 0; m.pickAt = t; } } if (m.pick !== null) tally[m.pick]++; }
    if (dt > 0 && faces.length && tally[0] + tally[1] === faces.length) { v.end ??= t + 1.9; if (t > v.end) vote = next(); } else v.end = undefined;
    const wide = Math.min(W * 0.325, S * 0.5); const h = S * 0.2; const y = H * 0.09 + h / 2 + S * 0.03; const pop = clamp((t - v.at) * 5, 0, 1);
    for (const i of [0, 1]) { const s = i ? 1 : -1; const strong = Math.max(0, ...faces.map((f) => (f.mem.pick === i ? 1 : f.mem.pick === null ? clamp(f.mem.lean * s, 0, 1) : 0))); c.save(); c.translate(W / 2 + s * (wide / 2 + S * 0.012), y); c.rotate(s * 0.035); const k = pop * (1 + strong * 0.07); c.scale(k, k); c.shadowColor = 'rgba(40,20,10,.35)'; c.shadowBlur = S * 0.018 * env.px; c.shadowOffsetY = S * 0.008 * env.px; c.fillStyle = PAPER; box(c, -wide / 2, -h / 2, wide, h, h * 0.24); c.fill(); c.shadowColor = 'transparent'; c.fillStyle = i ? '#c8452f' : '#1f7a6c'; const g = S * 0.01; box(c, -wide / 2 + g, -h / 2 + g, wide - 2 * g, h - 2 * g, h * 0.2); c.fill(); c.save(); c.clip(); c.fillStyle = 'rgba(255,214,120,.42)'; c.fillRect(-wide / 2, h / 2 - h * strong, wide, h * strong); c.restore(); say(c, pair[i], 0, S * 0.004, S * 0.068, PAPER, wide * 0.84); c.restore(); }
    c.save(); c.translate(W / 2, y); c.scale(pop, pop); c.fillStyle = '#f0b440'; c.beginPath(); c.arc(0, 0, S * 0.045, 0, TAU); c.fill(); c.strokeStyle = PAPER; c.lineWidth = S * 0.009; c.stroke(); say(c, '?', 0, S * 0.003, S * 0.058, '#6d2a1c'); c.restore();
    for (const f of faces) { const m = f.mem; if (m.pick === null) { if (f.top.y - 60 * f.unit < y + h / 2) continue; const s = Math.sin(t * 3); on(c, f, f.at(f.top, 0, -34), (g) => { g.strokeStyle = PAPER; g.fillStyle = PAPER; g.lineCap = 'round'; g.lineWidth = 6; g.shadowColor = 'rgba(40,20,10,.5)'; g.shadowBlur = 3 * f.unit * env.px; g.beginPath(); g.arc(0, 34, 44, -2.3, -0.85); g.stroke(); for (const e of [-2.3, -0.85]) { const q = e < -1.5 ? -1 : 1; g.save(); g.translate(Math.cos(e) * 44, 34 + Math.sin(e) * 44); g.rotate(e + (q * Math.PI) / 2); g.translate(s * q * 2, 0); g.beginPath(); g.moveTo(12, 0); g.lineTo(-3, -9); g.lineTo(-3, 9); g.fill(); g.restore(); } }, 0); continue; } const a = t - m.pickAt; const k = 1 + 0.4 * Math.exp(-a * 6) * Math.cos(a * 18); const p = f.at(f.top, 0, -42); p.y = Math.max(p.y, y + h / 2 + 26 * f.unit); on(c, f, p, (g) => { g.scale(k, k); g.fillStyle = PAPER; g.font = `25px ${HEAD}`; const w = clamp(g.measureText(pair[m.pick]).width + 30, 60, 150); box(g, -w / 2, -21, w, 42, 21); g.fill(); g.beginPath(); g.moveTo(-9, 19); g.lineTo(0, 31); g.lineTo(9, 19); g.fill(); say(g, pair[m.pick], 0, 1, 25, m.pick ? '#c8452f' : '#1f7a6c', w - 20); }, f.angle * 0.3); }
  },
};

// shared with js/guise.js
export const fun = { clamp, ease, HEAD, PAPER, INK, box, apart, say, reset, kindOf, taps, piece, shotOf, src, eyeShape, mouthShape, bend, again, plate };
export const FUNNY = [food, bigface, accordion, googly, bighead, clones, tears, gum, bag, zoom, mirror, peep, kaleido, scanner, puzzle, lean];
