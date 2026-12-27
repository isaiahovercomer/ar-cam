// Where the head is, in centimetres, from the 468 face points: the 3D things are placed with this.
// Everything here is in the camera's own picture (not mirrored): x right, y up, the viewer looks along -z.
import { VERTS } from './canon.js';
export const N = 468;
export const BASE = Float32Array.from(VERTS, (v) => v / 100);
const FOCAL = 0.82; // focal length as a share of the picture's long side: a phone's front camera
// points that move with the skull count most; lips, jaw and brows hardly at all
const WEIGHT = new Float32Array(N);
for (let i = 0; i < N; i++) {
  const x = Math.abs(BASE[i * 3]); const y = BASE[i * 3 + 1];
  WEIGHT[i] = y < -2.6 ? 0.04 : y < -1.2 ? 0.25 : y > 3.3 && y < 5.4 && x > 1.2 && x < 6 ? 0.3 : 1;
}
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mul = (a, b) => { const o = new Float64Array(9); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]; return o; };
function turn(x, y, z) { // small rotation vector -> matrix
  const a = Math.hypot(x, y, z); if (a < 1e-9) return Float64Array.of(1, 0, 0, 0, 1, 0, 0, 0, 1);
  const s = Math.sin(a) / a; const k = (1 - Math.cos(a)) / (a * a);
  return Float64Array.of(1 - k * (y * y + z * z), k * x * y - s * z, k * x * z + s * y, k * x * y + s * z, 1 - k * (x * x + z * z), k * y * z - s * x, k * x * z - s * y, k * y * z + s * x, 1 - k * (x * x + y * y));
}
function vec(R) { // matrix -> rotation vector
  const c = clamp((R[0] + R[4] + R[8] - 1) / 2, -1, 1); const a = Math.acos(c); const s = Math.sin(a); const k = s < 1e-6 ? 0.5 : a / (2 * s);
  return [(R[7] - R[5]) * k, (R[2] - R[6]) * k, (R[3] - R[1]) * k];
}
const back = (R) => Float64Array.of(R[0], R[3], R[6], R[1], R[4], R[7], R[2], R[5], R[8]);

function solve6(A, b) { // small symmetric system, by elimination
  for (let i = 0; i < 6; i++) {
    const p = A[i * 6 + i] || 1e-9;
    for (let r = i + 1; r < 6; r++) { const f = A[r * 6 + i] / p; if (!f) continue; for (let c = i; c < 6; c++) A[r * 6 + c] -= f * A[i * 6 + c]; b[r] -= f * b[i]; }
  }
  for (let i = 5; i >= 0; i--) { let s = b[i]; for (let c = i + 1; c < 6; c++) s -= A[i * 6 + c] * b[c]; b[i] = s / (A[i * 6 + i] || 1e-9); }
  return b;
}

/** Slow when still, quick when moving, so things neither tremble nor trail. */
class Calm {
  constructor(still, quick) { this.still = still; this.quick = quick; this.v = null; this.d = 0; }
  next(x, dt) {
    if (this.v === null || dt <= 0) { this.v = x; this.d = 0; return x; }
    const d = (x - this.v) / dt; this.d += (d - this.d) * (1 - Math.exp(-dt * 9));
    this.v += (x - this.v) * (1 - Math.exp(-dt * 6.283 * (this.still + this.quick * Math.abs(this.d)))); return this.v;
  }
}

