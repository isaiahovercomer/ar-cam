// A small lit room to reflect: gold only looks like gold when there is light and dark around it.
import * as T from '../vendor/three-0.188.0.js';
export function environment(renderer) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const g = cv.getContext('2d'), v = g.createLinearGradient(0, 0, 0, 256);
  [[0, '#d9cfc0'], [0.3, '#9d9088'], [0.46, '#e6d8c2'], [0.55, '#a8937a'], [0.72, '#5b4c48'], [1, '#2b2734']].forEach(([a, b]) => v.addColorStop(a, b)); g.fillStyle = v; g.fillRect(0, 0, 512, 256);
  for (const [x, w, a] of [[40, 60, 0.5], [150, 30, 0.35], [230, 80, 0.45], [350, 40, 0.4], [450, 50, 0.3]]) { const h = g.createLinearGradient(x - w, 0, x + w, 0); h.addColorStop(0, 'rgba(24,20,38,0)'); h.addColorStop(0.5, `rgba(24,20,38,${a})`); h.addColorStop(1, 'rgba(24,20,38,0)'); g.fillStyle = h; g.fillRect(x - w, 0, 2 * w, 256); }
  const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; const s = new T.Scene(); s.add(new T.Mesh(new T.SphereGeometry(12, 40, 24), new T.MeshBasicMaterial({ map: tex, side: T.BackSide })));
  const add = (w, h, x, y, z, color, power) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(power), side: T.DoubleSide })); o.position.set(x, y, z); o.lookAt(0, 0, 0); s.add(o); };
  add(5, 3, 2, 5, 3, '#fff3df', 6); add(1.5, 6, -6, 0.8, 3, '#ffe9cc', 4.5); add(1.4, 6, 6, 0.4, 2, '#eef0ff', 4); add(2.2, 1.4, -1.5, -1.8, 6, '#fff0d8', 1.8); add(3, 2.4, -1, 2.2, -6, '#fff3cf', 2.2);
  const gen = new T.PMREMGenerator(renderer), out = gen.fromScene(s, 0.015).texture; gen.dispose(); return out;
}
export function blob(w, d, strength = 0.55) { // soft shadow on the floor
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'), im = g.createImageData(128, 128);
  for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { const e = (v) => { const q = Math.min(1, Math.max(0, (Math.min(v, 127 - v)) / 40)); return q * q * (3 - 2 * q); }; im.data[(y * 128 + x) * 4 + 3] = 255 * strength * e(x) * e(y); }
  g.putImageData(im, 0, 0); const p = new T.PlaneGeometry(w, d); p.rotateX(-Math.PI / 2); const o = new T.Mesh(p, new T.MeshBasicMaterial({ map: new T.CanvasTexture(cv), transparent: true, depthWrite: false, color: '#0a0a1e' })); o.position.y = 0.002; o.renderOrder = -1; o.name = 'shadow'; return o;
}
