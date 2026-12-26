// Draws the Ark and the frame of the Holy of Holies from numbers. No model files are downloaded for the page.
// Units: metres. x = length of the Ark, y = up, z = toward the person looking.
import * as T from '../vendor/three-0.188.0.js';
import { CUBIT, TEXT, CHOSEN as K } from './config.js';
const c = CUBIT, [L, W, H] = TEXT.ark.map((v) => v * c);

/* ---------- helpers ---------- */
export function merge(list) { // one mesh per material keeps phones quick
  list = list.map((g) => (g.index ? g.toNonIndexed() : g)); const n = list.reduce((a, g) => a + g.attributes.position.count, 0), out = new T.BufferGeometry();
  for (const [name, size] of [['position', 3], ['normal', 3], ['uv', 2]]) { const all = new Float32Array(n * size); let at = 0; for (const g of list) { if (g.attributes[name]) all.set(g.attributes[name].array, at); at += g.attributes.position.count * size; } out.setAttribute(name, new T.BufferAttribute(all, size)); }
  return out;
}
function metreUV(g, size = 0.55) { // hammer marks keep one size everywhere
  if (g.index) g = g.toNonIndexed(); const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i += 3) {
    const a = [0, 1, 2].map((k) => Math.abs(n.getComponent(i, k) + n.getComponent(i + 1, k) + n.getComponent(i + 2, k))); const ax = a.indexOf(Math.max(...a)); const [u, v] = ax === 0 ? [2, 1] : ax === 1 ? [0, 2] : [0, 1];
    for (let k = i; k < i + 3; k++) { uv[k * 2] = p.getComponent(k, u) / size; uv[k * 2 + 1] = p.getComponent(k, v) / size; }
  }
  g.setAttribute('uv', new T.BufferAttribute(uv, 2)); return g;
}
function box(w, h, d, x, y, z, bevel = 0.004) { // box with softly cut edges, centred on x, z and standing on y
  const r = Math.min(bevel, w / 3, h / 3, d / 3), s = new T.Shape(), a = w / 2 - r, b = h / 2 - r;
  s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b); s.closePath();
  const g = new T.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 2, curveSegments: 1 });
  g.translate(x, y + h / 2, z - d / 2 + r); return g;
}
const seeded = (s) => () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) ^ Math.imul(s ^ (s >>> 13), 3266489917)) >>> 0) / 4294967296;

