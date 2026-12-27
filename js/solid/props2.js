// The second set of solid things: open models by others (see CREDITS.md); how they sit, their glass, their motion are made here.
import * as T from '../../vendor/three-face-0.188.0.js';
import { spring } from './solid.js';
import { UVS } from './uv.js';
import { own, ease, plain, cast } from './props.js';
const lim = (v, m) => Math.max(-m, Math.min(m, v));
const parts = (scene) => { const l = []; scene.updateMatrixWorld(true); scene.traverse((o) => { if (o.isMesh) l.push(o); }); return l; };
const fine = (m) => { for (const k of ['map', 'normalMap', 'roughnessMap']) if (m[k]) m[k].anisotropy = 4; return m; };
/** things sway a little after the head stops */
function sway(g, q, s, dt, big, stiff = 90, damp = 8) { g.rotation.set(spring(s, 'a', lim(-q.spin[0] * 0.018, 0.08) * big, dt, stiff, damp), spring(s, 'b', lim(-q.spin[1] * 0.016, 0.07) * big, dt, stiff, damp), spring(s, 'c', lim(-q.spin[2] * 0.018, 0.07) * big, dt, stiff, damp)); }
/** Clear glass: you see through it, and the room shows on it. body: how dark, coat: the colour of the reflection. */
function pane(S, { body = [0.02, 0.02, 0.02], dark = 0.05, coat = [1, 1, 1], shine = 1, edge = 0.5, name = 'pane', fog = false }) {
  const v3 = (a) => `vec3(${a.map((x) => x.toFixed(3)).join(',')})`;
  return new T.ShaderMaterial({ name, transparent: true, premultipliedAlpha: true, depthWrite: false, uniforms: { room: S.shared.room, turn: S.shared.turn, tint: S.shared.tint, level: { value: 1 }, fog: { value: 0 } },
    vertexShader: 'varying vec3 vN; varying vec3 vP; varying vec3 vO; void main() { vO = position; vec4 p = modelViewMatrix * vec4(position, 1.0); vP = p.xyz; vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * p; }',
    fragmentShader: `uniform sampler2D room; uniform float turn; uniform vec3 tint; uniform float level; uniform float fog; varying vec3 vN; varying vec3 vP; varying vec3 vO;
      vec3 seen(vec3 d) { float c = cos(-turn), s = sin(-turn); d = vec3(c * d.x + s * d.z, d.y, -s * d.x + c * d.z); return texture2D(room, vec2(atan(d.z, d.x) * 0.15915494 + 0.5, asin(clamp(d.y, -1.0, 1.0)) * 0.31830989 + 0.5)).rgb; }
      void main() { vec3 v = normalize(vP); vec3 n = normalize(vN); if (dot(n, v) > 0.0) n = -n; float c = clamp(-dot(n, v), 0.0, 1.0); float f = 0.045 + 0.955 * pow(1.0 - c, 5.0);
        vec3 e = seen(reflect(v, n)) * level; e = e / (1.0 + e * 0.3); vec3 refl = e * ${v3(coat)} * min(1.0, f * ${shine.toFixed(2)}); float a = clamp(${dark.toFixed(3)} + ${edge.toFixed(2)} * pow(1.0 - c, 4.0), 0.0, 1.0);
        vec3 o = (${v3(body)} * level * a + refl) * tint; o = o / (1.0 + max(vec3(0.0), o - 0.75) * 0.7); a = clamp(max(a, max(o.r, max(o.g, o.b)) * 0.75), 0.001, 1.0); gl_FragColor = vec4(sRGBTransferOETF(vec4(clamp(o / a, 0.0, 1.0), 1.0)).rgb * a, a);${fog ? ' float m = fog * 0.8 * exp(-dot((vO.xy - vec2(0.0, -3.5)) / vec2(7.5, 6.0), (vO.xy - vec2(0.0, -3.5)) / vec2(7.5, 6.0))) * step(0.0, vO.z); vec3 mist = sRGBTransferOETF(vec4(vec3(0.72, 0.76, 0.8) * min(1.0, level) * tint, 1.0)).rgb; gl_FragColor = vec4(mist * m, m) + gl_FragColor * (1.0 - m);' : ''} }` });
}

