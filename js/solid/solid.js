// The 3D layer: draws lit, solid things on the head, hides what is behind it, and lets them cast shadows on the skin.
// Fetched only when a 3D filter is chosen. Drawn in the camera's own picture; the page mirrors the result like the picture itself.
import * as T from '../../vendor/three-face-0.188.0.js';
import { Head, N } from './pose.js';
import { Light, normals } from './light.js';
import { TRIS } from './canon.js';
import { PROPS as FIRST } from './props.js';
import { MORE } from './props2.js';
const PROPS = { ...FIRST, ...MORE };
const HOME = new URL('../../vendor/props/', import.meta.url).href;
const V = (x, y, z) => new T.Vector3(x, y, z);

export class Solid {
  constructor() {
    this.canvas = document.createElement('canvas');
    const r = (this.gl = new T.WebGLRenderer({ canvas: this.canvas, alpha: true, antialias: true, stencil: true, premultipliedAlpha: true, powerPreference: 'high-performance' }));
    this.canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.lost = true; });
    r.autoClear = false; r.setClearColor(0, 0); r.toneMapping = T.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = T.VSMShadowMap;
    this.scene = new T.Scene(); this.camera = new T.PerspectiveCamera(60, 1, 4, 400); this.heads = []; this.light = new Light(); this.ready = {}; this.lite = 0;
    this.shared = { tint: { value: V(1, 1, 1) }, room: { value: null }, turn: { value: 0 }, time: { value: 0 }, key: { value: V(0, 0, 1) } };
    // one lamp for the side the light comes from, one soft one from the front for the dark line where things touch skin
    const lamp = (size, radius, dark) => { const l = new T.DirectionalLight(0xffffff, 1); l.castShadow = true; l.shadow.mapSize.set(size, size); l.shadow.radius = radius; l.shadow.bias = -0.0004; l.shadow.normalBias = 0.03; l.shadow.blurSamples = 14; l.shadow.intensity = dark; Object.assign(l.shadow.camera, { left: -19, right: 19, top: 19, bottom: -19, near: 1, far: 90 }); this.scene.add(l, l.target); return l; };
    this.key = lamp(512, 6, 1); this.touch = lamp(256, 8, 0.8);
    this.body(); this.head = new T.Group(); this.head.matrixAutoUpdate = false; this.scene.add(this.head); this.head.add(this.skull, this.skullShade);
  }
  /** the head itself: never seen, but it hides things and catches their shadows */
  body() {
    const g = (this.skin = new T.BufferGeometry()); g.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3), 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(N * 3), 3).setUsage(T.DynamicDrawUsage)); g.setIndex(TRIS);
    const hide = new T.MeshBasicMaterial({ colorWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 4 });
    const shade = (dark, fade) => { const m = new T.ShadowMaterial({ color: 0x1c0a06, opacity: dark, transparent: true, depthWrite: false }); m.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace('void main() {', 'varying float vFace; varying float vLit; uniform vec3 uKey;\nvoid main() {').replace('#include <project_vertex>', '#include <project_vertex>\n vec3 nv = normalize(normalMatrix * normal); vFace = nv.z; vLit = dot(nv, uKey);'); s.uniforms.uKey = this.shared.key;
      s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying float vFace; varying float vLit;\nvoid main() {').replace('#include <tonemapping_fragment>', `gl_FragColor.a *= smoothstep(${fade[0]}, ${fade[1]}, vFace) * mix(0.3, 1.0, smoothstep(0.05, 0.6, vLit)); // skin already turned from the light gets no second shadow\n#include <tonemapping_fragment>`);
    }; return m; };
    const face = new T.Mesh(g, hide); const faceShade = new T.Mesh(g, (this.dark = shade(0.62, ['0.14', '0.5']))); faceShade.receiveShadow = true; face.renderOrder = -9; faceShade.renderOrder = -8.5; Object.assign(this.dark, { stencilWrite: true, stencilRef: 1, stencilFunc: 519, stencilZPass: 7681 }); // the face marks its place, so the round head behind it cannot shade the same skin twice
     face.frustumCulled = faceShade.frustumCulled = false; face.scale.setScalar(1.011); this.scene.add(face, faceShade); // seen from the camera at 0 this moves the hiding face half a centimetre back and nothing else
    const s = new T.SphereGeometry(1, 40, 28); this.skull = new T.Mesh(s, hide); this.skullShade = new T.Mesh(s, (this.darkHair = shade(0.5, ['0.25', '0.6']))); this.skullShade.receiveShadow = true; this.skull.renderOrder = -8; this.skullShade.renderOrder = -7.5; Object.assign(this.darkHair, { stencilWrite: true, stencilRef: 1, stencilFunc: 517 });
    for (const m of [this.skull, this.skullShade]) { m.scale.set(7.5, 9.0, 8.6); m.position.set(0, 3.8, -6); }
  }
  /** Fetches the room for reflections (once) and the thing itself. */
  want(id) { return (this.ready[id] ??= Promise.all([this.room(), PROPS[id].load(this)]).then(([, p]) => { p.group.visible = false; this.head.add(p.group); this[`prop:${id}`] = p; return p; }).catch((e) => { delete this.ready[id]; throw e; })); }
  has(id) { return !!this[`prop:${id}`] && !this.lost; }
  async model(name) { const r = await fetch(HOME + name); if (!r.ok) throw Object.assign(new Error(`HTTP ${r.status}`), { net: true }); const l = new T.GLTFLoader(); l.register((p) => { p.textureLoader = new T.TextureLoader(l.manager); return { name: 'plain-pictures' }; }); return l.parseAsync(await r.arrayBuffer(), HOME); } // ordinary <img> decoding works in every browser
  room() {
    return (this.roomGoing ??= (async () => {
      const r = await fetch(`${HOME}room.webp`); if (!r.ok) throw Object.assign(new Error('room'), { net: true }); const bmp = await createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
      const c = document.createElement('canvas'); c.width = bmp.width; c.height = bmp.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(bmp, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data;
      const code = new Uint16Array(256); const top = Math.log2(1 + 60 * 16); for (let i = 0; i < 256; i++) code[i] = T.DataUtils.toHalfFloat((2 ** ((i / 255) * top) - 1) / 16);
      const o = new Uint16Array(c.width * c.height * 4); const one = T.DataUtils.toHalfFloat(1); for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) { const a = (y * c.width + x) * 4; const b = ((c.height - 1 - y) * c.width + x) * 4; o[b] = code[d[a]]; o[b + 1] = code[d[a + 1]]; o[b + 2] = code[d[a + 2]]; o[b + 3] = one; }
      const t = new T.DataTexture(o, c.width, c.height, T.RGBAFormat, T.HalfFloatType); t.colorSpace = T.LinearSRGBColorSpace; t.mapping = T.EquirectangularReflectionMapping; t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = T.RepeatWrapping; t.needsUpdate = true;
      const p = new T.PMREMGenerator(this.gl); this.scene.environment = p.fromEquirectangular(t).texture; p.dispose(); this.shared.room.value = t;
    })().catch((e) => { this.roomGoing = null; throw e; }));
  }
  /** Gives a material the room's colour, and what the ordinary one lacks: light through thin petals, a soft edge light. */
  dress(m, { thin = 0, rim = 0 } = {}) {
    m.onBeforeCompile = (s) => { s.uniforms.uTint = this.shared.tint; s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform vec3 uTint;\nvoid main() {')
      .replace('#include <opaque_fragment>', `${thin ? `outgoingLight += diffuseColor.rgb * getIBLIrradiance(-normal) * ${(thin / Math.PI).toFixed(3)};` : ''}${rim ? `outgoingLight += diffuseColor.rgb * pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 3.0) * ${rim.toFixed(2)};` : ''}
        outgoingLight *= uTint; outgoingLight = outgoingLight / (1.0 + max(vec3(0.0), outgoingLight - 0.72) * 0.75);\n#include <opaque_fragment>`); };
    m.customProgramCacheKey = () => `dress${thin}/${rim}/${m.name}`; return m;
  }

  /** found: MediaPipe points for every face in el (w x h) */
  track(found, el, w, h, now, exact = false) {
    this.w = w; this.h = h; const free = [...this.heads]; const next = [];
    for (const lm of found) {
      const wide = Math.hypot(lm[454].x - lm[234].x, ((lm[454].y - lm[234].y) * h) / w) || 0.1; let best = -1; let bd = Math.max(0.06, wide * 0.9);
      free.forEach((q, i) => { const d = Math.hypot(q.mark[0] - lm[1].x, ((q.mark[1] - lm[1].y) * h) / w); if (d < bd) { bd = d; best = i; } });
      const q = best >= 0 ? free.splice(best, 1)[0] : Object.assign(new Head(), { mem: {} }); if (q.look(lm, w, h, now, exact)) next.push(q);
    }
    if (found.length < this.heads.length) for (const q of free) if (q.R && now - q.seen < 250) next.push(q); // ride out a dropped look, but never leave a second copy behind
    this.heads = next; try { this.light.read(el, w, h, next, now); } catch (e) { console.warn('light', e); }
  }
  clear() { this.heads = []; this.light.at = -1e9; }
  /** Draws prop id on every head. W, H: canvas pixels; k: picture pixels -> canvas pixels. */
  draw(id, W, H, k, t, dt, still = false) {
    const p = this[`prop:${id}`]; if (!p || !this.heads.length || this.lost) return null;
    // a phone that cannot keep up gets a slightly coarser live view; photos are always drawn in full
    if (!still && dt > 0) { this.pace = (this.pace ?? 0.02) + (dt - (this.pace ?? 0.02)) * 0.03; this.runs = (this.runs || 0) + 1; if (this.runs > 45 && this.pace > 0.042 && this.lite < 2) { this.lite++; this.runs = 0; } }
    const lite = still ? 0 : this.lite; const fine = [1, 0.8, 0.62][lite]; k *= fine; const w = Math.round(W * fine); const h = Math.round(H * fine); if (this.was !== lite + id) { this.was = lite + id; p.lite?.(lite > 0); this.touch.castShadow = lite < 2; }
    if (this.canvas.width !== w || this.canvas.height !== h) this.gl.setSize(w, h, false);
    const c = this.camera; c.aspect = w / h; c.fov = Head.fov(this.w, this.h, h, k); c.updateProjectionMatrix(); c.updateMatrixWorld();
    const L = this.light; const S = this.shared; S.tint.value.fromArray(L.tint); S.time.value = t; for (const key in this) if (key.startsWith('prop:')) this[key].group.visible = this[key] === p;
    this.gl.clear(); const pos = this.skin.attributes.position; const nor = this.skin.attributes.normal;
    for (const q of [...this.heads].sort((a, b) => a.t[2] - b.t[2])) { // far to near, one head at a time: its own place, its own light
      this.gl.clear(false, false, true); const R = q.R; this.head.matrix.set(R[0], R[1], R[2], q.t[0], R[3], R[4], R[5], q.t[1], R[6], R[7], R[8], q.t[2], 0, 0, 0, 1); this.head.matrixWorldNeedsUpdate = true;
      pos.array.set(q.live); nor.array.set(normals(q)); pos.needsUpdate = nor.needsUpdate = true;
      const g = q.glow || { dir: [0.3, 0.6, 0.74], hard: 0.4 }; const mid = V(0, 4, -1).applyMatrix4(this.head.matrix); const E = L.level;
      this.key.target.position.copy(mid); this.key.position.set(g.dir[0], g.dir[1] + 0.08, g.dir[2] + 0.35).normalize(); S.key.value.copy(this.key.position); this.key.position.multiplyScalar(45).add(mid); this.key.intensity = E * (0.75 + 1.25 * g.hard); this.key.shadow.radius = 13 - 5 * g.hard;
      const f = V(0, 0.55, 1).normalize().multiplyScalar(45).applyMatrix4(new T.Matrix4().extractRotation(this.head.matrix)); this.touch.target.position.copy(mid); this.touch.position.copy(f).add(mid); this.touch.intensity = 0.001;
      this.scene.environmentIntensity = E * (0.85 - 0.3 * g.hard); const turn = Math.atan2(g.dir[0], Math.max(0.15, g.dir[2])); this.turn = this.turn === undefined ? turn : this.turn + (turn - this.turn) * Math.min(1, dt * 2 || 1); this.scene.environmentRotation.y = this.turn; S.turn.value = this.turn;
      this.dark.opacity = 0.36 + 0.18 * g.hard; this.dark.opacity *= p.dark ?? 1; this.darkHair.opacity = this.dark.opacity * 0.85;
      const big = p.skull ?? 1; for (const m of [this.skull, this.skullShade]) m.scale.set(7.5 * big, 9 * big, 8.6 * big); const s = (q.mem[id] ??= { born: t }); p.fit(q, s, t, dt); this.scene.updateMatrixWorld(true); this.gl.render(this.scene, c);
    }
    return this.canvas;
  }
}
/** A damped spring: things keep swinging a little after the head stops. */
export function spring(s, name, want, dt, stiff = 90, damp = 9) {
  const q = (s[name] ??= { x: want, v: 0 }); let left = Math.min(dt, 0.1); while (left > 0) { const h = Math.min(left, 0.012); q.v += ((want - q.x) * stiff - q.v * damp) * h; q.x += q.v * h; left -= h; } return q.x;
}