/* ---------- surfaces ---------- */
let mats;
export function materials() {
  if (mats) return mats;
  const S = 256, rnd = seeded(7), h = new Float32Array(S * S); // hammer marks: shallow round dents
  for (let i = 0; i < 340; i++) {
    const x = rnd() * S, y = rnd() * S, r = 9 + rnd() * 12, d = 0.4 + rnd() * 0.6;
    for (let v = -r | 0; v <= r; v++) for (let u = -r | 0; u <= r; u++) { const q = (u * u + v * v) / (r * r); if (q < 1) { const k = ((y + v + S) % S | 0) * S + ((x + u + S) % S | 0); h[k] = Math.min(h[k], -d * (1 - q) * (1 - q)); } }
  }
  const cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'), im = g.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const at = (a, b) => h[((b + S) % S) * S + ((a + S) % S)], dx = (at(x + 1, y) - at(x - 1, y)) * 1.6, dy = (at(x, y + 1) - at(x, y - 1)) * 1.6, l = Math.hypot(dx, dy, 1), k = (y * S + x) * 4;
    im.data[k] = (-dx / l * 0.5 + 0.5) * 255; im.data[k + 1] = (dy / l * 0.5 + 0.5) * 255; im.data[k + 2] = (1 / l * 0.5 + 0.5) * 255; im.data[k + 3] = 255;
  }
  g.putImageData(im, 0, 0); const dents = new T.CanvasTexture(cv); dents.wrapS = dents.wrapT = T.RepeatWrapping; dents.name = 'dents';
  const wc = document.createElement('canvas'); wc.width = 512; wc.height = 256; const w = wc.getContext('2d'), r2 = seeded(21); // acacia grain
  w.fillStyle = '#8a4f2a'; w.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 260; i++) { const y = r2() * 256, a = r2() * 7; w.strokeStyle = r2() > 0.45 ? `rgba(58,28,12,${0.08 + r2() * 0.22})` : `rgba(205,140,84,${0.06 + r2() * 0.16})`; w.lineWidth = 0.6 + r2() * 2.4; w.beginPath(); for (let x = 0; x <= 512; x += 16) w.lineTo(x, y + Math.sin(x / 512 * Math.PI * 2 + a) * 5 * (0.4 + r2() * 0.1)); w.stroke(); }
  const grain = new T.CanvasTexture(wc); grain.wrapS = grain.wrapT = T.RepeatWrapping; grain.colorSpace = T.SRGBColorSpace; grain.name = 'grain';
  const gold = () => new T.Color().setRGB(1, 0.66, 0.2);
  mats = {
    gold: new T.MeshStandardMaterial({ name: 'gold', color: gold(), metalness: 1, roughness: 0.26, normalMap: dents, normalScale: new T.Vector2(0.045, 0.045) }),
    smooth: new T.MeshStandardMaterial({ name: 'gold_smooth', color: gold(), metalness: 1, roughness: 0.27 }),
    wood: new T.MeshStandardMaterial({ name: 'acacia', map: grain, metalness: 0, roughness: 0.62 }),
    linen: new T.MeshStandardMaterial({ name: 'linen', color: '#efe9dc', metalness: 0, roughness: 0.85 }),
    stand: new T.MeshStandardMaterial({ name: 'stand', color: '#2b3158', metalness: 0, roughness: 0.6 }),
  };
  return mats;
}

/* ---------- the Ark, one part for each verse ---------- */
function chest(grow = 0) { // open box on four low feet; the height of 1.5 cubits counts the feet
  const t = K.wall * c, f = K.foot * c, l = L + grow, w = W + grow, h = H - f, out = [];
  out.push(box(l, h, t, 0, f, w / 2 - t / 2), box(l, h, t, 0, f, -w / 2 + t / 2), box(t, h, w - 2 * t, l / 2 - t / 2, f, 0), box(t, h, w - 2 * t, -l / 2 + t / 2, f, 0), box(l - 2 * t, t, w - 2 * t, 0, f, 0));
  const q = K.footWide * c; for (const x of [-1, 1]) for (const z of [-1, 1]) out.push(box(q, f + 0.004, q, x * (l / 2 - q / 2), 0, z * (w / 2 - q / 2)));
  return metreUV(merge(out));
}
function rim() { // 金牙邊: a moulding round the top edge with a row of small teeth
  const o = K.rimOut * c, y0 = H - K.rimDrop * c, h = (K.rimDrop + K.rimRise) * c, out = [];
  for (const s of [-1, 1]) {
    out.push(box(L + 2 * o, h, o, 0, y0, s * (W / 2 + o / 2), 0.006), box(o, h, W, s * (L / 2 + o / 2), y0, 0, 0.006));
    out.push(box(L + 2.7 * o, h * 0.24, o * 0.5, 0, y0, s * (W / 2 + o * 1.1), 0.004), box(o * 0.5, h * 0.24, W + 2.2 * o, s * (L / 2 + o * 1.1), y0, 0, 0.004));
  }
  const tooth = new T.SphereGeometry(1, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), top = y0 + h - 0.002;
  const row = (len, put) => { const n = Math.round(len / (0.075 * c)); for (let i = 0; i <= n; i++) { const g = tooth.clone(); const a = len / n / 2 * 0.92; const [x, z, sx, sz] = put(-len / 2 + len * i / n, a); g.scale(sx, K.tooth * c, sz); g.translate(x, top, z); out.push(g); } };
  for (const s of [-1, 1]) { row(L + o, (p, a) => [p, s * (W / 2 + o / 2), a, o * 0.42]); row(W + o, (p, a) => [s * (L / 2 + o / 2), p, o * 0.42, a]); }
  return merge(out);
}
const ringAt = () => { const x = L / 2 - K.ringInset * c, z = W / 2 + (K.ringR + 0.02) * c; return [[-x, z], [x, z], [-x, -z], [x, -z]]; };
function rings() {
  const out = []; for (const [x, z] of ringAt()) {
    const g = new T.TorusGeometry(K.ringR * c, K.ringTube * c, 12, 30); g.rotateY(Math.PI / 2); g.translate(x, K.ringY * c, z); out.push(g);
    out.push(box(0.075 * c, 0.07 * c, 0.05 * c, x, (K.ringY - 0.035) * c, Math.sign(z) * (W / 2 + 0.012 * c), 0.003));
  } return merge(out);
}
function poles() {
  const r = K.poleR * c, l = K.poleLength * c, out = [], z = ringAt()[0][1], pts = [[0, -l / 2], [r * 0.7, -l / 2], [r * 1.12, -l / 2 + 0.012], [r * 1.12, -l / 2 + 0.04], [r, -l / 2 + 0.052], [r, l / 2 - 0.052], [r * 1.12, l / 2 - 0.04], [r * 1.12, l / 2 - 0.012], [r * 0.7, l / 2], [0, l / 2]].map((p) => new T.Vector2(...p));
  for (const s of [-1, 1]) { const g = new T.LatheGeometry(pts, 20); g.rotateZ(Math.PI / 2); g.translate(0, K.ringY * c, s * z); out.push(g); }
  return merge(out);
}
function cover() { return metreUV(box(TEXT.cover[0] * c, K.coverThick * c, TEXT.cover[1] * c, 0, H, 0, 0.006)); }