const specs = {
  async load(S) {
    const { scene } = await S.model('specs.glb'); const group = new T.Group(); let glass;
    for (const o of parts(scene)) {
      const isGlass = o.material.name.startsWith('glass'); let m;
      if (isGlass) m = glass = pane(S, { body: [0.5, 0.6, 0.55], dark: 0.012, coat: [0.86, 1, 0.92], shine: 1.15, edge: 0.2 }); else { m = fine(o.material); m.envMapIntensity = 1.3; S.dress(m); }
      const q = new T.Mesh(plain(o), m); if (isGlass) q.renderOrder = 3; group.add(q); q.castShadow = !isGlass; q.receiveShadow = !isGlass; q.frustumCulled = false;
    }
    return { group, fit(q, s, t, dt) {
      const drop = 1 - ease((t - s.born) / 0.55); const w = q.width; const y = (own(q, 168, 1) + own(q, 6, 1)) / 2; const z = Math.max(own(q, 6, 2), own(q, 197, 2) - 0.1, -0.4); group.scale.set(w, w, 1);
      group.position.set(0, y * 0.6 + drop * 7 + spring(s, 'hop', 0, dt, 160, 13), z + drop * 3); group.rotation.set(drop * 0.5 + spring(s, 'nod', lim(-q.spin[0] * 0.012, 0.05), dt, 130, 11), 0, 0); glass.uniforms.level.value = S.light.level * 1.1;
    } };
  },
};

const pilot = {
  async load(S) {
    const { scene } = await S.model('pilot.glb'); const group = new T.Group(); let glass;
    for (const o of parts(scene)) {
      const lens = o.material.name === 'LensesMat'; const m = lens ? (glass ??= pane(S, { body: [0.05, 0.045, 0.03], dark: 0.55, coat: [1, 0.86, 0.62], shine: 5, edge: 0.4 })) : fine(o.material); if (!lens) { m.side = T.DoubleSide; m.shadowSide = T.DoubleSide; m.envMapIntensity = 1.15; S.dress(m, { rim: 0.05 }); }
      const g = plain(o); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); const up = Math.max(0, y - 4); p.setXYZ(i, p.getX(i) * (1.03 + up * 0.016), y + up * 0.2, p.getZ(i) * (1 + up * 0.01)); } // room for the hair under the leather
      const q = new T.Mesh(g, m); q.castShadow = q.receiveShadow = !lens; q.frustumCulled = false; if (lens) q.renderOrder = 3; group.add(q);
    }
    return { group, skull: 0.93, fit(q, s, t, dt) { const w = q.width; const k = 1 - ease((t - s.born) / 0.6); group.scale.setScalar(w); group.position.set(0, 1.1 + own(q, 10, 1) * 0.5 + k * 9, 0.2 + own(q, 10, 2) * 0.4); sway(group, q, s, dt, 0.35, 160, 13); glass.uniforms.level.value = S.light.level * 1.1; } };
  },
};

