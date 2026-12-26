// Finds the people in the picture so the background can change. Fetched only when such a filter is chosen.
// Model: MediaPipe Selfie Segmenter (Apache 2.0), 250 KB, kept on this site and run on the device.
import { BASE, download, engine } from './tracker.js';
const N = 256; const MODEL = 249537; const WASM = 9574032;
const sheet = () => { const c = document.createElement('canvas'); c.width = c.height = N; return c; };

export class Cutout {
  async load(onProgress) {
    let got = 0; const fresh = !engine.files; const total = MODEL + (fresh ? WASM : 0); const tick = (n) => { got += n; onProgress(Math.min(99, Math.round((got / total) * 100))); };
    const [files, model] = await Promise.all([engine.load(tick), download(`${BASE}selfie_segmenter.tflite`, tick)]);
    // the small model is quickest on the processor, and leaves the graphics chip to the face filters
    this.task = await files.lib.ImageSegmenter.createFromOptions(files.set, { baseOptions: { modelAssetBuffer: model, delegate: 'CPU' }, runningMode: 'VIDEO', outputConfidenceMasks: true, outputCategoryMask: false });
    this.look = sheet(); this.pen = this.look.getContext('2d', { willReadFrequently: true }); this.mask = sheet(); this.ink = this.mask.getContext('2d'); this.data = this.ink.createImageData(N, N); this.stamp = 0; this.cost = 12; this.runs = 0; onProgress(100);
  }
  /** draw(pen) paints the visible picture into a W by H space; the mask comes back in the same space. */
  run(draw, W, H, now) {
    const t0 = performance.now(); const p = this.pen; p.setTransform(N / W, 0, 0, N / H, 0, 0); draw(p); this.stamp = Math.max(this.stamp + 1, Math.round(now));
    this.task.segmentForVideo(this.look, this.stamp, (r) => {
      const m = r.confidenceMasks[r.confidenceMasks.length - 1]; const a = m.getAsFloat32Array(); const d = this.data.data; const first = !this.ready;
      // small changes are eased for steady edges, big ones follow at once so nothing trails
      for (let i = 0; i < a.length; i++) { const x = Math.min(1, Math.max(0, (a[i] - 0.32) / 0.42)); const v = x * x * (3 - 2 * x) * 255; const o = d[i * 4 + 3]; d[i * 4 + 3] = first || Math.abs(v - o) > 70 ? v : o + (v - o) * 0.6; }
      this.ink.putImageData(this.data, 0, 0); this.ready = true;
    });
    if (++this.runs > 2) this.cost += (performance.now() - t0 - this.cost) * 0.2;
  }
  clear() { this.ready = false; }
  get interval() { return this.cost < 14 ? 0 : this.cost * 1.1; }
}