/* Cherubim: plain outlines. The text gives the wings, the direction of the faces and "one piece with the cover", so no face, hands or feet are drawn. */
function wingLayer(root, dir, up, len, n, droop, lift) { // one closed sheet: n long feathers side by side with rounded ends
  const S = 6, A = n * S, B = 9, out = [], P = new T.Vector3();
  for (const face of [1, -1]) {
    const pos = [], idx = [];
    for (let i = 0; i <= A; i++) { const k = i / A, f = (i % S) / S, ridge = 1 - (2 * f - 1) ** 2, r = root(k), d = dir(k), u = up(k), l = len(k) * (0.9 + 0.1 * Math.sqrt(ridge));
      for (let j = 0; j <= B; j++) { const t = j / B, edge = Math.min(1, (1 - t) * 6) * Math.min(1, Math.min(i, A - i) / 2); const h = face > 0 ? lift * (1 - t * 0.35) + (0.003 + 0.016 * ridge * Math.min(1, t * 2.2)) * edge : lift * 0.4 - 0.004 * edge;
        P.copy(r).addScaledVector(d, l * t).addScaledVector(u, h - droop * l * t * t); pos.push(P.x, P.y, P.z); if (i < A && j < B) { const q = i * (B + 1) + j, w = q + B + 1; idx.push(...(face > 0 ? [q, q + 1, w, w, q + 1, w + 1] : [q, w, q + 1, w, w + 1, q + 1])); } } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); out.push(g);
  } return out;
}
function cherub() { // stands at x = 0 looking toward -x; units of cubits, scaled at the end
  const out = [], V = (x, y, z) => new T.Vector3(x, y, z);
  // robe
  const prof = [[0.215, 0], [0.205, 0.02], [0.17, 0.06], [0.15, 0.16], [0.128, 0.3], [0.112, 0.42], [0.112, 0.5], [0.122, 0.565], [0.112, 0.615], [0.07, 0.65], [0.042, 0.672], [0.04, 0.7]];
  const robe = new T.LatheGeometry(new T.SplineCurve(prof.map((p) => new T.Vector2(...p))).getPoints(34), 60), p = robe.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const a = Math.atan2(z, x), low = Math.max(0, 1 - y / 0.5), f = 1 + 0.05 * low * Math.cos(a * 14);
    x *= f * 0.86; z *= f * (y > 0.4 ? 1 + (y - 0.4) * 0.5 * Math.max(0, 1 - Math.abs(y - 0.56) / 0.16) : 1); p.setXYZ(i, x - 0.16 * Math.pow(y, 2), y, z); // folds, then a slight bow toward the cover
  }
  robe.computeVertexNormals(); out.push(robe);
  const head = new T.SphereGeometry(0.078, 26, 20); head.scale(0.94, 1.2, 0.86); head.rotateZ(0.42); head.translate(-0.125, 0.765, 0); out.push(head);
  // wings: a short arm behind the shoulder, then feathers fanned out above the cover toward the other cherub
  for (const s of [-1, 1]) {
    const arm = new T.CatmullRomCurve3([V(0.0, 0.5, s * 0.07), V(0.075, 0.66, s * 0.13), V(0.07, 0.86, s * 0.205), V(-0.03, 0.985, s * 0.26), V(-0.16, 1.02, s * 0.27)]);
    const tube = new T.TubeGeometry(arm, 26, 0.024, 10); out.push(tube); const cap = new T.SphereGeometry(0.0245, 10, 8); cap.translate(-0.16, 1.02, s * 0.27); out.push(cap);
    const root = (k) => arm.getPoint(0.12 + 0.88 * k), turn = (k) => 1.5 - 1.72 * Math.pow(k, 0.9); // angle away from straight inward, seen from above
    const dir = (k) => V(-Math.cos(turn(k)), -0.03 - 0.95 * Math.pow(1 - k, 1.7), s * Math.sin(turn(k))).normalize();
    const up = (k) => { const d = dir(k), u = V(0, 1, s * 1.6 * (1 - k)); return u.addScaledVector(d, -u.dot(d)).normalize(); }; // the outer face of the wing
    const flip = (g) => { if (s > 0) { const q = g.index.array; for (let i = 0; i < q.length; i += 3) [q[i], q[i + 1]] = [q[i + 1], q[i]]; g.computeVertexNormals(); } return g; };
    for (const [scale, n, lift] of [[1, 11, 0], [0.64, 10, 0.022], [0.36, 9, 0.042]]) out.push(...wingLayer(root, dir, up, (k) => scale * (0.33 + 0.44 * Math.sin(Math.PI * (0.04 + 0.56 * k))), n, 0.14, lift).map(flip));
  }
  const g = merge(out); g.scale(c, c, c); return g;
}
function cherubim() {
  const x = (TEXT.cover[0] / 2 - 0.25) * c, y = H + K.coverThick * c - 0.002, a = cherub(), b = a.clone(); a.translate(x, y, 0); b.rotateY(Math.PI); b.translate(-x, y, 0); return merge([a, b]);
}
export function ark() { // named parts, in the order they are read
  const M = materials(), mesh = (g, mat, name) => { const o = new T.Mesh(g, mat); o.name = name; return o; }, parts = {};
  parts.wood = mesh(chest(), M.wood, 'wood'); parts.gold = mesh(chest(0.0024), M.gold, 'gold'); parts.rim = mesh(rim(), M.smooth, 'rim'); parts.rings = mesh(rings(), M.smooth, 'rings');
  parts.poles = mesh(poles(), M.smooth, 'poles'); parts.cover = mesh(cover(), M.gold, 'cover'); parts.cherubim = mesh(cherubim(), M.smooth, 'cherubim');
  const group = new T.Group(); group.name = 'ark'; group.add(...Object.values(parts)); return { group, parts };
}