const space = {
  async load(S) {
    const { scene } = await S.model('space.glb'); const group = new T.Group(); let glass;
    for (const o of parts(scene)) {
      const visor = o.material.name.startsWith('visor'); let m;
      if (visor) m = glass = pane(S, { body: [0.25, 0.32, 0.4], dark: 0.05, coat: [1, 0.93, 0.8], shine: 2.3, edge: 0.55, fog: true });
      else {
        m = S.dress(new T.MeshPhysicalMaterial({ name: 'shell', color: 0xe9ebee, roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.18, side: T.DoubleSide, shadowSide: T.DoubleSide })); const base = m.onBeforeCompile;
        m.onBeforeCompile = (s) => { base(s); // the lining is dark and soft; the metal parts are the neck ring and the fittings
          s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vHome;\nvoid main() {').replace('#include <begin_vertex>', '#include <begin_vertex>\n vHome = position;');
          s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying vec3 vHome;\nvoid main() {').replace('#include <map_fragment>', `#include <map_fragment>
            float faceIn = gl_FrontFacing ? 0.0 : 1.0; float metal = smoothstep(12.9, 13.1, abs(vHome.x)); float ring = 1.0 - smoothstep(-9.6, -9.4, vHome.y + vHome.z * 0.28);
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.40, 0.42, 0.45), max(metal, ring)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.18, 0.21), faceIn);`)
            .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n metalnessFactor = max(metal, ring) * 0.85 * (1.0 - faceIn);').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, 0.3, max(metal, ring)); roughnessFactor = mix(roughnessFactor, 0.95, faceIn);'); };
      }
      const q = new T.Mesh(plain(o), m); q.castShadow = q.receiveShadow = !visor; q.frustumCulled = false; if (visor) q.renderOrder = 4; group.add(q);
    }
    return { group, dark: 0.75, skull: 0.98, fit(q, s, t, dt) { const w = q.width; const k = 1 - ease((t - s.born) / 0.7); group.scale.setScalar(w * 1.05); group.position.set(0, 0.5 + own(q, 152, 1) * 0.4 + k * 16, 0); sway(group, q, s, dt, 0.5, 120, 11); glass.uniforms.level.value = S.light.level; const L = q.live; const open = Math.min(1, Math.max(0, Math.hypot(L[39] - L[42], L[40] - L[43], L[41] - L[44]) - 0.5) / 1.6); s.fog = (s.fog ?? 0) + (open - (s.fog ?? 0)) * Math.min(1, dt * (open > (s.fog ?? 0) ? 5 : 1.1)); glass.uniforms.fog.value = s.fog; } };
  },
};

const tophat = {
  async load(S) {
    const { scene } = await S.model('tophat.glb'); const group = new T.Group();
    for (const o of parts(scene)) { const m = S.dress(new T.MeshPhysicalMaterial({ name: 'silk', map: o.material.map, roughnessMap: o.material.roughnessMap, roughness: 0.62, color: 0xffffff, sheen: 1, sheenRoughness: 0.35, sheenColor: new T.Color(0x39404c), side: T.DoubleSide, shadowSide: T.DoubleSide, envMapIntensity: 1.5 }), { rim: 0.9 }); fine(m); group.add(new T.Mesh(plain(o), m)); }
    cast(group); return { group, dark: 0.85, skull: 1.06, fit(q, s, t, dt) { const w = q.width; const k = 1 - ease((t - s.born) / 0.6); group.scale.set(w * 1.13, w * 1.1, w * 1.13); group.position.set(0, -0.6 + own(q, 10, 1) * 0.6 + k * 10, own(q, 10, 2) * 0.5); sway(group, q, s, dt, 0.9); } };
  },
};

const phones = {
  async load(S) {
    const { scene } = await S.model('phones.glb'); const group = new T.Group();
    for (const o of parts(scene)) { const m = fine(o.material); m.side = T.DoubleSide; m.envMapIntensity = 1.2; S.dress(m, { rim: 0.06 }); group.add(new T.Mesh(plain(o), m)); }
    cast(group); return { group, skull: 1.0, fit(q, s, t, dt) { const w = q.width; const k = 1 - ease((t - s.born) / 0.55); const a = 1 + k * 0.35; group.scale.set(w * a, w, w); group.position.set(0, own(q, 10, 1) * 0.35 + k * 8, 0); sway(group, q, s, dt, 0.45, 150, 12); } };
  },
};

const gradcap = {
  async load(S) {
    const { scene } = await S.model('gradcap.glb'); const group = new T.Group(); const swing = { value: new T.Vector3() };
    for (const o of parts(scene)) {
      const m = S.dress(new T.MeshPhysicalMaterial({ name: 'felt', map: o.material.map, roughness: 0.85, sheen: 0.8, sheenRoughness: 0.5, sheenColor: new T.Color(0x2c313c), side: T.DoubleSide, shadowSide: T.DoubleSide }), { rim: 0.5 }); fine(m); const base = m.onBeforeCompile;
      m.onBeforeCompile = (s) => { base(s); s.uniforms.uSwing = swing; // the tassel hangs from the edge of the board and swings on its own
        s.vertexShader = s.vertexShader.replace('void main() {', 'uniform vec3 uSwing;\nvoid main() {').replace('#include <begin_vertex>', `vec3 transformed = position; { float hang = step(12.2, position.x) * smoothstep(12.1, 9.5, position.y); vec3 r = transformed - vec3(13.4, 12.1, -1.6); float c = cos(uSwing.z * hang), n = sin(uSwing.z * hang); r.xy = vec2(c * r.x - n * r.y, n * r.x + c * r.y); c = cos(uSwing.x * hang); n = sin(uSwing.x * hang); r.yz = vec2(c * r.y - n * r.z, n * r.y + c * r.z); transformed = r + vec3(13.4, 12.1, -1.6); }`); };
      group.add(new T.Mesh(plain(o), m));
    }
    cast(group); return { group, dark: 0.85, skull: 1.04, fit(q, s, t, dt) {
      const w = q.width; const k = 1 - ease((t - s.born) / 0.6); group.scale.setScalar(w); group.position.set(0, own(q, 10, 1) * 0.6 + k * 10, own(q, 10, 2) * 0.5); sway(group, q, s, dt, 0.8); const R = q.R; const roll = Math.atan2(R[3], R[4]); const pitch = Math.atan2(R[7], R[4]);
      swing.value.set(spring(s, 'tx', lim(-pitch - q.spin[0] * 0.12, 0.8), dt, 45, 3.2), 0, spring(s, 'tz', lim(-roll - q.spin[2] * 0.12 - q.speed[0] * 0.012, 0.8), dt, 45, 3.2));
    } };
  },
};

const straw = {
  async load(S) {
    const { scene } = await S.model('straw.glb'); const group = new T.Group();
    for (const o of parts(scene)) { const m = fine(o.material); const weave = m.name.startsWith('straw'); m.side = T.DoubleSide; m.shadowSide = T.DoubleSide; m.metalness = 0; m.roughness = weave ? 0.7 : 0.9; m.color.set(weave ? 0xffeecb : 0x8a2f22); S.dress(m, { rim: 0.1, thin: weave ? 0.12 : 0 }); group.add(new T.Mesh(plain(o), m)); }
    cast(group); return { group, dark: 0.75, skull: 1.05, fit(q, s, t, dt) { const w = q.width; const k = 1 - ease((t - s.born) / 0.6); group.scale.setScalar(w); group.scale.multiplyScalar(1.07); group.position.set(0, 0.95 + own(q, 10, 1) * 0.6 + k * 9, 0.2 + own(q, 10, 2) * 0.5); sway(group, q, s, dt, 0.9); } };
  },
};

/** wings beat about the body's own line */
function beat(m, S, uniforms, hinge) {
  const base = m.onBeforeCompile; m.onBeforeCompile = (s) => { base(s); Object.assign(s.uniforms, uniforms); const code = (v, move) => `{ float side = sign(position.x); float far = smoothstep(${hinge[0].toFixed(2)}, ${hinge[1].toFixed(2)}, abs(position.x)) ; float a = side * uBeat * (0.55 + 0.45 * smoothstep(0.0, ${hinge[2].toFixed(1)}, abs(position.x))) * far; float c = cos(a), n = sin(a); vec3 h = ${move ? `vec3(side * ${hinge[0].toFixed(2)}, ${hinge[3].toFixed(2)}, 0.0)` : 'vec3(0.0)'}; ${v} -= h; ${v}.xy = vec2(c * ${v}.x - n * ${v}.y, n * ${v}.x + c * ${v}.y); ${v} += h; }`;
    s.vertexShader = s.vertexShader.replace('void main() {', 'uniform float uBeat;\nvoid main() {').replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${code('objectNormal', false)}`).replace('#include <begin_vertex>', `vec3 transformed = position; ${code('transformed', true)}`); if (uniforms.uHue) s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform mat3 uHue;\nvoid main() {').replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb = max(vec3(0.0), uHue * diffuseColor.rgb);'); };
  m.customProgramCacheKey = () => `beat${m.name}`; return m;
}
const butterfly = {
  async load(S) {
    const { scene } = await S.model('monarch.glb'); const group = new T.Group(); const [o] = parts(scene); const g = plain(o); const all = [];
    const hues = [[1, 0, 0, 0, 1, 0, 0, 0, 1], [0.1, 0.25, 0.1, 0.45, 0.4, 0.1, 1.2, 0.2, 0.2], [1, 0.1, 0, 0.55, 0.75, 0, 0.1, 0.45, 0.6]];
    for (let i = 0; i < 6; i++) {
      const u = { uBeat: { value: 0 }, uHue: { value: new T.Matrix4() } }; const e = hues[[0, 1, 0, 2, 1, 0][i]]; u.uHue.value = { isMatrix3: true, elements: [e[0], e[3], e[6], e[1], e[4], e[7], e[2], e[5], e[8]] };
      const m = S.dress(new T.MeshStandardMaterial({ name: 'monarch', map: o.material.map, side: T.DoubleSide, alphaTest: 0.5, alphaToCoverage: true, roughness: 0.55, shadowSide: T.DoubleSide }), { thin: 0.7 }); fine(m); beat(m, S, u, [0.06, 0.3, 3, 0.1]); const q = new T.Mesh(g, m); const h = new T.Group(); h.add(q); group.add(h); all.push({ h, u, i });
    }
    cast(group); for (const a of all) a.h.children[0].castShadow = a.h.children[0].receiveShadow = false; // small and quick: their shadows would read as smudges
    return { group, fit(q, s, t, dt) {
      const w = q.width; group.scale.setScalar(w); const come = ease((t - s.born) / 1.4);
      for (const { h, u, i } of all) {
        if (!i) { // one has settled in the hair and opens and shuts its wings
          const top = 12.2 + own(q, 10, 1) * 0.6; h.position.set(-4.4, top - 0.75 + (1 - come) * 6, -0.6); h.rotation.set(0.75, 0.5, 0.42, 'YXZ'); h.scale.setScalar(1.12); u.uBeat.value = 0.35 + 0.42 * (0.5 + 0.5 * Math.sin(t * 1.7)) + 0.9 * (1 - come); continue; }
        const a = t * (0.42 + i * 0.02) + i * 1.2566; const r = 13 + (i % 3) * 1.8; const y = [0, 7.5, 1.5, 12.5, -2, 9.5][i] + Math.sin(t * 1.3 + i * 2) * 2.2 + Math.sin(t * 3.1 + i) * 0.5; const x = Math.sin(a) * r; const z = Math.cos(a) * r - 5;
        h.position.set(x, y + (1 - come) * 12, z); h.rotation.set(0.55 + 0.2 * Math.sin(t * 1.3 + i * 2 + 1), a + Math.PI / 2, 0.35 + 0.15 * Math.sin(t * 2 + i), 'YXZ'); h.scale.setScalar(0.98 + (i % 2) * 0.16); u.uBeat.value = 0.25 + 0.95 * Math.sin(t * (13 + i) + i * 1.7);
      }
    } };
  },
};

const bird = {
  async load(S) {
    const { scene } = await S.model('bird.glb'); const group = new T.Group(); const [o] = parts(scene); const u = { uBeat: { value: 0 } }; const m = S.dress(new T.MeshStandardMaterial({ name: 'bird', color: new T.Color(1.55, 1.5, 1.45), map: o.material.map, side: T.DoubleSide, alphaTest: 0.5, alphaToCoverage: true, roughness: 0.7, shadowSide: T.DoubleSide }), { rim: 0.15 }); fine(m); beat(m, S, u, [0.42, 0.95, 5, 1.55]);
    const q0 = new T.Mesh(plain(o), m); const h = new T.Group(); h.add(q0); group.add(h); cast(group);
    return { group, skull: 1.03, fit(q, s, t, dt) {
      const w = q.width; group.scale.setScalar(w); const top = 13 + own(q, 10, 1) * 0.6; const come = ease((t - s.born) / 1.5); const fast = Math.hypot(...q.spin) + Math.hypot(q.speed[0], q.speed[1]) * 0.03;
      const fly = spring(s, 'fly', Math.min(1, Math.max(0, fast * 0.8 - 0.35) + (1 - come) + (Math.sin(t * 0.55) > 0.86 ? 0.55 : 0)), dt, 26, 9); const bob = Math.sin(t * 15);
      h.position.set(0.8 + (1 - come) * 14, top + Math.max(0, fly) * 2.6 + fly * bob * 0.25 + (1 - come) * 9, -2.4); h.rotation.set(-0.12 - fly * 0.2, -0.5 + 0.25 * Math.sin(t * 0.7) + (Math.sin(t * 2.3) > 0.8 ? 0.2 : 0), 0, 'YXZ'); h.scale.setScalar(2.05);
      u.uBeat.value = 0.62 + 0.12 * Math.sin(t * 2.2) * (1 - fly) + fly * bob * 0.85 - fly * 0.35;
    } };
  },
};

const olive = {
  async load(S) {
    const { scene } = await S.model('olive.glb'); const group = new T.Group();
    for (const o of parts(scene)) { const m = fine(o.material); const n = m.name; m.side = T.DoubleSide; m.shadowSide = T.DoubleSide; m.metalness = 0; m.envMapIntensity = n.startsWith('fruit') ? 0.55 : n.startsWith('twig') ? 0.4 : 0.9; S.dress(m, { thin: n.startsWith('leaf') ? 0.3 : 0, rim: n.startsWith('leaf') ? 0.1 : 0 }); group.add(new T.Mesh(plain(o), m)); }
    for (const c of group.children) { const col = c.material; c.geometry.attributes.color || (col.vertexColors = false); }
    cast(group); return { group, fit(q, s, t, dt) { const w = q.width; const k = ease((t - s.born) / 0.7); group.scale.setScalar(w * (0.9 + 0.1 * k)); group.position.set(0, 0.2 + own(q, 10, 1) * 0.6 + (1 - k) * 5, own(q, 10, 2) * 0.5); sway(group, q, s, dt, 1.1, 70, 6.5); } };
  },
};

/** Glazed china: the pattern follows the person's own face, talking and all. */
const china = (pattern) => ({
  async load(S) {
    const l = new T.TextureLoader(); const get = async (n, col) => { const x = await l.loadAsync(new URL(`../../vendor/props/${n}`, import.meta.url).href); if (col) x.colorSpace = T.SRGBColorSpace; x.anisotropy = 8; return x; };
    const [map, shape] = await Promise.all([get(`china-${pattern}.webp`, true), get('china-shape.webp')]); const uv = new Float32Array(UVS.length); for (let i = 0; i < UVS.length; i++) uv[i] = UVS[i] / 10000; S.skin.setAttribute('uv', new T.BufferAttribute(uv, 2));
    const m = S.dress(new T.MeshPhysicalMaterial({ name: 'china', map, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.06, transparent: true, envMapIntensity: 1.1 }), { rim: 0.1 }); const base = m.onBeforeCompile; const show = { value: 0 };
    m.onBeforeCompile = (s) => { base(s); s.uniforms.uShape = { value: shape }; s.uniforms.uShow = show; s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform sampler2D uShape; uniform float uShow;\nvoid main() {').replace('#include <map_fragment>', `#include <map_fragment>
      float on = texture2D(uShape, vMapUv).r; float rimd = smoothstep(0.5, 0.78, on); float aw = max(fwidth(on), 0.02); diffuseColor.a = smoothstep(0.5 - aw, 0.5 + aw, on) * smoothstep(vMapUv.y - 0.08, vMapUv.y + 0.02, uShow * 1.2); if (diffuseColor.a < 0.01) discard; diffuseColor.rgb *= mix(0.72, 1.0, rimd);`); };
    const mesh = new T.Mesh(S.skin, m); mesh.frustumCulled = false; mesh.renderOrder = 2; const group = new T.Group(); group.add(mesh); group.matrixAutoUpdate = false;
    return { group, fit(q, s, t) { group.matrix.copy(S.head.matrix).invert(); show.value = Math.min(1, (t - s.born) / 0.9); } }; // the skin is already where the camera sees it
  },
});

export const MORE = { specs, pilot, space, tophat, phones, gradcap, straw, butterfly, bird, olive, china: china('waves'), sakura: china('sakura'), koi: china('koi') };
