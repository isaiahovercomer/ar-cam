// Face tracking, loaded from this site only and run on the device.
// MediaPipe Tasks Vision 0.10.21 is used on purpose: it has no usage reporting.
export const BASE = new URL('../vendor/mediapipe/', import.meta.url).href;
const SIZE = { wasm: 9574032, model: 3758596 };
// smallest module that only validates where WebAssembly SIMD exists
const SIMD = new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11]);

export async function download(url, onBytes) {
  const res = await fetch(url);
  if (!res.ok) throw Object.assign(new Error(`HTTP ${res.status}`), { net: true });
  if (!res.body?.getReader) { const b = new Uint8Array(await res.arrayBuffer()); onBytes(b.length); return b; }
  const reader = res.body.getReader(); const parts = []; let n = 0;
  for (;;) { const { done, value } = await reader.read(); if (done) break; parts.push(value); n += value.length; onBytes(value.length); }
  const out = new Uint8Array(n); let at = 0; for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
}

/** The shared MediaPipe program: fetched once, used by faces and by background changes. */
export const engine = {
  files: null, going: null,
  load(tick = () => {}) {
    if (this.files) return Promise.resolve(this.files);
    return (this.going ??= (async () => {
      const kind = WebAssembly.validate(SIMD) ? 'vision_wasm_internal' : 'vision_wasm_nosimd_internal';
      const [lib, wasm] = await Promise.all([import('../vendor/mediapipe/vision_bundle.mjs'), download(`${BASE}${kind}.wasm`, tick)]);
      return (this.files = { lib, set: { wasmLoaderPath: `${BASE}${kind}.js`, wasmBinaryPath: URL.createObjectURL(new Blob([wasm], { type: 'application/wasm' })) } });
    })().finally(() => { this.going = null; }));
  },
};

export class Tracker {
  constructor() { this.task = null; this.stamp = 0; this.cost = 12; this.files = null; }

  async load(onProgress, { compat = false } = {}) {
    if (!this.files) {
      let got = 0; const total = SIZE.wasm + SIZE.model;
      const tick = (n) => { got += n; onProgress(Math.min(99, Math.round((got / total) * 100))); };
      if (engine.files) got = SIZE.wasm;
      try {
        const [{ lib, set }, model] = await Promise.all([engine.load(tick), download(`${BASE}face_landmarker.task`, tick)]);
        this.files = { lib, set, model };
      } catch (e) { e.net = true; throw e; }
    }
    this.close();
    this.make = (delegate) => this.files.lib.FaceLandmarker.createFromOptions(this.files.set, {
      baseOptions: { modelAssetBuffer: this.files.model.slice(), delegate }, runningMode: 'VIDEO', numFaces: 4, minFaceDetectionConfidence: 0.5, minTrackingConfidence: 0.5,
    });
    if (compat) { this.task = await this.make('CPU'); this.kind = 'CPU'; } else {
      try { this.task = await this.make('GPU'); this.kind = 'GPU'; } catch { this.task = await this.make('CPU'); this.kind = 'CPU'; }
    }
    this.runs = 0; this.cost = 12; this.slow = false; onProgress(100);
  }

  /** Some browsers only pretend to have a GPU. If tracking is slow, time the CPU too and keep the quicker one. */
  async settle() {
    if (this.kind !== 'GPU' || this.tried || this.runs < 12 || this.cost < 90) return false;
    this.tried = true; const gpu = { task: this.task, cost: this.cost };
    let cpu; try { cpu = await this.make('CPU'); } catch { return false; }
    this.task = cpu; this.kind = 'CPU'; this.runs = 0; this.cost = gpu.cost * 0.8; this.spare = gpu; return true;
  }

  /** Returns landmark lists, or null when this frame should be skipped. */
  detect(source, now) {
    if (!this.task) return null;
    this.stamp = Math.max(this.stamp + 1, Math.round(now));
    const t0 = performance.now();
    const r = this.task.detectForVideo(this.kind === 'CPU' ? this.shrink(source) : source, this.stamp);
    if (++this.runs > 2) this.cost += (performance.now() - t0 - this.cost) * 0.2; // the first runs only warm up
    if (this.spare && this.runs > 12) { // decide between the two, once
      if (this.cost > this.spare.cost) { this.close(); this.task = this.spare.task; this.kind = 'GPU'; this.cost = this.spare.cost; } else { try { this.spare.task.close(); } catch { /* gone */ } }
      this.spare = null;
    }
    return r.faceLandmarks;
  }
  // the CPU has to read every pixel back, so give it a small copy
  shrink(source) {
    const w = source.videoWidth || source.width; const h = source.videoHeight || source.height; const k = Math.min(1, 512 / Math.max(w, h));
    this.small ??= document.createElement('canvas'); const s = this.small; const W = Math.round(w * k); const H = Math.round(h * k);
    if (s.width !== W || s.height !== H) { s.width = W; s.height = H; }
    this.pen ??= s.getContext('2d', { willReadFrequently: true }); this.pen.drawImage(source, 0, 0, W, H); return s;
  }
  // leave the phone room to draw: slower phones track less often
  get interval() { return this.cost < 14 ? 0 : this.cost * 1.1; }
  close() { try { this.task?.close(); } catch { /* already gone */ } this.task = null; }
}