export class Head {
  constructor() {
    this.own = new Float32Array(N * 3); // how this face differs from the average one
    this.shape = Float32Array.from(BASE); this.live = new Float32Array(N * 3); // live: the skin right now, in camera space
    this.R = null; this.t = null; this.seen = 0; this.looks = 0; this.mark = [0, 0];
    this.calm = { x: new Calm(1.6, 5), y: new Calm(1.6, 5), z: new Calm(0.7, 1.2), a: new Calm(1.5, 5), b: new Calm(1.5, 5), c: new Calm(1.5, 5) };
  }
  /** lm: MediaPipe points (0..1), w, h: size of the picture they were found in. */
  look(lm, w, h, now, exact = false) {
    const f = (this.f = FOCAL * Math.max(w, h)); const M = this.shape;
    const u = (this.u ??= new Float32Array(N)); const v = (this.v ??= new Float32Array(N)); const d = (this.dz ??= new Float32Array(N));
    let md = 0; for (let i = 0; i < N; i++) { u[i] = (lm[i].x - 0.5) * w; v[i] = -(lm[i].y - 0.5) * h; d[i] = -lm[i].z * w; md += d[i]; } md /= N;
    let R; let t; const fresh = !this.R || now - this.seen > 400;
    if (fresh) {
      const span = Math.hypot(u[454] - u[234], v[454] - v[234], d[454] - d[234]) || 1; const z = (f * 15.3) / span;
      // first guess from three directions of the points themselves
      const X = [u[454] - u[234], v[454] - v[234], d[454] - d[234]]; const Y = [u[10] - u[152], v[10] - v[152], d[10] - d[152]];
      const n = (a) => { const l = Math.hypot(...a) || 1; return a.map((q) => q / l); }; const x = n(X); const k = Y[0] * x[0] + Y[1] * x[1] + Y[2] * x[2]; const y = n(Y.map((q, i) => q - k * x[i])); const zz = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
      R = Float64Array.of(x[0], y[0], zz[0], x[1], y[1], zz[1], x[2], y[2], zz[2]);
      let mu = 0; let mv = 0; for (let i = 0; i < N; i++) { mu += u[i]; mv += v[i]; } t = Float64Array.of((mu / N / f) * z, (mv / N / f) * z, -z);
      this.own.fill(0); this.shape.set(BASE); this.looks = 0;
    } else { R = this.rawR; t = this.rawT; }
    const A = new Float64Array(36); const b = new Float64Array(6); const row = new Float64Array(6);
    for (let it = 0; it < (fresh ? 12 : 4); it++) {
      A.fill(0); b.fill(0); let zs = 0; for (let i = 0; i < N; i++) zs += R[6] * M[i * 3] + R[7] * M[i * 3 + 1] + R[8] * M[i * 3 + 2]; zs /= N;
      const put = (r, g) => { for (let p = 0; p < 6; p++) { const q = row[p] * g; b[p] += q * r; for (let c = p; c < 6; c++) A[p * 6 + c] += q * row[c]; } };
      for (let i = 0; i < N; i++) {
        const g0 = WEIGHT[i]; const mx = M[i * 3]; const my = M[i * 3 + 1]; const mz = M[i * 3 + 2];
        const px = R[0] * mx + R[1] * my + R[2] * mz; const py = R[3] * mx + R[4] * my + R[5] * mz; const pz = R[6] * mx + R[7] * my + R[8] * mz;
        const Xc = px + t[0]; const Yc = py + t[1]; const iz = -1 / (pz + t[2]); const s = f * iz; const ru = u[i] - s * Xc; const rv = v[i] - s * Yc;
        const g = g0 / (1 + (ru * ru + rv * rv) / (0.0004 * w * w)); // points that disagree count less
        // turning by (a,b,c): dP = (b*pz - c*py, c*px - a*pz, a*py - b*px)
        const kx = s * Xc * iz; const ky = s * Yc * iz;
        row[0] = kx * py; row[1] = s * pz - kx * px; row[2] = -s * py; row[3] = s; row[4] = 0; row[5] = kx; put(ru, g);
        row[0] = -s * pz + ky * py; row[1] = -ky * px; row[2] = s * px; row[3] = 0; row[4] = s; row[5] = ky; put(rv, g);
        const sm = f / -t[2]; const rz = d[i] - md - (pz - zs) * sm; row[0] = sm * py; row[1] = -sm * px; row[2] = row[3] = row[4] = row[5] = 0; put(rz, g0 * 0.05);
      }
      for (let p = 0; p < 6; p++) { for (let c = 0; c < p; c++) A[p * 6 + c] = A[c * 6 + p]; A[p * 6 + p] *= 1.0001; }
      solve6(A, b); R = mul(turn(b[0], b[1], b[2]), R); t = Float64Array.of(t[0] + b[3], t[1] + b[4], t[2] + b[5]);
      if (!(t[2] < -8 && t[2] > -400)) { this.R = null; return false; }
    }
    this.rawR = R; this.rawT = t;
    // learn this face's own shape: quickly at first, then very slowly
    const rate = Math.max(0.03, 0.5 / (1 + this.looks * 0.35)); this.looks++; const own = this.own; let ax = 0; let ay = 0; let az = 0; let n = 0;
    for (let i = 0; i < N; i++) {
      const mx = M[i * 3]; const my = M[i * 3 + 1]; const mz = M[i * 3 + 2]; const z = R[6] * mx + R[7] * my + R[8] * mz + t[2];
      const X = (u[i] * -z) / f; const Y = (v[i] * -z) / f; this.live[i * 3] = X; this.live[i * 3 + 1] = Y; this.live[i * 3 + 2] = z;
      const qx = X - t[0]; const qy = Y - t[1]; const qz = z - t[2]; const k = rate * (WEIGHT[i] > 0.2 ? 1 : 0.4);
      for (let c = 0; c < 3; c++) { const want = clamp(R[c] * qx + R[3 + c] * qy + R[6 + c] * qz - BASE[i * 3 + c], -1.6, 1.6); own[i * 3 + c] += (want - own[i * 3 + c]) * k; }
      if (WEIGHT[i] === 1) { ax += own[i * 3]; ay += own[i * 3 + 1]; az += own[i * 3 + 2]; n++; }
    }
    ax /= n; ay /= n; az /= n; // the shape may differ, the place may not
    for (let i = 0; i < N; i++) { own[i * 3] -= ax; own[i * 3 + 1] -= ay; own[i * 3 + 2] -= az; for (let c = 0; c < 3; c++) this.shape[i * 3 + c] = BASE[i * 3 + c] + own[i * 3 + c]; }
    // steady the result
    const dt = fresh ? 0 : clamp((now - this.seen) / 1000, 0.001, 0.2); const C = this.calm; if (now - this.seen > 110) exact = true; // looked at rarely (a slow phone): nothing to smooth, so do not trail behind
    if (fresh || exact) for (const k in C) C[k].v = null;
    const z = -Math.exp(C.z.next(Math.log(-t[2]), dt)); const x = C.x.next(t[0] / -t[2], dt) * -z; const y = C.y.next(t[1] / -t[2], dt) * -z;
    if (fresh || exact) this.ref = R; const r = vec(mul(back(this.ref), R)); const a = [C.a.next(r[0], dt), C.b.next(r[1], dt), C.c.next(r[2], dt)];
    const old = this.R; this.R = mul(this.ref, turn(a[0], a[1], a[2])); this.t = Float64Array.of(x, y, z);
    if (Math.hypot(...a) > 0.5) { this.ref = this.R; for (const k of 'abc') C[k].v = 0; } // keep the angles small, away from the half-turn
    this.spin = old && dt ? vec(mul(back(old), this.R)).map((q) => q / dt) : [0, 0, 0];
    this.speed = this.was && dt ? [0, 1, 2].map((i) => (this.t[i] - this.was[i]) / dt) : [0, 0, 0]; this.was = this.t;
    this.seen = now; this.mark = [lm[1].x, lm[1].y]; this.wide = Math.hypot(lm[454].x - lm[234].x, ((lm[454].y - lm[234].y) * h) / w); return true;
  }
  /** how wide this head is, compared with the average */
  get width() { const s = this.shape; return clamp((s[356 * 3] - s[127 * 3] + s[454 * 3] - s[234 * 3]) / 30.81, 0.9, 1.12); }
  static fov(w, h, H, k) { return (2 * Math.atan(H / (2 * FOCAL * Math.max(w, h) * k)) * 180) / Math.PI; }
}
