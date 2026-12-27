// The things themselves. Models by others, see CREDITS.md; how they sit on the head, their surfaces and their motion are made here.
import * as T from '../../vendor/three-face-0.188.0.js';
import { BASE } from './pose.js';
import { TRIS } from './canon.js';
import { spring } from './solid.js';
export const own = (q, i, c) => q.shape[i * 3 + c] - BASE[i * 3 + c]; // how far this face's point is from the average face's
export const ease = (k) => 1 - (1 - Math.min(1, Math.max(0, k))) ** 3;
/** plain numbers in head space (the files store them packed small) */
export function plain(o) {
  const g = o.geometry.clone(); for (const n of ['position', 'normal', 'uv']) { const a = g.attributes[n]; if (!a) continue; const f = new Float32Array(a.count * a.itemSize); for (let i = 0; i < a.count; i++) for (let c = 0; c < a.itemSize; c++) f[i * a.itemSize + c] = a.getComponent(i, c); g.setAttribute(n, new T.BufferAttribute(f, a.itemSize)); }
  o.updateWorldMatrix(true, false); g.applyMatrix4(o.matrixWorld); return g;
}
export const cast = (g) => { g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; } }); return g; };

const shades = {
  async load(S) {
    const { scene } = await S.model('shades.glb'); const group = new T.Group(); const found = []; scene.traverse((o) => { if (o.isMesh) found.push(o); });
    const metal = S.dress(new T.MeshStandardMaterial({ name: 'metal', color: 0xe9d3a8, metalness: 1, roughness: 0.16, envMapIntensity: 1.5 })); const arm = S.dress(new T.MeshPhysicalMaterial({ name: 'arm', color: 0x14100e, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08 })); const pad = S.dress(new T.MeshPhysicalMaterial({ name: 'pad', color: 0xfff4ea, roughness: 0.15, transparent: true, opacity: 0.35 }));
    // the lens: dark glass you can just see through, with a coloured mirror coat that shows the room
    const glass = new T.ShaderMaterial({ transparent: true, premultipliedAlpha: true, uniforms: { room: S.shared.room, turn: S.shared.turn, tint: S.shared.tint, level: { value: 1 }, sweep: { value: -9 } },
      vertexShader: 'varying vec3 vN; varying vec3 vP; varying vec3 vO; void main() { vO = position; vec4 p = modelViewMatrix * vec4(position, 1.0); vP = p.xyz; vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * p; }',
      fragmentShader: `uniform sampler2D room; uniform float turn; uniform vec3 tint; uniform float level; uniform float sweep; varying vec3 vN; varying vec3 vP; varying vec3 vO;
        vec3 seen(vec3 d) { float c = cos(-turn), s = sin(-turn); d = vec3(c * d.x + s * d.z, d.y, -s * d.x + c * d.z); return texture2D(room, vec2(atan(d.z, d.x) * 0.15915494 + 0.5, asin(clamp(d.y, -1.0, 1.0)) * 0.31830989 + 0.5)).rgb; }
        void main() { vec3 v = normalize(vP); vec3 n = normalize(vN); if (dot(n, v) > 0.0) n = -n; float c = clamp(-dot(n, v), 0.0, 1.0); float f = pow(1.0 - c, 5.0);
          vec3 r = reflect(v, n); vec3 e = seen(r) * level; e = e / (1.0 + e * 0.35);
          float up = clamp((vO.y + 0.7) / 5.8, 0.0, 1.0); vec3 coat = mix(vec3(1.0, 0.45, 0.30), vec3(0.10, 0.34, 0.95), smoothstep(0.05, 0.85, up + (1.0 - c) * 0.9)); coat = mix(coat, vec3(0.60, 0.22, 0.70), 0.4 * (1.0 - abs(up * 2.0 - 1.0)));
          vec3 refl = e * mix(coat * 0.55, vec3(1.0), f); float dark = mix(0.80, 0.93, up); vec3 body = vec3(0.030, 0.016, 0.040) * level;
          float g = exp(-pow((vO.x + vO.y * 0.5 - sweep) * 0.9, 2.0)); refl += g * vec3(0.55) * level;
          vec3 o = (body * dark + refl) * tint; o = o / (1.0 + max(vec3(0.0), o - 0.75) * 0.7); gl_FragColor = vec4(o, dark + (1.0 - dark) * f); gl_FragColor.rgb = sRGBTransferOETF(vec4(clamp(gl_FragColor.rgb / gl_FragColor.a, 0.0, 1.0), 1.0)).rgb * gl_FragColor.a; }` });
    glass.shadowSide = T.DoubleSide; for (const o of found) { const n = o.material.name; if (n === 'lens_interior') continue; const m = new T.Mesh(plain(o), n === 'lens_exterior' ? glass : n === 'earhooks' ? arm : n === 'nose_pads' ? pad : metal); if (m.material === glass) m.renderOrder = 3; group.add(m); } cast(group);
    return { group, fit(q, s, t, dt) {
      const k = Math.min(1, (t - s.born) / 0.55); const drop = 1 - ease(k); const w = q.width;
      const y = (own(q, 168, 1) + own(q, 6, 1)) / 2; const z = Math.max(own(q, 6, 2), own(q, 197, 2) - 0.1, -0.4); group.scale.set(w * 1.0, w, 1);
      group.position.set(0, y * 0.6 + drop * 7 + spring(s, 'hop', 0, dt, 160, 13) , z + drop * 3); group.rotation.set(drop * 0.5 + spring(s, 'nod', Math.max(-0.05, Math.min(0.05, -q.spin[0] * 0.012)), dt, 130, 11), 0, 0);
      glass.uniforms.level.value = S.light.level * 1.15; const age = (t - s.born) % 5; glass.uniforms.sweep.value = age > 0.6 && age < 1.8 ? -14 + (age - 0.6) * 24 : -99;
    } };
  },
};

