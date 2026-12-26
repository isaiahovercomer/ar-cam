// The on-screen 3D view: parts appear verse by verse, and a finger turns the view.
import * as T from '../vendor/three-0.188.0.js';
import { ark, room, person, veilStrip, SIZE } from './model.js';
import { environment, blob } from './light.js';
const { L, W, H, room: R } = SIZE, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ORDER = ['wood', 'gold', 'rim', 'rings', 'poles', 'cover', 'cherubim'];
// what is shown at each step, and where the eye goes: target, radius to fit, yaw, pitch
const FOV = 32;
const VIEWS = {
  start: { show: 0, at: [0, 0.42, 0], fit: 0.95, yaw: 0.5, pitch: 0.42, foot: 1 },
  v10: { show: 1, at: [0, 0.32, 0], fit: 0.86, yaw: 0.52, pitch: 0.4, dims: 'ark' },
  v11: { show: 3, at: [0, 0.36, 0], fit: 0.8, yaw: 0.62, pitch: 0.62 },
  v12: { show: 4, at: [0, 0.2, 0], fit: 0.76, yaw: 0.34, pitch: 0.16 },
  v13: { show: 5, at: [0, 0.3, 0], fit: 1.18, yaw: 0.55, pitch: 0.36 },
  v17: { show: 6, at: [0, 0.4, 0], fit: 0.98, yaw: 0.5, pitch: 0.5, dims: 'cover' },
  v20: { show: 7, at: [0, 0.74, 0], fit: 0.78, yaw: 0.4, pitch: 0.24 },
  v22: { show: 7, at: [0, 0.86, 0], fit: 0.52, yaw: 0.06, pitch: 0.16 },
  ark: { show: 7, at: [0, 0.46, 0], fit: 1.2, yaw: 0.55, pitch: 0.28 },
  room: { show: 7, at: [0, R / 2 - 0.7, 0], fit: 3.75, yaw: 0.5, pitch: 0.2, room: 1 },
  inside: { show: 7, at: [0, 0.98, 0], fit: 1, dist: 2.05, fov: 64, yaw: 0.16, pitch: 0.29, room: 1 }, // eyes about 1.6 m up, just inside the veil,
};
export function createStage(canvas, labels, words) {
  const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' }); r.toneMapping = T.NeutralToneMapping; r.localClippingEnabled = true;
  const s = new T.Scene(); s.environment = environment(r); const sun = new T.DirectionalLight('#fff2dc', 1.4); sun.position.set(2, 4, 3); s.add(sun);
  const cam = new T.PerspectiveCamera(32, 1, 0.05, 60), A = ark(), mix = {}, clip = {};
  for (const n of ORDER) { const o = A.parts[n]; o.material = o.material.clone(); mix[n] = 0; o.visible = false; }
  for (const n of ['wood', 'gold']) { clip[n] = new T.Plane(new T.Vector3(0, -1, 0), 0); A.parts[n].material.clippingPlanes = [clip[n]]; A.parts[n].material.side = T.DoubleSide; }
  const shadow = blob(1.75, 1.3), floor = disc(), man = person(), frame = room(), veil = new T.Group(); s.add(A.group, shadow, floor, man, frame, veil); frame.traverse((o) => { if (o.material) o.material = o.material.clone(); });
  const line = new T.MeshBasicMaterial({ color: '#f6f1e6', transparent: true }), lines = {}, dash = new T.Group(); mix.foot = mix.room = mix.man = mix.ark = mix.cover2 = 0;
  const seg = (a, b, t = 0.0035) => { const A1 = new T.Vector3(...a), B1 = new T.Vector3(...b), o = new T.Mesh(new T.BoxGeometry(t * 2, t * 2, A1.distanceTo(B1)), line); o.position.copy(A1).add(B1).multiplyScalar(0.5); o.lookAt(B1); return o; };
  for (const z of [-1, 1]) for (let i = 0; i < 10; i++) dash.add(seg([-L / 2 + L * (i + 0.2) / 10, 0.004, z * W / 2], [-L / 2 + L * (i + 0.8) / 10, 0.004, z * W / 2], 0.005)); for (const x of [-1, 1]) for (let i = 0; i < 6; i++) dash.add(seg([x * L / 2, 0.004, -W / 2 + W * (i + 0.2) / 6], [x * L / 2, 0.004, -W / 2 + W * (i + 0.8) / 6], 0.005)); s.add(dash);
  const ruler = (list) => { const g = new T.Group(); for (const [a, b, t] of list) { g.add(seg(a, b)); const d = new T.Vector3(...b).sub(new T.Vector3(...a)).normalize(), n = Math.abs(d.y) > 0.5 ? [t, 0, 0] : [0, t, 0]; for (const p of [a, b]) g.add(seg(p.map((v, i) => v - n[i]), p.map((v, i) => v + n[i]))); } s.add(g); return g; };
  const zf = W / 2 + 0.13, xr = L / 2 + 0.13, yc = H + 0.06;
  lines.ark = ruler([[[-L / 2, 0.02, zf], [L / 2, 0.02, zf], 0.02], [[xr, 0.02, -W / 2], [xr, 0.02, W / 2], 0.02], [[-L / 2 - 0.09, 0, W / 2], [-L / 2 - 0.09, H, W / 2], 0.02]]);
  lines.cover = ruler([[[-L / 2, yc, W / 2 + 0.05], [L / 2, yc, W / 2 + 0.05], 0.018], [[L / 2 + 0.05, yc, -W / 2], [L / 2 + 0.05, yc, W / 2], 0.018]]);
  const POINTS = { ark: [['l', [0, 0.02, zf], 's'], ['w', [xr, 0.02, 0], 'e'], ['h', [-L / 2 - 0.09, H * 0.55, W / 2], 'w']], cover: [['l', [0, yc, W / 2 + 0.05], 's'], ['w', [L / 2 + 0.05, yc, 0], 'e']], room: [['r', [0, 0.02, R / 2], 's'], ['r', [R / 2, 0.02, 0], 'e'], ['r', [-R / 2, R * 0.82, R / 2], 'w']] };
  const S = { step: 'start', yaw: 0.5, pitch: 0.42, dist: 4, at: new T.Vector3(0, 0.1, 0), goal: null, to: {}, dims: false, man: false, zoom: 1, words, raf: 0, last: 0, w: 1, h: 1, user: false };
  function disc() { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d'), v = g.createRadialGradient(128, 128, 0, 128, 128, 128); v.addColorStop(0, 'rgba(120,128,205,.5)'); v.addColorStop(0.45, 'rgba(92,98,176,.22)'); v.addColorStop(1, 'rgba(60,66,140,0)'); g.fillStyle = v; g.fillRect(0, 0, 256, 256); const p = new T.PlaneGeometry(1, 1); p.rotateX(-Math.PI / 2); const o = new T.Mesh(p, new T.MeshBasicMaterial({ map: new T.CanvasTexture(cv), transparent: true, depthWrite: false })); o.renderOrder = -2; return o; }
  const distance = (view) => { if (view.dist) return view.dist; const fit = view.fit; const v = FOV * Math.PI / 360, h = Math.atan(Math.tan(v) * cam.aspect); return fit / Math.sin(Math.min(v, h)); };
  function go(step, now) {
    const v = VIEWS[step]; S.step = step; S.user = false; S.zoom = 1; S.to = {}; ORDER.forEach((n, i) => { S.to[n] = i < v.show ? 1 : 0; });
    S.to.foot = v.foot || 0; S.to.room = v.room || 0; S.goal = v; if (step !== 'ark' && step !== 'room' && step !== 'inside') S.man = false; aid(); if (now || calm) { for (const k in S.to) mix[k] = S.to[k]; settle(1); } wake();
  }
  function aid() { if (S.step === 'inside') S.dims = S.man = false; const v = VIEWS[S.step], d = v.dims || (S.dims ? (v.room ? 'room' : 'ark') : ''); if (S.step === 'ark' && S.goal) { S.goal = S.man ? { ...v, at: [0, 0.68, 0], fit: 1.5 } : v; S.user = false; } S.lab = d; S.to.ark = d === 'ark' ? 1 : 0; S.to.cover2 = d === 'cover' ? 1 : 0; S.to.man = S.man ? 1 : 0; label(); wake(); }
  function settle(k) { const v = S.goal; if (!v || S.user) return; const m = (a, b) => a + (b - a) * k; S.at.lerp(new T.Vector3(...v.at), k); S.yaw = m(S.yaw, v.yaw); S.pitch = m(S.pitch, v.pitch); S.dist = m(S.dist, distance(v)); const fov = m(cam.fov, v.fov || FOV); if (fov !== cam.fov) { cam.fov = fov; cam.updateProjectionMatrix(); } }
  const ease = (x) => 1 - (1 - x) ** 3;
  function pose() {
    for (const n of ORDER) { const o = A.parts[n], x = mix[n], e = ease(x), solid = x > 0.995; o.visible = x > 0.002; if (n === 'wood' || n === 'gold') { clip[n].constant = solid ? 9 : -0.01 + (H + 0.03) * e; continue; } if (o.material.transparent === solid) { o.material.transparent = !solid; o.material.needsUpdate = true; } o.material.opacity = Math.min(1, x * 1.6); o.position.set(n === 'poles' ? 1.5 * (1 - e) : 0, n === 'rim' ? 0.22 * (1 - e) : n === 'cover' ? 0.4 * (1 - e) : n === 'cherubim' ? 0.24 * (1 - e) : n === 'rings' ? 0.08 * (1 - e) : 0, 0); }
    if (mix.gold > 0.995) A.parts.wood.visible = false; shadow.visible = mix.wood > 0; shadow.material.opacity = mix.wood; dash.visible = mix.foot > 0.01; lines.ark.visible = mix.ark > 0.3; lines.cover.visible = mix.cover2 > 0.3;
    const q = ease(mix.room); frame.visible = veil.visible = mix.room > 0.01; frame.scale.setScalar(0.25 + 0.75 * q); veil.scale.setScalar(0.25 + 0.75 * q); frame.traverse((o) => { if (o.material) { o.material.transparent = mix.room < 0.99; o.material.opacity = mix.room; } });
    man.visible = mix.man > 0.01; man.material.opacity = 0.85 * mix.man; man.position.set(mix.room > 0.5 ? -1.55 : -1.05, 0, mix.room > 0.5 ? 0.9 : -0.35); const big = mix.room > 0.3 ? 15 : 7; floor.scale.set(big, 1, big);
    const cp = Math.cos(S.pitch), d = S.dist * S.zoom; cam.position.set(S.at.x + Math.sin(S.yaw) * cp * d, S.at.y + Math.sin(S.pitch) * d, S.at.z + Math.cos(S.yaw) * cp * d); cam.position.y = Math.max(0.06, cam.position.y); cam.lookAt(S.at); man.rotation.y = Math.atan2(cam.position.x - man.position.x, cam.position.z - man.position.z);
  }
  function frameLoop(t) {
    S.raf = 0; const dt = Math.min(0.05, (t - S.last) / 1000 || 0.016); S.last = t; let busy = false;
    for (const k in S.to) if (mix[k] !== S.to[k]) { const step = dt / (k === 'poles' || k === 'cover' || k === 'room' ? 1.1 : k === 'gold' || k === 'wood' ? 1.3 : 0.7); const d = S.to[k] - mix[k]; mix[k] = Math.abs(d) <= step ? S.to[k] : mix[k] + Math.sign(d) * (d < 0 ? step * 2 : step); busy = true; }
    if (S.goal && !S.user) { settle(1 - Math.exp(-dt * 4.2)); const v = S.goal; if (Math.abs(S.dist - distance(v)) + Math.abs(S.yaw - v.yaw) + S.at.distanceTo(new T.Vector3(...v.at)) > 0.004) busy = true; else settle(1); }
    if (S.spin && !fingers.size) { S.yaw -= S.spin * dt; S.spin *= Math.exp(-dt * 5); if (Math.abs(S.spin) < 0.02) S.spin = 0; else busy = true; }
    pose(); r.render(s, cam); place(); if (busy) wake();
  }
  const wake = () => { if (!S.raf && !S.off) S.raf = requestAnimationFrame(frameLoop); };
  let tags = [];
  function label() { tags.forEach((t) => t.el.remove()); tags = []; const add = (key, p, side) => { const el = document.createElement('p'); el.dataset.side = side; const [a, b] = S.words.dim[key]; el.append(Object.assign(document.createElement('b'), { textContent: a })); if (b) el.append(document.createElement('br'), b); labels.append(el); tags.push({ el, p: new T.Vector3(...p) }); }; for (const [k, p, side] of POINTS[S.lab] || []) if (!(S.lab === 'room' && side === 's' && S.h < 330)) add(k, p, side); if (S.man) { tags.push({ el: labels.appendChild(Object.assign(document.createElement('p'), { textContent: S.words.dim.man[0] })), man: true, p: new T.Vector3() }); } }
  function place() { for (const t of tags) { if (t.man) t.p.set(man.position.x, 1.8, man.position.z); const v = t.p.clone().project(cam); const x = (v.x * 0.5 + 0.5) * S.w, y = (-v.y * 0.5 + 0.5) * S.h, w = t.w || (t.w = t.el.offsetWidth), hh = t.h || (t.h = t.el.offsetHeight), sd = t.el.dataset.side; let px = sd === 'e' ? x + 8 : sd === 'w' ? x - w - 8 : sd === 's' && S.h < 330 ? x - w : x - w / 2, py = sd === 's' ? y + 8 : t.man ? y - hh : y - hh / 2; px = Math.max(8, Math.min(S.w - w - 8, px)); py = Math.max(8, Math.min(S.h - hh - 8, py)); t.el.style.transform = `translate(${px.toFixed(1)}px,${py.toFixed(1)}px)`; t.el.style.opacity = v.z > 1 || (S.lab === 'cover' ? mix.cover < 0.9 : S.lab === 'ark' ? mix.wood < 0.9 : S.lab === 'room' ? mix.room < 0.9 : false) ? 0 : 1; } }
  function size() { const b = canvas.parentElement.getBoundingClientRect(); if (!b.width || !b.height) return; S.w = b.width; S.h = b.height; r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(b.width, b.height, false); cam.aspect = b.width / b.height; cam.updateProjectionMatrix(); if (S.goal && !S.user) settle(1); if (S.raf) cancelAnimationFrame(S.raf); S.raf = 0; frameLoop(performance.now()); }
  new ResizeObserver(size).observe(canvas.parentElement);
  // turning and zooming
  const fingers = new Map(); let gap = 0;
  canvas.addEventListener('pointerdown', (e) => { if (S.step === 'start') return; try { canvas.setPointerCapture(e.pointerId); } catch { /* finger already lifted */ } fingers.set(e.pointerId, [e.clientX, e.clientY]); S.user = true; S.spin = 0; S.moved = performance.now(); gap = 0; });
  canvas.addEventListener('pointermove', (e) => { const p = fingers.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; fingers.set(e.pointerId, [e.clientX, e.clientY]);
    if (fingers.size === 1) { S.yaw -= dx * 0.008; const now = performance.now(); S.spin = calm ? 0 : Math.max(-3, Math.min(3, dx * 8 / Math.max(8, now - S.moved))); S.moved = now; S.pitch = Math.max(-0.05, Math.min(1.45, S.pitch + dy * 0.006)); } else { const [a, b] = [...fingers.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) zoom(gap / g); gap = g; } wake(); });
  const up = (e) => { fingers.delete(e.pointerId); if (performance.now() - S.moved > 60) S.spin = 0; gap = 0; wake(); }; canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  const zoom = (k) => { S.zoom = Math.max(0.35, Math.min(1.9, S.zoom * k)); wake(); };
  canvas.addEventListener('wheel', (e) => { if (S.step === 'start') return; e.preventDefault(); S.user = true; zoom(Math.exp(e.deltaY * 0.0012)); }, { passive: false });
  canvas.addEventListener('keydown', (e) => { const k = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }[e.key]; if (k) { e.preventDefault(); S.user = true; S.yaw += k[0]; S.pitch = Math.max(-0.05, Math.min(1.45, S.pitch + k[1])); wake(); } else if (e.key === '+' || e.key === '-') { S.user = true; zoom(e.key === '+' ? 0.9 : 1.1); } });
  return { go, size, wake, setWords(w, font) { S.words = w; veil.clear(); veil.add(veilStrip(w.veil, font)); label(); wake(); }, toggle(k) { S[k] = !S[k]; aid(); return S[k]; }, get state() { return S; }, pause(on) { S.off = on; if (!on) wake(); }, picture() { frameLoop(performance.now()); return canvas.toDataURL('image/png'); } };
}
