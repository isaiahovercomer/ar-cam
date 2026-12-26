// Face geometry: turns MediaPipe landmarks into a small, stable "face frame"
// that every filter draws in. No DOM, no network: runs the same in tests.

export const OVAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];
const OTHER = [1, 4, 13, 14, 33, 133, 263, 362, 159, 145, 386, 374, 50, 280, 61, 291, 168];
export const USED = [...new Set([...OVAL, ...OTHER])];

// left/right partners, used when the picture is mirrored
const PAIRS = [[33, 263], [133, 362], [159, 386], [145, 374], [50, 280], [61, 291]];
const SWAP = new Map();
for (const [a, b] of PAIRS) { SWAP.set(a, b); SWAP.set(b, a); }
for (let i = 1; i < 18; i++) { SWAP.set(OVAL[i], OVAL[36 - i]); SWAP.set(OVAL[36 - i], OVAL[i]); }

// resting positions (cm, x right, y up) of the used points, for thumbnails and artwork
export const CANON = {10: [0.0, 8.26], 338: [1.89, 8.24], 297: [3.52, 8.01], 332: [5.13, 7.49], 284: [6.28, 6.62], 251: [7.09, 5.43], 389: [7.56, 4.11], 356: [7.74, 2.36], 454: [7.66, 0.67], 323: [7.54, -1.05], 361: [7.27, -2.89], 288: [6.72, -4.79], 397: [5.94, -6.22], 365: [5.09, -7.18], 379: [4.07, -7.99], 378: [3.21, -8.53], 400: [2.31, -8.97], 377: [1.29, -9.3], 152: [0.0, -9.4], 148: [-1.29, -9.3], 176: [-2.31, -8.97], 149: [-3.21, -8.53], 150: [-4.07, -7.99], 136: [-5.09, -7.18], 172: [-5.94, -6.22], 58: [-6.72, -4.79], 132: [-7.27, -2.89], 93: [-7.54, -1.05], 234: [-7.66, 0.67], 127: [-7.74, 2.36], 162: [-7.56, 4.11], 21: [-7.09, 5.43], 54: [-6.28, 6.62], 103: [-5.13, 7.49], 67: [-3.52, 8.01], 109: [-1.89, 8.24], 1: [0.0, -1.13], 4: [0.0, -0.46], 13: [0.0, -3.99], 14: [0.0, -4.54], 33: [-4.45, 2.66], 133: [-1.86, 2.59], 263: [4.45, 2.66], 362: [1.86, 2.59], 159: [-3.18, 2.96], 145: [-3.18, 2.29], 386: [3.18, 2.96], 374: [3.18, 2.29], 50: [-4.77, -0.7], 280: [4.77, -0.7], 61: [-2.46, -4.34], 291: [2.46, -4.34], 168: [0.0, 3.27]};

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

/** landmarks -> {index: {x, y}} in canvas pixels. map(p) converts one landmark. */
export function project(landmarks, map, mirrored) {
  const out = {};
  for (const i of USED) {
    const p = map(landmarks[i]);
    out[mirrored && SWAP.has(i) ? SWAP.get(i) : i] = p;
  }
  return out;
}

/** Builds the frame: angle, unit (px per 1% of the face width), yaw, pitch, mouth. */
export function frameOf(P, mem = {}) {
  const angle = Math.atan2(P[263].y - P[33].y, P[263].x - P[33].x);
  const ux = { x: Math.cos(angle), y: Math.sin(angle) };
  const uy = { x: -ux.y, y: ux.x };
  const dot = (a, b, u) => (a.x - b.x) * u.x + (a.y - b.y) * u.y;
  const nl = Math.max(1, dot(P[1], P[234], ux));
  const nr = Math.max(1, dot(P[454], P[1], ux));
  const yaw = clamp(Math.atan(((nl - nr) / (nl + nr)) * 0.57), -0.9, 0.9);
  const unit = (nl + nr) / Math.max(0.6, Math.cos(yaw)) / 100;
  const eye = { x: (P[33].x + P[263].x) / 2, y: (P[33].y + P[263].y) / 2 };
  const pitch = clamp((dot(P[1], eye, uy) / (unit * 6.54) - 4.65) / 4.3, -0.6, 0.6);
  const lip = dist(P[13], P[14]) / (unit * 100);
  const at = (p, dx = 0, dy = 0) => ({
    x: p.x + (ux.x * dx + uy.x * dy) * unit,
    y: p.y + (ux.y * dx + uy.y * dy) * unit,
  });
  const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  return {
    P, angle, unit, yaw, pitch, mem, at,
    open: clamp((lip - 0.05) / 0.16, 0, 1),
    eyeL: mid(P[33], P[133]), eyeR: mid(P[263], P[362]), eye,
    nose: P[4], mouth: mid(P[13], P[14]), cheekL: P[50], cheekR: P[280],
    brow: P[10],
    // where a hat sits: the forehead point moved back onto the head's axis
    top: at(P[10], -Math.sin(yaw) * 30, 0),
    centre: at(mid(P[10], P[152]), -Math.sin(yaw) * 12, 0),
  };
}

/** A resting face centred at (cx, cy); s = pixels per cm. */
export function restingFace(cx, cy, s, { open = 0 } = {}) {
  const P = {};
  for (const i of USED) {
    const [x, y] = CANON[i];
    const drop = y < -4.25 ? open * 2.6 * clamp((-4.25 - y) / 0.5, 0, 1) : 0;
    P[i] = { x: cx + x * s, y: cy - (y - drop) * s };
  }
  return frameOf(P, {});
}

/** Keeps faces steady between frames and remembers which is which. */
export class FaceMemory {
  constructor() { this.faces = []; }
  update(list, now) {
    const next = [];
    const old = [...this.faces];
    for (const P of list) {
      const size = Math.max(20, dist(P[234], P[454]));
      let best = -1; let bd = size * 0.9;
      old.forEach((f, i) => { const d = dist(f.P[1], P[1]); if (d < bd) { bd = d; best = i; } });
      const f = best >= 0 ? old.splice(best, 1)[0] : { P: null, mem: {} };
      if (!f.P) f.P = P;
      else {
        const S = {};
        for (const i of USED) {
          const a = f.P[i]; const b = P[i];
          const k = clamp(0.32 + (dist(a, b) / size) * 14, 0.32, 1); // still = smooth, moving = quick
          S[i] = { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
        }
        f.P = S;
      }
      f.raw = P; f.seen = now; // raw: exactly where it was in the frame just looked at
      next.push(f);
    }
    for (const f of old) if (now - f.seen < 250) next.push(f); // ride out a dropped frame
    this.faces = next;
    return next;
  }
  frames() { return this.faces.map((f) => Object.assign(frameOf(f.P, f.mem), { raw: f.raw && frameOf(f.raw, f.mem) })); }
  clear() { this.faces = []; }
}