const crown = {
  async load(S) {
    const { scene } = await S.model('crown.glb'); const group = new T.Group(); group.add(scene); cast(scene);
    scene.traverse((o) => { if (!o.isMesh) return; const m = o.material; const leaf = m.name === 'peri'; m.side = T.DoubleSide; m.transparent = false; m.alphaTest = 0.5; m.alphaToCoverage = true; m.metalness = 0; m.roughness = leaf ? 0.42 : 0.92; m.color.setScalar(0.9); m.shadowSide = T.DoubleSide; m.normalScale?.setScalar(leaf ? 1 : 0.8); if (m.map) m.map.anisotropy = 4; S.dress(m, { thin: leaf ? 0.25 : 0.55 }); o.customDepthMaterial = undefined; });
    return { group, fit(q, s, t, dt) {
      const w = q.width; const k = (t - s.born) / 0.7; group.scale.setScalar(w * (0.88 + 0.2 * ease(k)));
      group.position.set(0, 0.9 + own(q, 10, 1) * 0.6 + (1 - ease(k)) * 5, own(q, 10, 2) * 0.5);
      group.rotation.set(spring(s, 'a', Math.max(-0.09, Math.min(0.09, -q.spin[0] * 0.02)), dt, 70, 6.5), spring(s, 'b', Math.max(-0.09, Math.min(0.09, -q.spin[1] * 0.022)), dt, 70, 6.5), spring(s, 'c', Math.max(-0.07, Math.min(0.07, -q.spin[2] * 0.02)), dt, 70, 6.5));
    } };
  },
};