/* ---------- the frame of the Holy of Holies: only the edges of the space, one bar segment for each cubit ---------- */
export function room() {
  const n = TEXT.room, s = n * c, w = 0.05, gold = [], linen = [], h = s / 2 - w / 2, group = new T.Group(); group.name = 'room';
  const bar = (axis, a, b, skip) => { if (skip) return; for (let i = 0; i < n; i++) {
    const len = s / n, at = -s / 2 + len * (i + 0.5), size = [w, w, w], pos = [0, 0, 0]; size[axis] = len; const o = [0, 1, 2].filter((k) => k !== axis); pos[axis] = at; pos[o[0]] = a; pos[o[1]] = b;
    const g = new T.BoxGeometry(...size); g.translate(pos[0], pos[1] + s / 2, pos[2]); (i % 2 ? linen : gold).push(g);
  } };
  for (const a of [-h, h]) for (const b of [-h, h]) { bar(0, a, b, a < 0 && b > 0); bar(1, a, b); bar(2, a, b); } // the front floor edge is the veil strip instead
  group.add(new T.Mesh(merge(gold), materials().smooth), new T.Mesh(merge(linen), materials().linen)); return group;
}

/* ---------- lettering that has to be part of the model, because the iPhone's own AR screen has no room for our text ---------- */
const DARK = '#20264f', INK = '#23223a', THREADS = ['#2f4fae', '#6b2f86', '#b92a34'];
function weave(g, x, y, w, h) { // blue, purple and scarlet
  const k = h / 3; THREADS.forEach((col, i) => { g.fillStyle = col; g.fillRect(x, y + k * i, w, k); }); g.fillStyle = 'rgba(255,255,255,.16)'; for (let i = 0; i < w; i += k * 0.9) for (let j = 0; j < 3; j++) if ((Math.round(i / (k * 0.9)) + j) % 2) g.fillRect(x + i, y + k * j, k * 0.45, k);
}
function lines(g, text, width) { // wraps Chinese by character and English by word
  const cjk = /[\u4e00-\u9fff]/.test(text), bits = cjk ? [...text] : text.split(/(?<= )/), out = ['']; for (const b of bits) { const cur = out[out.length - 1]; if (g.measureText((cur + b).trimEnd()).width > width && cur && !/[，。；、」]/.test(b)) out.push(b); else out[out.length - 1] += b; } return out;
}
export function plaque(t, font) { // t: { title, ref, rows: [], verse }
  const w = 1200, h = 900, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d');
  g.fillStyle = '#f6f1e6'; g.fillRect(0, 0, w, h); weave(g, 0, 0, w, 42); g.textBaseline = 'alphabetic'; g.fillStyle = INK;
  g.lineJoin = 'round'; const put = (text, x, yy, weight) => { g.strokeStyle = g.fillStyle; g.lineWidth = weight; g.strokeText(text, x, yy); g.fillText(text, x, yy); }; // a little heavier, so it reads in a bright room
  const long = t.verse.length > 34 || (t.verse.length > 14 && /[\u4e00-\u9fff]/.test(t.verse)); g.font = `118px ${font}`; put(t.title, 66, 182, 3); g.fillStyle = '#8c1f2b'; g.font = `50px ${font}`; put(t.ref, 70, 262, 1.6); g.fillStyle = INK; let y = 366;
  g.font = `66px ${font}`; for (const r of t.rows) for (const l of lines(g, r, w - 136)) { put(l, 68, y, 2); y += 90; }
  g.fillStyle = '#b9a066'; g.fillRect(68, y - 34, w - 136, 4); y += long ? 58 : 92; g.fillStyle = INK; const size = long ? 62 : 84; g.font = `${size}px ${font}`; for (const l of lines(g, t.verse, w - 136)) { put(l, /^[「“]/.test(l) ? 68 - (l[0] === '「' ? size * 0.45 : 0) : 68, y, 2); y += size * 1.34; }
  const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8; tex.name = 'plaque'; tex.userData.mimeType = 'image/jpeg';
  const M = materials(), group = new T.Group(), pw = 0.6, ph = 0.45, tilt = -0.62, y0 = 0.66; group.name = 'plaque';
  const back = new T.Mesh(box(pw + 0.024, ph + 0.024, 0.018, 0, -(ph + 0.024) / 2, 0, 0.004), M.stand), face = new T.Mesh(new T.PlaneGeometry(pw, ph), new T.MeshStandardMaterial({ name: 'plaque', map: tex, roughness: 0.75, metalness: 0 }));
  face.position.z = 0.0105; const board = new T.Group(); board.add(back, face); board.rotation.x = tilt; board.position.y = y0; group.add(board);
  group.add(new T.Mesh(merge([box(0.035, y0 - 0.02, 0.035, 0, 0, -0.02), box(0.3, 0.014, 0.22, 0, 0, -0.02)]), M.stand)); group.userData.bottom = y; return group;
}
export function veilStrip(text, font) { // lies on the floor along the side where the veil hung
  const s = TEXT.room * c, d = 0.3, w = 2048, h = Math.round(w * d / s) * 2, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d');
  weave(g, 0, 0, w, h); g.font = `${Math.round(h * 0.5)}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; const tw = g.measureText(text).width / 2 + 40; g.save(); g.scale(0.5, 1); g.fillStyle = '#f6f1e6'; g.fillRect(w - tw, h * 0.12, tw * 2, h * 0.76); g.fillStyle = INK; g.lineWidth = 3; g.strokeStyle = INK; g.strokeText(text, w, h * 0.53); g.fillText(text, w, h * 0.53); g.restore();
  const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8; tex.name = 'veil'; const p = new T.PlaneGeometry(s, d); p.rotateX(-Math.PI / 2);
  const mesh = new T.Mesh(p, new T.MeshStandardMaterial({ name: 'veil', map: tex, roughness: 0.9, metalness: 0 })); mesh.name = 'veil'; mesh.position.set(0, 0.004, s / 2 - d / 2); return mesh;
}

/* ---------- what is placed on the floor in AR (same in the iPhone file, the Android file and the web AR) ---------- */
export function arkScene(t, font) { const g = ark().group, out = new T.Group(); g.getObjectByName('wood').removeFromParent(); const p = plaque(t.plaqueArk, font); p.position.set(-0.98, 0, 0.86); p.rotation.y = 0.2; out.add(g, p); return out; }
export function roomScene(t, font) { // stands so that the middle of the veil side is the point the person taps
  const g = ark().group, out = new T.Group(), inner = new T.Group(); g.getObjectByName('wood').removeFromParent(); const p = plaque(t.plaqueRoom, font); p.position.set(-1.5, 0, TEXT.room * c / 2 + 0.45); p.rotation.y = 0.15;
  inner.add(g, room(), veilStrip(t.veil, font), p); inner.position.z = -TEXT.room * c / 2; out.add(inner); return out;
}
export function person(color = '#8f97c9') { // 170 cm, flat, only for scale in the on-screen view
  const s = new T.Shape(); s.moveTo(-0.07, 0); s.lineTo(-0.1, 0.82); s.lineTo(-0.15, 0.84); s.quadraticCurveTo(-0.22, 1.2, -0.2, 1.36); s.quadraticCurveTo(-0.18, 1.45, -0.05, 1.46); s.lineTo(0.05, 1.46); s.quadraticCurveTo(0.18, 1.45, 0.2, 1.36); s.quadraticCurveTo(0.22, 1.2, 0.15, 0.84); s.lineTo(0.1, 0.82); s.lineTo(0.07, 0); s.lineTo(0.012, 0); s.lineTo(0, 0.74); s.lineTo(-0.012, 0); s.closePath();
  const h = new T.CircleGeometry(0.105, 32); h.scale(0.92, 1.1, 1); h.translate(0, 1.585, 0); const o = new T.Mesh(merge([new T.ShapeGeometry(s, 10), h]), new T.MeshBasicMaterial({ color, side: T.DoubleSide, transparent: true, opacity: 0.85 })); o.name = 'person'; return o;
}
export const SIZE = { L, W, H, room: TEXT.room * c, top: H + (K.coverThick + 1.06) * c };
