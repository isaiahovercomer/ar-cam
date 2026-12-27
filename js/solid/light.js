// Reads the light in the room from the camera picture: how bright and what colour it is, and from which side it falls on the face.
import { N } from './pose.js';
import { TRIS } from './canon.js';
const lin = new Float32Array(256); for (let i = 0; i < 256; i++) { const v = i / 255; lin[i] = v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }
// even patches of skin: forehead, cheeks, chin, sides of the nose (no eyes, brows, lips or hairline)
const SKIN = [151, 108, 337, 69, 299, 9, 8, 107, 336, 50, 280, 101, 330, 118, 347, 117, 346, 123, 352, 147, 376, 187, 411, 205, 425, 207, 427, 212, 432, 192, 416, 214, 434, 210, 430, 202, 422, 204, 424, 200, 199, 208, 428, 32, 262, 171, 396, 5, 4, 195, 45, 275, 48, 278, 129, 358, 36, 266, 142, 371, 116, 345, 137, 366, 177, 401];
export class Light {
  constructor() { this.cv = document.createElement('canvas'); this.pen = this.cv.getContext('2d', { willReadFrequently: true }); this.at = -1e9; this.level = 0.8; this.tint = [1, 1, 1]; }
  /** el: the picture; looks for the overall light, then for every head its own */
  read(el, w, h, heads, now) {
    const first = this.at < 0; if (!first && now - this.at < 110) return; const dt = first ? 9 : Math.min(1, (now - this.at) / 1000); this.at = now;
    const k = 96 / Math.max(w, h); const W = Math.max(8, Math.round(w * k)); const H = Math.max(8, Math.round(h * k));
    if (this.cv.width !== W || this.cv.height !== H) { this.cv.width = W; this.cv.height = H; }
    this.pen.drawImage(el, 0, 0, W, H); const px = this.pen.getImageData(0, 0, W, H).data; const sum = [0, 0, 0]; let n = 0; const hist = new Uint32Array(64);
    for (let i = 0; i < px.length; i += 4) { const r = lin[px[i]]; const g = lin[px[i + 1]]; const b = lin[px[i + 2]]; sum[0] += r; sum[1] += g; sum[2] += b; n++; hist[Math.min(63, (0.2126 * r + 0.7152 * g + 0.0722 * b) * 64 | 0)]++; }
    let bright = 63; for (let c = 0; bright > 0 && (c += hist[bright]) < n * 0.1; bright--); bright = (bright + 0.5) / 64;
    const mean = (sum[0] + sum[1] + sum[2]) / (3 * n); const soft = (c) => { const q = (sum[c] / n + 0.02) / (mean + 0.02); return 1 + (Math.min(1.7, Math.max(0.55, q)) - 1) * 0.7; };
    const ease = 1 - Math.exp(-dt * 4); let faces = 0; let lum = 0;
    for (const head of heads) {
      if (!head.R) continue; const L = head.live; const nor = normals(head); const f = head.f; const A = new Float64Array(16); const b = new Float64Array(4); let m = 0; const list = [];
      for (const i of SKIN) {
        const nz = nor[i * 3 + 2]; if (nz < 0.25) continue; const x = Math.round((0.5 + (L[i * 3] * f) / -L[i * 3 + 2] / w) * W); const y = Math.round((0.5 - (L[i * 3 + 1] * f) / -L[i * 3 + 2] / h) * H); if (x < 0 || y < 0 || x >= W || y >= H) continue;
        const o = (y * W + x) * 4; const v = 0.2126 * lin[px[o]] + 0.7152 * lin[px[o + 1]] + 0.0722 * lin[px[o + 2]]; list.push([nor[i * 3], nor[i * 3 + 1], nz, v]); m += v;
      }
      if (list.length < 14) continue; m /= list.length;
      for (const [x, y, z, v] of list) { if (v < m * 0.3 || v > m * 2.6) continue; const r = [x, y, z - 0.8, 1]; for (let p = 0; p < 4; p++) { b[p] += r[p] * (v / m); for (let c = 0; c < 4; c++) A[p * 4 + c] += r[p] * r[c]; } }
      for (let p = 0; p < 3; p++) A[p * 5] += 1.2; // unsure when only a few points say so
      const s = solve4(A, b); if (!s) continue; const side = Math.hypot(s[0], s[1]); const want = [s[0], s[1] + 0.22, 0.42 + Math.max(0, s[2]) * 0.3]; const l = Math.hypot(...want); const g = (head.glow ??= { dir: want.map((q) => q / l), hard: 0.4, lum: m });
      for (let c = 0; c < 3; c++) g.dir[c] += (want[c] / l - g.dir[c]) * ease; g.hard += (Math.min(1, 0.25 + side * 1.1) - g.hard) * ease; g.lum += (m - g.lum) * ease; faces++; lum += g.lum;
    }
    // skin tones differ, so the face only says part of it; the brightest part of the picture says the rest
    const level = Math.min(1.25, Math.max(0.16, 0.45 * (faces ? Math.min(1.3, lum / faces / 0.36) : bright / 0.7) + 0.55 * Math.min(1.25, bright / 0.62)));
    this.level += (level - this.level) * (first ? 1 : ease); for (let c = 0; c < 3; c++) this.tint[c] += (soft(c) - this.tint[c]) * (first ? 1 : ease);
  }
}
/** skin directions from the live points, in camera space */
export function normals(head) {
  if (head.norAt === head.seen && head.nor) return head.nor; const L = head.live; const o = (head.nor ??= new Float32Array(N * 3)); o.fill(0);
  for (let i = 0; i < TRIS.length; i += 3) {
    const a = TRIS[i] * 3; const b = TRIS[i + 1] * 3; const c = TRIS[i + 2] * 3; const x1 = L[b] - L[a]; const y1 = L[b + 1] - L[a + 1]; const z1 = L[b + 2] - L[a + 2]; const x2 = L[c] - L[a]; const y2 = L[c + 1] - L[a + 1]; const z2 = L[c + 2] - L[a + 2];
    const x = y1 * z2 - z1 * y2; const y = z1 * x2 - x1 * z2; const z = x1 * y2 - y1 * x2; for (const p of [a, b, c]) { o[p] += x; o[p + 1] += y; o[p + 2] += z; }
  }
  for (let i = 0; i < N * 3; i += 3) { const l = Math.hypot(o[i], o[i + 1], o[i + 2]) || 1; o[i] /= l; o[i + 1] /= l; o[i + 2] /= l; }
  head.norAt = head.seen; return o;
}
function solve4(A, b) {
  for (let i = 0; i < 4; i++) { const p = A[i * 5]; if (Math.abs(p) < 1e-9) return null; for (let r = i + 1; r < 4; r++) { const f = A[r * 4 + i] / p; for (let c = i; c < 4; c++) A[r * 4 + c] -= f * A[i * 4 + c]; b[r] -= f * b[i]; } }
  for (let i = 3; i >= 0; i--) { let s = b[i]; for (let c = i + 1; c < 4; c++) s -= A[i * 4 + c] * b[c]; b[i] = s / A[i * 5]; } return b;
}