const hat = {
  async load(S) {
    const home = new T.Matrix4(); const { scene } = await S.model('hat.glb'); const group = new T.Group(); group.add(scene); cast(scene);
    scene.traverse((o) => { if (o.isMesh) { o.material.side = T.DoubleSide; o.material.shadowSide = T.DoubleSide; if (o.material.map) o.material.map.anisotropy = 4; S.dress(o.material, { rim: 0.12 }); const base = o.material.onBeforeCompile; o.material.onBeforeCompile = (s) => { base(s); // little light gets inside the crown
        s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vIn; varying vec3 vInN;\nvoid main() {').replace('#include <project_vertex>', '#include <project_vertex>\n vIn = (HOME * vec4(position, 1.0)).xyz; vInN = mat3(HOME) * normal;'.replaceAll('HOME', 'uHome')).replace('void main() {', 'uniform mat4 uHome;\nvoid main() {'); s.uniforms.uHome = { value: home };
        s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying vec3 vIn; varying vec3 vInN;\nvoid main() {').replace('#include <map_fragment>', '#include <map_fragment>\n vec2 away = vIn.xz - vec2(0.0, -3.7); float inside = smoothstep(0.1, -0.35, dot(normalize(vInN.xz + 1e-4), normalize(away))) * (1.0 - smoothstep(9.0, 10.5, length(away))); inside = max(inside, smoothstep(-0.3, -0.7, normalize(vInN).y) * (1.0 - smoothstep(8.0, 10.0, length(away)))); diffuseColor.rgb *= 1.0 - 0.86 * inside;'); }; o.updateWorldMatrix(true, false); home.copy(o.matrixWorld); } });
    return { group, dark: 0.72, skull: 1.11, fit(q, s, t, dt) {
      const w = q.width; const k = (t - s.born) / 0.6; group.scale.setScalar(w * 1.18); group.position.set(0, -4.2 + own(q, 10, 1) * 0.6 + (1 - ease(k)) * 9, 0.5 + own(q, 10, 2) * 0.5);
      group.rotation.set(spring(s, 'a', Math.max(-0.07, Math.min(0.07, -q.spin[0] * 0.016)), dt, 90, 8), spring(s, 'b', Math.max(-0.06, Math.min(0.06, -q.spin[1] * 0.014)), dt, 90, 8), 0);
    } };
  },
};

// ---------- fur: thin layers of hairs standing on the model's own surface ----------
function strands() { // each cell holds one hair: R how tall it is, G its own shade
  const n = 256; const cells = 88; const px = new Uint8Array(n * n * 4); let seed = 5; const rnd = () => ((seed = (seed * 16807) % 2147483647) & 0xffffff) / 0x1000000; const h = [];
  for (let i = 0; i < cells * cells; i++) h.push([rnd(), rnd(), 0.35 + 0.65 * rnd() ** 0.6, rnd()]);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const fx = (x / n) * cells; const fy = (y / n) * cells; let best = 0; let shade = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const cx = Math.floor(fx) + i; const cy = Math.floor(fy) + j; const q = h[((cy + cells) % cells) * cells + ((cx + cells) % cells)]; const d = Math.hypot(cx + q[0] - fx, cy + q[1] - fy); const v = q[2] * Math.max(0, 1 - (d / 0.92) ** 1.6); if (v > best) { best = v; shade = q[3]; } }
    const o = (y * n + x) * 4; px[o] = best * 255; px[o + 1] = shade * 255; px[o + 3] = 255;
  }
  const t = new T.DataTexture(px, n, n, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
/** Where a point sits on the average face: the triangle in front of or behind it, its three weights, and the skin's depth there. */
function under(x, y) {
  let hit = null; for (let i = 0; i < TRIS.length; i += 3) {
    const a = TRIS[i] * 3; const b = TRIS[i + 1] * 3; const c = TRIS[i + 2] * 3; const B = BASE; const d = (B[b + 1] - B[c + 1]) * (B[a] - B[c]) + (B[c] - B[b]) * (B[a + 1] - B[c + 1]); if (Math.abs(d) < 1e-6) continue;
    const u = ((B[b + 1] - B[c + 1]) * (x - B[c]) + (B[c] - B[b]) * (y - B[c + 1])) / d; const v = ((B[c + 1] - B[a + 1]) * (x - B[c]) + (B[a] - B[c]) * (y - B[c + 1])) / d; const w = 1 - u - v; if (u < -1e-4 || v < -1e-4 || w < -1e-4) continue;
    const z = u * B[a + 2] + v * B[b + 2] + w * B[c + 2]; if (!hit || z > hit.z) hit = { at: [a, b, c], by: [u, v, w], z };
  } return hit;
}
const step = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
/** Seats the muzzle on the face: the dog's nose over the person's own nose, the cheeks of the muzzle over the upper lip, the rim tucked into the skin. Later it follows each person's own nose and lip. */
export function seat(g) {
  const p = g.attributes.position; const n = p.count; const a = p.array; const at = new Uint16Array(n * 3); const by = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    let x = a[i * 3]; let y = a[i * 3 + 1]; const z0 = a[i * 3 + 2]; const out = step(5.62, 6.5, z0); // only from where the point is, so the skin never tears
    const up = step(7.35, 5.9, z0) * step(-1.5, -0.3, y) * Math.exp(-((x / 1.7) ** 2)); x *= 1.16 - 0.1 * up; y = (y + 1.15) * 1.2 - 0.62 + up * 1.15;
    const s = under(x, y) || under(x * 0.9, y); const body = (z0 - 7.94) * 1.1 + 8.5 - 0.085 * x * x - up * 0.7;
    const z = s.z - 0.35 + (Math.max(body, s.z + 0.28) - s.z + 0.35) * out;
    a[i * 3] = x; a[i * 3 + 1] = y; a[i * 3 + 2] = z; at.set(s.at, i * 3); by.set(s.by, i * 3);
  }
  p.setUsage(T.DynamicDrawUsage); const home = a.slice(); g.computeVertexNormals(); weld(g);
  return (q, w, off) => {
    for (let i = 0; i < n * 3; i += 3) for (let c = 0; c < 3; c++) { let v = home[i + c]; for (let k = 0; k < 3; k++) { const j = at[i + k] + c; v += by[i + k] * (q.shape[j] - BASE[j]); } a[i + c] = (v - off[c]) / w; }
    p.needsUpdate = true;
  };
}
/** the file splits points where the picture has a seam: give those the same normal so no line shows */
function weld(g) {
  const p = g.attributes.position.array; const m = g.attributes.normal; const sum = new Map(); const key = (i) => `${Math.round(p[i * 3] * 200)},${Math.round(p[i * 3 + 1] * 200)},${Math.round(p[i * 3 + 2] * 200)}`;
  for (let i = 0; i < m.count; i++) { const k = key(i); const s = sum.get(k) || [0, 0, 0]; s[0] += m.getX(i); s[1] += m.getY(i); s[2] += m.getZ(i); sum.set(k, s); }
  for (let i = 0; i < m.count; i++) { const s = sum.get(key(i)); const l = Math.hypot(...s) || 1; m.setXYZ(i, s[0] / l, s[1] / l, s[2] / l); }
}

const puppy = {
  async load(S) {
    const { scene } = await S.model('puppy.glb'); const group = new T.Group(); const hair = strands(); const swing = { value: new T.Vector3() }; const swing2 = { value: new T.Vector3() };
    const LAYERS = 26; const kinds = { ears: { len: 1.5, dense: 1.9, fall: 0.95 }, muzzle: { len: 0.72, dense: 1.05, fall: 1.25 } };
    const swingCode = `uniform vec3 uL; uniform vec3 uR;
      vec3 swingBy(vec3 q, float side, float g) { vec3 a = (side < 0.0 ? uL : uR) * g; float c = cos(a.z), s = sin(a.z); q.xy = vec2(c * q.x - s * q.y, s * q.x + c * q.y); c = cos(a.x); s = sin(a.x); q.yz = vec2(c * q.y - s * q.z, s * q.y + c * q.z); return q; }`;
    let sit = null; const meshes = []; scene.updateMatrixWorld(true); scene.traverse((o) => { if (o.isMesh) meshes.push(o); });
    for (const o of meshes) {
      const name = o.material.name; const K = kinds[name]; const g = plain(o); if (name === 'ears') g.translate(0, -0.7, 0).scale(1.08, 1.05, 1.05); else sit = seat(g); const map = o.material.map; map.anisotropy = 4;
      const make = (fur) => {
        const m = new T.MeshStandardMaterial({ name: name + fur, map, roughness: fur ? 0.62 : 0.42, vertexColors: false, side: T.DoubleSide, alphaToCoverage: !!fur, transparent: false }); S.dress(m, { rim: fur ? 0.32 : 0 }); const base = m.onBeforeCompile;
        m.onBeforeCompile = (s) => {
          base(s); Object.assign(s.uniforms, { uL: swing, uR: swing2, uHair: { value: hair }, uLayers: (m.userData.n ??= { value: LAYERS }) });
          s.vertexShader = s.vertexShader.replace('void main() {', `uniform float uLayers; attribute vec4 color; varying float vH; varying float vLen; varying vec2 vHair; varying float vUp; ${swingCode}\nvoid main() {`)
            .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n ${name === 'ears' ? 'objectNormal = swingBy(objectNormal, position.x, color.g);' : ''}`)
            .replace('#include <begin_vertex>', `vH = ${fur ? '(float(gl_InstanceID) + 1.0) / uLayers' : '0.0'}; vLen = color.r; vHair = uv * ${K.dense.toFixed(2)}; vUp = objectNormal.y;
              vec3 transformed = position; ${name === 'ears' ? 'vec3 root = vec3(sign(position.x) * 4.6, 13.2, -4.2); transformed = swingBy(position - root, position.x, color.g) + root;' : ''}
              float len = ${K.len.toFixed(2)} * color.r; vec3 nn = normalize(objectNormal); vec3 fall = vec3(sign(position.x) * 0.25, -1.0, 0.15); fall -= nn * dot(fall, nn); transformed += nn * len * vH * (1.0 - 0.28 * vH) + fall * len * vH * vH * ${K.fall.toFixed(2)};`);
          s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform sampler2D uHair; varying float vH; varying float vLen; varying vec2 vHair; varying float vUp;\nvoid main() {')
            .replace('#include <map_fragment>', `#include <map_fragment>
              vec4 strand = texture2D(uHair, vHair); vec4 clump = texture2D(uHair, vHair * 0.21 + 0.3); float hue = strand.g; ${fur ? `if (vLen < 0.06) discard; ${name === 'ears' ? 'float root = smoothstep(0.10, 0.27, vMapUv.y);' : 'float root = 1.0;'} float a = root - 1.0 + strand.r * (0.62 + 0.55 * clump.r) - vH * 0.86; float aw = fwidth(strand.r) * 0.7 + 0.02; float cover = smoothstep(-aw, aw, a); if (cover < 0.08) discard; diffuseColor.a = cover;` : name === 'ears' ? 'if (vMapUv.y < 0.17) discard;' : ''}
              vec3 coat = pow(diffuseColor.rgb, vec3(0.80)) * vec3(1.30, 1.36, 1.42); coat *= 0.72 + 0.62 * hue; coat = mix(coat, vec3(dot(coat, vec3(0.33))) * vec3(1.12, 1.0, 0.86), 0.25) * (0.76 + 0.42 * clump.r); diffuseColor.rgb = mix(diffuseColor.rgb * 0.75, coat * mix(${name === 'ears' ? '0.34' : '0.62'}, ${name === 'ears' ? '1.12' : '1.06'}, ${fur ? 'pow(vH, 0.8)' : '0.0'}), smoothstep(0.02, 0.3, vLen));`)
            .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(0.34, roughnessFactor, smoothstep(0.02, 0.3, vLen));');
        };
        m.userData.n ??= { value: LAYERS }; m.customProgramCacheKey = () => `pup${name}${fur}`; return m;
      };
      const skin = new T.Mesh(g, make(0)); skin.castShadow = skin.receiveShadow = true; skin.frustumCulled = false; group.add(skin);
      const fur = new T.InstancedMesh(g, make(1), LAYERS); const I = new T.Matrix4(); for (let i = 0; i < LAYERS; i++) fur.setMatrixAt(i, I); fur.receiveShadow = true; fur.frustumCulled = false; fur.renderOrder = 1; group.add(fur);
    }
    return { group, lite(on) { for (const o of group.children) if (o.isInstancedMesh) { o.count = on ? 14 : LAYERS; o.material.userData.n.value = o.count; } }, fit(q, s, t, dt) {
      const w = q.width; const k = (t - s.born) / 0.5; group.scale.set(w, w, w); group.position.set(0, own(q, 10, 1) * 0.5, 0); sit(q, w, [0, group.position.y, 0]);
      const cl = (v, m) => Math.max(-m, Math.min(m, v)); const flick = Math.sin(t * 1.3) > 0.985 ? 0.16 : 0; const pop = (1 - ease(k)) * 0.9;
      const z = cl(q.spin[2] * -0.13 + q.speed[0] * -0.012, 0.5); const x = cl(q.spin[0] * -0.12 + q.speed[1] * 0.012, 0.5); const y = cl(q.spin[1] * 0.12, 0.5);
      swing.value.set(spring(s, 'lx', x + y * 0.5, dt, 60, 5), 0, spring(s, 'lz', z - 0.05 - pop + y * 0.35 - flick, dt, 60, 5)); swing2.value.set(spring(s, 'rx', x - y * 0.5, dt, 60, 5), 0, spring(s, 'rz', z + 0.05 + pop + y * 0.35, dt, 60, 5));
    } };
  },
};

export const PROPS = { shades, crown, hat, puppy };
