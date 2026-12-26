// The wider filter set, fetched when the camera opens so the first page stays light.
// Popular kinds of camera filter (ears, freckles, picks above the head, film, comic, new backgrounds…),
// each redrawn from scratch for this page in the same paper style.
import { kit, paper } from './filters.js';
const { TAU, rad, lerp, rng, sprite, stamp, on, ring, drift, behindFace, behindHead, blush, softShadow, noShadow, daisy, cloud, leaf, canvas } = kit;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const HEAD = '"Huninn UI","PingFang TC","Noto Sans TC","Microsoft JhengHei",system-ui,sans-serif';
const bounce = (x) => { const k = clamp(x, 0, 1); return k < 0.62 ? (k / 0.62) ** 2 : k < 0.86 ? 1 - 0.14 * (1 - ((k - 0.74) / 0.12) ** 2) : 1 - 0.03 * (1 - ((k - 0.93) / 0.07) ** 2); };
const box = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
const glint = (c, r) => { c.beginPath(); c.moveTo(0, -r); c.quadraticCurveTo(r * 0.1, -r * 0.1, r, 0); c.quadraticCurveTo(r * 0.1, r * 0.1, 0, r); c.quadraticCurveTo(-r * 0.1, r * 0.1, -r, 0); c.quadraticCurveTo(-r * 0.1, -r * 0.1, 0, -r); c.fill(); };

// ==================== animals ====================
const puppy = {
  id: 'puppy', face: true, demo: { open: 0 },
  draw(c, f, env) {
    const m = f.mem; m.swing = lerp(m.swing ?? f.angle, f.angle, 0.14); const lag = f.angle - m.swing;
    on(c, f, f.eyeR, (g) => stamp(g, sprite('pu-patch', [-26, -26, 52, 52], (q) => { const gr = q.createRadialGradient(0, 0, 8, 0, 0, 24); gr.addColorStop(0, 'rgba(150,84,40,.42)'); gr.addColorStop(0.7, 'rgba(150,84,40,.34)'); gr.addColorStop(1, 'rgba(150,84,40,0)'); q.fillStyle = gr; q.beginPath(); q.ellipse(2, -2, 22, 24, 0.3, 0, TAU); q.fill(); })));
    on(c, f, f.top, (g) => {
      for (const s of [-1, 1]) {
        const tone = s < 0 ? ['#f1dcbb', '#dcbd92', '#f3b9a6'] : ['#b56a33', '#93501f', '#e39a7c'];
        g.save(); g.translate(s * 39 + Math.sin(f.yaw) * 12, -1); g.scale(s, 1); g.rotate(-0.1 - f.open * 0.16 - s * lag * 2.2 + Math.sin(env.t * 1.5 + s) * 0.025);
        stamp(g, sprite(`pu-ear${s}`, [-20, -26, 74, 112], (q) => {
          softShadow(q, 3.5, 2.5, 0.32); q.fillStyle = tone[0]; q.beginPath(); q.moveTo(-12, -8); q.bezierCurveTo(2, -27, 34, -19, 40, 10); q.bezierCurveTo(49, 40, 42, 76, 25, 80); q.bezierCurveTo(8, 82, 6, 50, 1, 30); q.bezierCurveTo(-3, 16, -15, 4, -12, -8); q.fill(); noShadow(q);
          q.fillStyle = tone[1]; q.beginPath(); q.moveTo(36, 2); q.bezierCurveTo(47, 34, 42, 76, 25, 80); q.bezierCurveTo(36, 62, 36, 28, 26, -8); q.fill();
          q.strokeStyle = 'rgba(255,250,235,.4)'; q.lineWidth = 1.4; for (const [x, y, l] of [[4, 0, 26], [13, 6, 34], [22, 16, 34]]) { q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo(x + 6, y + l * 0.5, x + 5, y + l); q.stroke(); }
        })); g.restore();
      }
    });
    on(c, f, f.at(f.nose, -Math.sin(f.yaw) * 5, 0), (g) => stamp(g, sprite('pu-nose', [-34, -14, 68, 38], (q) => {
      softShadow(q, 1.8, 1.2); q.fillStyle = '#3b2a26'; q.beginPath(); q.moveTo(-13, -4); q.bezierCurveTo(-11, -11, 11, -11, 13, -4); q.bezierCurveTo(14, 4, 5, 9, 0, 9); q.bezierCurveTo(-5, 9, -14, 4, -13, -4); q.fill(); noShadow(q);
      q.fillStyle = 'rgba(255,255,255,.7)'; q.beginPath(); q.ellipse(-4.5, -5, 4.2, 1.8, -0.15, 0, TAU); q.fill();
      q.fillStyle = 'rgba(80,45,30,.6)'; for (const s of [-1, 1]) for (const [x, y] of [[18, 10], [24, 14], [17, 17]]) { q.beginPath(); q.arc(s * x, y, 1.2, 0, TAU); q.fill(); }
    })));
    if (f.open > 0.15) on(c, f, f.mouth, (g) => { const k = clamp((f.open - 0.15) * 2.4, 0, 1); g.scale(k, k); g.rotate(Math.sin(env.t * 9) * 0.06); stamp(g, sprite('pu-bone', [-38, -18, 76, 40], (q) => {
      const shape = () => { q.beginPath(); for (const s of [-1, 1]) for (const y of [-5.5, 5.5]) { q.moveTo(s * 25 + 7.5, y); q.arc(s * 25, y, 7.5, 0, TAU); } q.rect(-25, -5.5, 50, 11); };
      softShadow(q, 2, 1.5, 0.35); q.fillStyle = '#d99d52'; shape(); q.fill(); noShadow(q); q.save(); q.translate(0, -1.6); q.scale(0.93, 0.8); q.fillStyle = '#efc27f'; shape(); q.fill(); q.restore();
      q.fillStyle = 'rgba(150,88,30,.6)'; for (const x of [-12, 0, 12]) { q.beginPath(); q.arc(x, 0, 1.3, 0, TAU); q.fill(); }
    })); });
  },
};

const cat = {
  id: 'cat', face: true, demo: { fishAt: 0.95 },
  draw(c, f, env) {
    const m = f.mem; const t = env.t; const twitch = Math.sin(t * 1.3) > 0.95 ? Math.sin(t * 46) * 0.07 : 0;
    if (env.dt > 0) { if (f.open > 0.35 && !m.wide && t - (m.fishAt ?? -9) > 1.35) m.fishAt = t; m.wide = f.open > 0.2; }
    on(c, f, f.top, (g) => {
      for (const s of [-1, 1]) {
        g.save(); g.translate(s * 35 + Math.sin(f.yaw) * 12, 0); g.scale(s, 1); g.rotate(0.16 + f.open * 0.12 + (s > 0 ? twitch : -twitch));
        stamp(g, sprite('ca-ear', [-30, -58, 62, 74], (q) => {
          softShadow(q, 3, 2, 0.3); q.fillStyle = '#6f6361'; q.beginPath(); q.moveTo(-23, 6); q.bezierCurveTo(-22, -20, -8, -42, 4, -51); q.bezierCurveTo(17, -40, 27, -14, 25, 8); q.bezierCurveTo(8, -2, -10, -2, -23, 6); q.fill(); noShadow(q);
          q.fillStyle = '#4f4544'; q.beginPath(); q.moveTo(4, -51); q.bezierCurveTo(17, -40, 27, -14, 25, 8); q.lineTo(17, 3); q.bezierCurveTo(17, -16, 11, -36, 4, -51); q.fill();
          q.fillStyle = '#f0aca1'; q.beginPath(); q.moveTo(-13, 1); q.bezierCurveTo(-12, -14, -4, -29, 3, -36); q.bezierCurveTo(10, -26, 15, -10, 15, 2); q.bezierCurveTo(6, -3, -5, -3, -13, 1); q.fill();
          q.strokeStyle = '#fff5e6'; q.lineWidth = 1.5; for (const [x, a] of [[-8, -9], [-4, -13], [0, -12]]) { q.beginPath(); q.moveTo(x, 0); q.quadraticCurveTo(x + 2, a, x + 8, a - 5); q.stroke(); }
        })); g.restore();
      }
      g.globalCompositeOperation = 'multiply'; stamp(g, sprite('ca-tabby', [-30, 0, 60, 34], (q) => { q.strokeStyle = 'rgba(96,78,74,.55)'; q.lineCap = 'round'; for (const [x, l, w] of [[-15, 15, 4.2], [0, 22, 5], [15, 15, 4.2]]) { q.lineWidth = w; q.beginPath(); q.moveTo(x, 5); q.quadraticCurveTo(x * 0.8, 5 + l * 0.6, x * 0.45, 5 + l); q.stroke(); } }));
    });
    on(c, f, f.nose, (g) => {
      stamp(g, sprite('ca-nose', [-10, -9, 20, 20], (q) => { softShadow(q, 1.4, 0.9); q.fillStyle = '#e2857f'; q.beginPath(); q.moveTo(-7.5, -4); q.quadraticCurveTo(0, -7.5, 7.5, -4); q.bezierCurveTo(7, 1, 2, 5, 0, 5); q.bezierCurveTo(-2, 5, -7, 1, -7.5, -4); q.fill(); noShadow(q); q.fillStyle = 'rgba(255,255,255,.6)'; q.beginPath(); q.ellipse(-2.6, -3.2, 2.4, 1.1, -0.2, 0, TAU); q.fill(); }));
      const w = Math.sin(t * 2.2) * 0.04; for (const s of [-1, 1]) { g.save(); g.translate(s * 17 - Math.sin(f.yaw) * 5, 9); g.scale(s, 1); g.rotate(w * s); stamp(g, sprite('ca-whisk', [-4, -16, 50, 36], (q) => { q.shadowColor = 'rgba(50,30,20,.45)'; q.shadowBlur = 5; q.strokeStyle = '#fffaf0'; q.lineCap = 'round'; q.lineWidth = 1.3; for (const [y0, y1, l] of [[-3, -10, 40], [1, 1, 44], [5, 12, 39]]) { q.beginPath(); q.moveTo(0, y0); q.quadraticCurveTo(l * 0.5, (y0 + y1) / 2 - 3.5, l, y1); q.stroke(); } })); g.restore(); }
    });
    const a = (t - (m.fishAt ?? -9)) / 1.25;
    if (a > 0 && a < 1) on(c, f, f.top, (g) => {
      const x = lerp(-105, 105, a); const y = 26 - Math.sin(a * Math.PI) * 88; g.translate(x, y); g.rotate(Math.atan2(-Math.cos(a * Math.PI) * 88 * Math.PI, 210)); g.scale(1.25, 1.25);
      g.save(); g.translate(-17, 0); g.scale(1, 1 - 0.45 * Math.abs(Math.sin(t * 13))); stamp(g, sprite('ca-tail', [-20, -14, 24, 30], (q) => { softShadow(q, 1.6, 1); q.fillStyle = '#e07b2f'; q.beginPath(); q.moveTo(2, 0); q.quadraticCurveTo(-6, -11, -15, -11); q.quadraticCurveTo(-10, 0, -15, 11); q.quadraticCurveTo(-6, 11, 2, 0); q.fill(); })); g.restore();
      stamp(g, sprite('ca-fish', [-24, -16, 52, 34], (q) => { softShadow(q, 2, 1.4); q.fillStyle = '#f29a45'; q.beginPath(); q.moveTo(-19, 0); q.bezierCurveTo(-8, -14, 14, -13, 23, 0); q.bezierCurveTo(14, 13, -8, 14, -19, 0); q.fill(); noShadow(q); q.fillStyle = '#ffd39a'; q.beginPath(); q.moveTo(-15, 2.5); q.bezierCurveTo(-4, 11, 12, 10, 21, 1.5); q.bezierCurveTo(10, 6, -4, 6, -15, 2.5); q.fill(); q.strokeStyle = 'rgba(150,70,15,.45)'; q.lineWidth = 1.2; for (const x of [-8, -1, 6]) { q.beginPath(); q.arc(x - 4, -1, 5.5, -0.9, 0.9); q.stroke(); } q.fillStyle = '#33231c'; q.beginPath(); q.arc(15, -2.4, 1.9, 0, TAU); q.fill(); q.fillStyle = '#fff'; q.beginPath(); q.arc(15.6, -3, 0.7, 0, TAU); q.fill(); }));
    });
  },
};

const bunny = {
  id: 'bunny', face: true, view: { low: true }, demo: { bites: 1 },
  draw(c, f, env) {
    const m = f.mem; const t = env.t; m.lag = lerp(m.lag ?? f.angle, f.angle, 0.12); const d = f.angle - m.lag; m.bites ??= 0;
    if (env.dt > 0) { if (m.chew && f.open < 0.1) { m.chew = false; m.bites++; m.bit = t; } else if (f.open > 0.3) m.chew = true; if (m.bites >= 5 && t - m.bit > 1.1) { m.bites = 0; m.fresh = t; } }
    c.save(); behindFace(c, f, 0.96);
    on(c, f, f.top, (g) => {
      const ear = (key, h) => sprite(key, [-20, -h - 10, 40, h + 24], (q) => {
        softShadow(q, 3, 2, 0.28); q.fillStyle = '#fbf2e4'; q.beginPath(); q.moveTo(-12, 10); q.bezierCurveTo(-19, -h * 0.4, -12, -h, 0, -h); q.bezierCurveTo(12, -h, 19, -h * 0.4, 12, 10); q.fill(); noShadow(q);
        q.fillStyle = '#f3b5a8'; q.beginPath(); q.moveTo(-5.5, 6); q.bezierCurveTo(-10, -h * 0.4, -6, -h * 0.86, 0, -h * 0.88); q.bezierCurveTo(6, -h * 0.86, 10, -h * 0.4, 5.5, 6); q.fill();
        q.fillStyle = 'rgba(180,140,110,.18)'; q.beginPath(); q.moveTo(12, 10); q.bezierCurveTo(19, -h * 0.4, 12, -h, 0, -h); q.bezierCurveTo(9, -h * 0.8, 11, -h * 0.4, 7, 10); q.fill();
      });
      g.translate(Math.sin(f.yaw) * 10, 4);
      g.save(); g.translate(-21, 0); g.rotate(-0.13 - d * 1.6 + Math.sin(t * 1.4) * 0.025 - f.open * 0.05); stamp(g, ear('bu-ear', 88)); g.restore();
      // the right ear folds over half way
      g.save(); g.translate(21, 0); g.rotate(0.12 - d * 1.6 + f.open * 0.05); stamp(g, sprite('bu-low', [-20, -56, 40, 72], (q) => { softShadow(q, 3, 2, 0.28); q.fillStyle = '#fbf2e4'; q.beginPath(); q.moveTo(-12, 10); q.bezierCurveTo(-17, -20, -16, -40, -13, -50); q.lineTo(13, -50); q.bezierCurveTo(16, -40, 17, -20, 12, 10); q.fill(); noShadow(q); q.fillStyle = '#f3b5a8'; q.beginPath(); q.moveTo(-5.5, 6); q.bezierCurveTo(-9, -20, -8, -40, -7, -48); q.lineTo(7, -48); q.bezierCurveTo(8, -40, 9, -20, 5.5, 6); q.fill(); }));
      g.translate(0, -49); g.rotate(2.35 + d * 2.4 + Math.sin(t * 1.9) * 0.05); stamp(g, sprite('bu-fold', [-20, -54, 40, 68], (q) => { softShadow(q, 3, -2, 0.3); q.fillStyle = '#f6ead8'; q.beginPath(); q.moveTo(-13, 4); q.bezierCurveTo(-15, -22, -10, -46, 0, -46); q.bezierCurveTo(10, -46, 15, -22, 13, 4); q.quadraticCurveTo(0, 12, -13, 4); q.fill(); })); g.restore();
    });
    c.restore();
    blush(c, f, 'rgba(240,130,115,.3)');
    on(c, f, f.nose, (g) => { g.translate(0, Math.sin(t * 11) * (Math.sin(t * 0.8) > 0.4 ? 0.7 : 0)); stamp(g, sprite('bu-nose', [-10, -9, 20, 20], (q) => { softShadow(q, 1.4, 0.9); q.fillStyle = '#ea958c'; q.beginPath(); q.ellipse(0, -1, 7.2, 5, 0, 0, TAU); q.fill(); noShadow(q); q.fillStyle = 'rgba(255,255,255,.65)'; q.beginPath(); q.ellipse(-2.4, -2.8, 2.4, 1.1, -0.2, 0, TAU); q.fill(); })); });
    if (m.bites < 5) on(c, f, f.mouth, (g) => {
      const k = clamp((t - (m.fresh ?? -9)) * 4, 0, 1); g.translate(4, 2); g.rotate(0.42 + Math.sin(t * 8) * 0.03 * f.open); g.scale(k, k);
      g.beginPath(); g.rect(0, -40, 130, 80); g.clip(); g.translate(-6 - m.bites * 8, 0);
      stamp(g, sprite('bu-carrot', [-4, -28, 96, 56], (q) => {
        softShadow(q, 1.8, 1.2); for (const [a, l] of [[-0.5, 26], [-0.12, 32], [0.3, 27]]) leaf(q, 52, 0, l, 5, a, '#5d9e4b', '#3f7d36');
        softShadow(q, 2, 1.6, 0.32); q.fillStyle = '#ec7f2e'; q.beginPath(); q.moveTo(0, 1); q.bezierCurveTo(16, -7, 40, -12, 52, -9); q.bezierCurveTo(58, -5, 58, 6, 52, 10); q.bezierCurveTo(40, 13, 16, 9, 0, 1); q.fill(); noShadow(q);
        q.fillStyle = 'rgba(255,215,150,.45)'; q.beginPath(); q.ellipse(34, -5, 17, 2.4, -0.06, 0, TAU); q.fill(); q.strokeStyle = 'rgba(150,60,10,.5)'; q.lineWidth = 1.2; for (const [x, a, b] of [[14, 0, 4], [24, -4, 1], [33, 3, 9], [43, -5, 1]]) { q.beginPath(); q.moveTo(x, a); q.lineTo(x + 1, b); q.stroke(); }
      }));
    });
  },
};

// ==================== flowers and outdoors ====================
const WINGS = [['#e2603f', '#f6b65a', '#5a2417'], ['#2f8f9d', '#9fd6cf', '#143f45'], ['#e8a62f', '#fbe3a0', '#6b4310']];
function flutterby(g, k, flap) {
  const [a, b, ink] = WINGS[k]; const s = 0.18 + 0.82 * Math.abs(flap);
  for (const side of [-1, 1]) { g.save(); g.scale(side * s, 1); stamp(g, sprite(`by-${k}`, [-2, -24, 32, 46], (q) => {
    softShadow(q, 2, 1.4, 0.28); q.fillStyle = ink; q.beginPath(); q.moveTo(0, 0); q.bezierCurveTo(4, -18, 20, -25, 27, -18); q.bezierCurveTo(30, -8, 18, 1, 9, 2); q.bezierCurveTo(20, 3, 23, 12, 16, 18); q.bezierCurveTo(8, 20, 2, 10, 0, 2); q.fill(); noShadow(q);
    q.fillStyle = a; q.beginPath(); q.moveTo(2, -2); q.bezierCurveTo(6, -16, 18, -21, 24, -16.5); q.bezierCurveTo(26, -9, 16, -1.5, 2, -2); q.fill(); q.beginPath(); q.moveTo(2, 2.6); q.bezierCurveTo(14, 3, 20, 11, 14.5, 16); q.bezierCurveTo(8, 17, 4, 9, 2, 2.6); q.fill();
    q.fillStyle = b; for (const [x, y, r, w] of [[17, -13, 3.6, 2.6], [10, -8, 2.4, 1.7], [12, 10, 2.5, 3]]) { q.beginPath(); q.ellipse(x, y, r, w, -0.7, 0, TAU); q.fill(); }
  })); g.restore(); }
  stamp(g, sprite(`by-b${k}`, [-6, -18, 12, 32], (q) => { q.fillStyle = q.strokeStyle = ink; q.beginPath(); q.ellipse(0, 0, 1.7, 9, 0, 0, TAU); q.fill(); q.beginPath(); q.arc(0, -9, 2.2, 0, TAU); q.fill(); q.lineWidth = 0.7; for (const e of [-1, 1]) { q.beginPath(); q.moveTo(0, -10); q.quadraticCurveTo(e * 1.5, -14, e * 4, -16); q.stroke(); } }));
}
const butterfly = {
  id: 'butterfly', face: true, view: { wide: true },
  draw(c, f, env) {
    const t = env.t; const all = [0, 1, 2, 3, 4].map((i) => { const a = t * (0.55 + i * 0.03) + (i / 5) * TAU; return { i, z: Math.cos(a), x: Math.sin(a) * (72 + (i % 2) * 10), y: Math.sin(t * 1.1 + i * 2) * 13 + [-26, 6, -50, 22, -8][i], turn: Math.cos(a) * 0.4 }; });
    const put = (g, b) => { g.save(); g.translate(b.x, b.y); g.rotate(b.turn + Math.sin(t * 2 + b.i) * 0.15); const s = lerp(0.72, 1.12, (b.z + 1) / 2); g.scale(s, s); flutterby(g, b.i % 3, Math.cos(t * 11 + b.i * 1.7)); g.restore(); };
    const p = f.at(f.top, 0, 24);
    c.save(); behindHead(c, f); on(c, f, p, (g) => all.filter((b) => b.z < 0).forEach((b) => put(g, b)), f.angle * 0.5); c.restore();
    on(c, f, p, (g) => all.filter((b) => b.z >= 0).sort((a, b) => a.z - b.z).forEach((b) => put(g, b)), f.angle * 0.5);
    // one has settled in your hair
    on(c, f, f.top, (g) => { g.translate(-27 + Math.sin(f.yaw) * 14, -6); g.rotate(-0.5); g.scale(1.15, 1.15); flutterby(g, 1, 0.55 + 0.45 * Math.sin(t * 1.6)); });
  },
};

// ==================== dress up ====================
const shades = {
  id: 'shades', face: true,
  draw(c, f, env) {
    const m = f.mem; m.born ??= env.t; const age = env.t - m.born; const fall = bounce(age / 0.75); const gap = 28; const sq = Math.cos(f.yaw); const far = f.yaw;
    on(c, f, f.at(f.eye, Math.sin(f.yaw) * 4, 3 - (1 - fall) * 170), (g) => {
      g.rotate((1 - fall) * 0.5); g.strokeStyle = '#a5301f'; g.lineCap = 'round'; g.lineWidth = 4.6;
      for (const s of [-1, 1]) { const x0 = s * (gap + 21) * sq; const x1 = s * 50 - Math.sin(far) * 34; if (s * (x1 - x0) > 0) { g.beginPath(); g.moveTo(x0, -9); g.lineTo(x1, -6); g.stroke(); } }
      g.scale(sq, 1);
      for (const s of [-1, 1]) { g.save(); g.translate(s * gap, 0); g.scale(s * (1 - s * far * 0.12), 1); stamp(g, sprite(`sh-${s}`, [-32, -26, 64, 54], (q) => {
        const rim = (k) => { q.beginPath(); q.moveTo(-23 * k, -13 * k); q.quadraticCurveTo(0, -20 * k, 24 * k, -17 * k); q.quadraticCurveTo(29 * k, -16 * k, 27 * k, -9 * k); q.bezierCurveTo(26 * k, 8 * k, 17 * k, 18 * k, 1 * k, 18 * k); q.bezierCurveTo(-15 * k, 18 * k, -22 * k, 6 * k, -23 * k, -13 * k); q.closePath(); };
        softShadow(q, 2.6, 2.4, 0.4); q.fillStyle = '#c8452f'; rim(1); q.fill(); noShadow(q); q.strokeStyle = 'rgba(255,210,185,.6)'; q.lineWidth = 0.9; q.beginPath(); q.moveTo(-20, -13.6); q.quadraticCurveTo(0, -18.6, 24, -15.4); q.stroke();
        q.save(); q.translate(1, 0); rim(0.82); q.clip(); q.scale(s, 1); // the view in the lens: sun over water
        const gr = q.createLinearGradient(0, -16, 0, 16); gr.addColorStop(0, '#173f49'); gr.addColorStop(0.48, '#2f8f9d'); gr.addColorStop(0.5, '#f7c86a'); gr.addColorStop(0.56, '#e98b52'); gr.addColorStop(1, '#5b2b33'); q.fillStyle = gr; q.fillRect(-32, -20, 64, 40);
        q.fillStyle = '#fff0c2'; q.beginPath(); q.arc(7, 0, 5, Math.PI, TAU); q.fill(); q.fillStyle = 'rgba(255,240,190,.75)'; for (const [y, w] of [[3, 9], [6, 6.5], [9, 4]]) q.fillRect(7 - w / 2, y, w, 1.1);
        q.fillStyle = 'rgba(255,255,255,.2)'; q.beginPath(); q.moveTo(-18, -20); q.lineTo(-8, -20); q.lineTo(-18, 20); q.lineTo(-28, 20); q.fill(); q.restore();
      })); g.restore(); }
      g.strokeStyle = '#c8452f'; g.lineWidth = 5; g.beginPath(); g.moveTo(-7, -7); g.quadraticCurveTo(0, -11, 7, -7); g.stroke();
      const sp = Math.max(0, Math.sin(((age - 0.7) % 3.4) * 4)); if (age > 0.7 && (age - 0.7) % 3.4 < 0.78) { g.translate(gap + 17, -12); g.fillStyle = '#fffbe9'; glint(g, 14 * sp); }
    });
  },
};

const freckles = {
  id: 'freckles', face: true,
  draw(c, f) {
    const r = rng(311); blush(c, f, 'rgba(236,112,92,.36)');
    c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = '#a45a30';
    for (let i = 0; i < 46; i++) {
      const side = i % 2 ? f.cheekL : f.cheekR; const k = r() ** 0.85 * 1.12; const dy = (r() - 0.62) * lerp(9, 19, k); const s = lerp(0.42, 1.15, r() ** 1.6);
      const q = f.at({ x: lerp(f.nose.x, side.x, k), y: lerp(f.nose.y, side.y, k) }, 0, dy - 6 * (1 - k)); c.globalAlpha = lerp(0.3, 0.62, r()); c.beginPath(); c.arc(q.x, q.y, s * f.unit, 0, TAU); c.fill();
    }
    c.restore();
    const day = (g) => stamp(g, sprite('fr-day', [-13, -13, 26, 28], (q) => daisy(q, 10)));
    const lf = (g) => stamp(g, sprite('fr-leaf', [-3, -10, 34, 20], (q) => { softShadow(q, 1.4, 1); leaf(q, 0, 0, 25, 7, 0, '#6ea04f', '#4f8038'); }));
    ring(c, f, [{ deg: 62, z: 0, dy: 13, turn: -0.9, draw: lf }, { deg: 74, z: 0, dy: 20, turn: 1.2, draw: lf }, { deg: 60, z: 2, dy: 12, s: 1.25, draw: day }, { deg: 74, z: 1, dy: 6, s: 0.82, draw: day }, { deg: 48, z: 1, dy: 4, s: 0.7, draw: day }], { y: 6 });
  },
};

const sparkle = {
  id: 'sparkle', face: true,
  draw(c, f, env) {
    const cols = ['#ffd9a0', '#ffffff', '#9fd6cf', '#f8b9c0'];
    for (const [e, s] of [[f.eyeL, -1], [f.eyeR, 1]]) on(c, f, e, (g) => {
      [[-13, 11, 1.7], [-6, 14.4, 2.3], [2, 15.6, 3], [10, 14, 2.3], [16.5, 9.6, 1.8], [21, 3.5, 1.4]].forEach(([x, y, z], i) => { g.save(); g.translate(s * x, y); const k = z * 1.6; g.scale(k, k); stamp(g, sprite(`sp-${i % 4}`, [-1.6, -1.6, 3.2, 3.4], (q) => { q.shadowColor = 'rgba(70,30,20,.45)'; q.shadowBlur = 2; q.fillStyle = cols[i % 4]; q.beginPath(); for (let a = 0; a < 6; a++) q.lineTo(Math.cos(a * 1.047) * 1.1, Math.sin(a * 1.047) * 1.1); q.closePath(); q.fill(); noShadow(q); q.fillStyle = 'rgba(255,255,255,.75)'; q.beginPath(); q.moveTo(0, 0); q.lineTo(-1.1, 0); q.lineTo(-0.55, -0.95); q.fill(); q.fillStyle = 'rgba(90,40,30,.2)'; q.beginPath(); q.moveTo(0, 0); q.lineTo(1.1, 0); q.lineTo(0.55, 0.95); q.lineTo(-0.55, 0.95); q.fill(); }));
        const tw = Math.max(0, Math.sin(env.t * 3 + i * 1.9 + s)) ** 6; g.fillStyle = '#fff'; glint(g, 3.1 * tw); g.restore(); });
    });
    on(c, f, f.top, (g) => { const r = rng(52); for (let i = 0; i < 9; i++) { const x = lerp(-72, 72, r()); const y = lerp(-34, 0, r()) + (x / 72) ** 2 * 40; const a = Math.max(0, Math.sin(env.t * 2.2 + i * 2.1)); g.save(); g.translate(x, y); g.rotate(env.t * 0.4 + i); g.fillStyle = cols[i % 2 ? 1 : 0]; g.shadowColor = 'rgba(255,220,150,.9)'; g.shadowBlur = 8; glint(g, lerp(6, 13, r()) * a); g.restore(); } });
  },
  frame(c, env) {
    const r = rng(9); const { W, H, t } = env; c.save(); c.globalCompositeOperation = 'screen';
    for (let i = 0; i < 12; i++) { const x = r() * W; const y = r() * H; const s = lerp(0.02, 0.055, r()) * W; const p = t * lerp(0.35, 0.8, r()) + r() * 9; const a = Math.max(0, Math.sin(p)) ** 2; c.save(); c.translate(x, y); c.globalAlpha = a; const g = c.createRadialGradient(0, 0, 0, 0, 0, s); g.addColorStop(0, 'rgba(255,238,200,.55)'); g.addColorStop(1, 'rgba(255,238,200,0)'); c.fillStyle = g; c.fillRect(-s, -s, 2 * s, 2 * s); c.fillStyle = '#fff7e0'; glint(c, s * 0.8 * a); c.restore(); }
    c.restore();
  },
};

const gent = {
  id: 'gent', face: true, view: { low: true },
  draw(c, f, env) {
    on(c, f, f.top, (g) => {
      const tip = Math.max(0, Math.sin(env.t * 0.9)) ** 24; g.translate(Math.sin(f.yaw) * 5, -8 - tip * 13); g.rotate(-0.07 - tip * 0.14);
      stamp(g, sprite('ge-hat', [-84, -76, 168, 104], (q) => {
        softShadow(q, 4.5, 3.5, 0.36); q.fillStyle = '#17493f'; q.beginPath(); q.moveTo(-76, 0); q.bezierCurveTo(-78, -13, -62, -13, -52, -7); q.bezierCurveTo(-20, 0, 20, 0, 52, -7); q.bezierCurveTo(62, -13, 78, -13, 76, 0); q.bezierCurveTo(60, 20, -60, 20, -76, 0); q.fill();
        const dome = () => { q.beginPath(); q.moveTo(-53, -4); q.bezierCurveTo(-58, -48, -40, -69, 0, -69); q.bezierCurveTo(40, -69, 58, -48, 53, -4); q.bezierCurveTo(30, 8, -30, 8, -53, -4); }; softShadow(q, 3, 1.5, 0.25); q.fillStyle = '#1f6153'; dome(); q.fill(); noShadow(q); q.save(); dome(); q.clip();
        q.fillStyle = 'rgba(190,240,215,.2)'; q.beginPath(); q.ellipse(-22, -46, 15, 24, 0.45, 0, TAU); q.fill(); q.fillStyle = 'rgba(0,25,20,.22)'; q.beginPath(); q.ellipse(50, -30, 17, 48, 0, 0, TAU); q.fill();
        q.fillStyle = '#e0a63d'; q.beginPath(); q.moveTo(-60, -22); q.quadraticCurveTo(0, -7, 60, -22); q.lineTo(60, -8); q.quadraticCurveTo(0, 8, -60, -8); q.fill(); q.restore();
        q.strokeStyle = 'rgba(190,240,215,.3)'; q.lineWidth = 1.2; q.beginPath(); q.moveTo(-74, 2); q.bezierCurveTo(-58, 18, 58, 18, 74, 2); q.stroke();
      }));
    });
    const lip = { x: lerp(f.nose.x, f.P[13].x, 0.72), y: lerp(f.nose.y, f.P[13].y, 0.72) };
    on(c, f, lip, (g) => { for (const s of [-1, 1]) { g.save(); g.scale(s * (1 - s * f.yaw * 0.3), 1); g.rotate(-f.open * 0.16 - Math.max(0, Math.sin(env.t * 1.1)) ** 20 * 0.18); stamp(g, sprite('ge-tache', [-4, -20, 48, 34], (q) => {
      softShadow(q, 1.8, 1.2, 0.3); q.fillStyle = '#4a2c1e'; q.beginPath(); q.moveTo(-1, -5); q.bezierCurveTo(9, -10, 17, 2, 27, 1); q.bezierCurveTo(34, 0, 38, -7, 32, -11); q.bezierCurveTo(28, -13, 25, -9, 28, -7); q.bezierCurveTo(22, -8, 25, -18, 33, -16); q.bezierCurveTo(43, -13, 41, 5, 27, 8); q.bezierCurveTo(14, 11, 6, 8, -1, 3); q.fill(); noShadow(q);
      q.strokeStyle = 'rgba(225,170,120,.45)'; q.lineWidth = 0.9; for (const y of [-3, 0, 3]) { q.beginPath(); q.moveTo(4, y - 1); q.bezierCurveTo(12, y - 2, 18, y + 4, 28, y + 2.5); q.stroke(); }
    })); g.restore(); } });
    on(c, f, f.at(f.P[152], -Math.sin(f.yaw) * 10, 19), (g) => stamp(g, sprite('ge-bow', [-40, -22, 80, 46], (q) => {
      for (const s of [-1, 1]) { q.save(); q.scale(s, 1); softShadow(q, 2.4, 2, 0.34); q.fillStyle = '#c8452f'; q.beginPath(); q.moveTo(3, -4); q.bezierCurveTo(14, -17, 30, -18, 34, -13); q.bezierCurveTo(31, -4, 31, 4, 34, 13); q.bezierCurveTo(30, 18, 14, 17, 3, 4); q.fill(); noShadow(q); q.fillStyle = '#ffe3c2'; for (const [x, y] of [[13, -5], [13, 6], [22, 0], [22, -10], [22, 10], [29, -5], [29, 6]]) { q.beginPath(); q.arc(x, y, 1.7, 0, TAU); q.fill(); } q.restore(); }
      softShadow(q, 1.6, 1); q.fillStyle = '#a5301f'; box(q, -7, -8, 14, 16, 4); q.fill();
    })), f.angle * 0.5);
  },
};

// ==================== play ====================
const F = {
  apple(q) { q.strokeStyle = '#6d4526'; q.lineWidth = 2.4; q.beginPath(); q.moveTo(0, -12); q.quadraticCurveTo(1, -19, 5, -23); q.stroke(); q.fillStyle = '#d5402f'; q.beginPath(); q.moveTo(0, -13); q.bezierCurveTo(9, -21, 23, -14, 21, 3); q.bezierCurveTo(19, 17, 9, 23, 0, 19); q.bezierCurveTo(-9, 23, -19, 17, -21, 3); q.bezierCurveTo(-23, -14, -9, -21, 0, -13); q.fill(); noShadow(q); q.fillStyle = 'rgba(255,235,210,.5)'; q.beginPath(); q.ellipse(-11, -4, 3.6, 7, 0.3, 0, TAU); q.fill(); leaf(q, 4, -19, 15, 5, -0.35, '#6ea04f', '#4f8038'); },
  grape(q) { q.strokeStyle = '#7a5a2c'; q.lineWidth = 2.2; q.beginPath(); q.moveTo(0, -23); q.lineTo(0, -12); q.stroke(); for (const [y, xs] of [[-10, [-12, 0, 12]], [-1, [-8, 6]], [8, [-5, 7]], [16, [0]]]) for (const x of xs) { q.fillStyle = (x + y) & 1 ? '#83529d' : '#6d3f86'; q.beginPath(); q.arc(x, y, 7.4, 0, TAU); q.fill(); } noShadow(q); q.fillStyle = 'rgba(255,240,255,.5)'; for (const [x, y] of [[-14, -13], [-2, -13], [10, -13], [-10, -4], [4, -4], [-2, 13]]) { q.beginPath(); q.arc(x, y, 1.8, 0, TAU); q.fill(); } leaf(q, 1, -16, 16, 6, -0.4, '#79a83f', '#517f2a'); },
  fig(q) { q.fillStyle = '#5b3a63'; q.beginPath(); q.moveTo(0, -23); q.bezierCurveTo(5, -10, 20, -6, 19, 7); q.bezierCurveTo(18, 18, 9, 22, 0, 22); q.bezierCurveTo(-9, 22, -18, 18, -19, 7); q.bezierCurveTo(-20, -6, -5, -10, 0, -23); q.fill(); noShadow(q); q.strokeStyle = 'rgba(225,185,220,.45)'; q.lineWidth = 1.3; for (const s of [-1, -0.35, 0.35, 1]) { q.beginPath(); q.moveTo(s * 1.5, -14); q.bezierCurveTo(s * 9, -4, s * 15, 6, s * 9, 19); q.stroke(); } q.fillStyle = '#8aa65a'; q.beginPath(); q.ellipse(0, -20, 2.6, 4.6, 0, 0, TAU); q.fill(); },
  pome(q) { q.fillStyle = '#c23a37'; q.beginPath(); q.moveTo(-7, -23); q.lineTo(-3, -17); q.lineTo(0, -24); q.lineTo(3, -17); q.lineTo(7, -23); q.lineTo(6, -13); q.bezierCurveTo(24, -10, 24, 21, 0, 21); q.bezierCurveTo(-24, 21, -24, -10, -6, -13); q.closePath(); q.fill(); noShadow(q); q.fillStyle = '#ffe9cf'; q.beginPath(); q.ellipse(4, 5, 11, 9.5, -0.3, 0, TAU); q.fill(); q.fillStyle = '#dd2f45'; for (const [x, y] of [[-1, 1], [5, -1], [10, 2], [0, 7], [6, 5], [11, 8], [4, 11]]) { q.beginPath(); q.ellipse(x, y, 2.5, 3, 0.4, 0, TAU); q.fill(); } },
  orange(q) { q.fillStyle = '#ee8a2c'; q.beginPath(); q.arc(0, 2, 20, 0, TAU); q.fill(); noShadow(q); q.fillStyle = 'rgba(255,235,195,.5)'; q.beginPath(); q.ellipse(-8, -6, 4, 6.5, 0.6, 0, TAU); q.fill(); q.fillStyle = 'rgba(160,75,10,.35)'; for (const [x, y] of [[4, 0], [9, 8], [-2, 11], [12, -4], [1, 17], [-10, 8]]) { q.beginPath(); q.arc(x, y, 0.9, 0, TAU); q.fill(); } leaf(q, 0, -16, 17, 6, -0.45, '#6ea04f', '#4f8038'); leaf(q, 0, -16, 13, 5, -2.5, '#5d9e4b', '#457f38'); },
  berry(q) { q.fillStyle = '#e0403f'; q.beginPath(); q.moveTo(0, -13); q.bezierCurveTo(17, -20, 25, -5, 15, 8); q.bezierCurveTo(10, 16, 4, 22, 0, 22); q.bezierCurveTo(-4, 22, -10, 16, -15, 8); q.bezierCurveTo(-25, -5, -17, -20, 0, -13); q.fill(); noShadow(q); q.fillStyle = '#ffe2a6'; for (const [x, y] of [[-9, -5], [0, -6], [9, -5], [-5, 3], [5, 3], [0, 11], [-10, 4], [10, 4]]) { q.beginPath(); q.ellipse(x, y, 1, 1.8, 0, 0, TAU); q.fill(); } for (let i = 0; i < 5; i++) leaf(q, 0, -15, 12, 4.4, Math.PI + 0.25 + i * -0.02 + (i - 0) * 0.66, '#5d9e4b', '#457f38'); },
  pine(q) { for (const [a, l] of [[-1.57, 19], [-2.05, 17], [-1.1, 17], [-2.5, 13], [-0.65, 13]]) leaf(q, 0, -7, l, 4, a, '#4f8f45', '#376b34'); q.fillStyle = '#eda92f'; q.beginPath(); q.ellipse(0, 8, 14.5, 16.5, 0, 0, TAU); q.fill(); noShadow(q); q.save(); q.beginPath(); q.ellipse(0, 8, 14.5, 16.5, 0, 0, TAU); q.clip(); q.strokeStyle = 'rgba(150,85,15,.6)'; q.lineWidth = 1.3; for (let i = -5; i < 6; i++) { q.beginPath(); q.moveTo(i * 7 - 20, -12); q.lineTo(i * 7 + 20, 28); q.moveTo(i * 7 + 20, -12); q.lineTo(i * 7 - 20, 28); q.stroke(); } q.restore(); },
  melon(q) { q.rotate(-0.16); q.fillStyle = '#2f7d4f'; q.beginPath(); q.arc(0, -8, 25, 0, Math.PI); q.fill(); noShadow(q); q.fillStyle = '#e6f0cf'; q.beginPath(); q.arc(0, -8, 21.5, 0, Math.PI); q.fill(); q.fillStyle = '#e8504a'; q.beginPath(); q.arc(0, -8, 19.5, 0, Math.PI); q.fill(); q.fillStyle = '#3a1d1a'; for (const [x, y] of [[-11, -3], [-4, -2], [4, -2], [11, -3], [-7, 4], [0, 5], [7, 4]]) { q.beginPath(); q.ellipse(x, y, 1.1, 2, 0, 0, TAU); q.fill(); } },
};
export const FRUIT = Object.keys(F);
const fruit = (g, k, r = 0) => { g.rotate(r); stamp(g, sprite(`fr-${k}`, [-31, -31, 62, 62], (q) => { softShadow(q, 2, 1.5, 0.3); F[k](q); })); };

// a shuffled deck, so people side by side get different cards
const decks = {};
function deal(name, n) { let d = decks[name]; if (!d?.length) { d = decks[name] = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } } return d.pop(); }
const SPIN = 1.7;
function spun(m, name, n, env) {
  const s = m[name] ??= { i: 0, at: -9 };
  if (env.dt > 0 && (s.taps !== env.taps || s.taps === undefined)) { s.taps = env.taps; s.at = env.t; s.i = deal(name, n); }
  const a = clamp((env.t - s.at) / SPIN, 0, 1); const turns = Math.floor((1 - (1 - a) ** 2.4) * 17);
  return { done: a >= 1, i: a >= 1 ? s.i : (s.i + 17 * 3 + turns) % n, pop: a >= 1 ? 1 + 0.16 * Math.exp(-(env.t - s.at - SPIN) * 6) * Math.cos((env.t - s.at - SPIN) * 18) : 1 };
}
function card(c, f, env, w, h, paint, pop) {
  const p = f.at(f.top, 0, -h / 2 - 26); const u = f.unit; const k = Math.min(1, (env.W * 0.94) / (w * u)); const hw = (w / 2) * u * k; const hh = (h / 2) * u * k;
  p.x = clamp(p.x, hw + env.W * 0.02, env.W - hw - env.W * 0.02); p.y = Math.max(hh + env.H * 0.025, p.y);
  on(c, f, p, (g) => { g.scale(k * pop, k * pop); g.rotate(Math.sin(env.t * 1.6) * 0.012); paint(g); }, f.angle * 0.35);
}
const write = (g, text, x, y, size, col, max, align = 'center') => { g.font = `${size}px ${HEAD}`; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(text, x, y, max); };
function wrap(g, text, size, max) {
  g.font = `${size}px ${HEAD}`; if (g.measureText(text).width <= max) return [text];
  const bits = /\s/.test(text) ? text.split(/(?<=\s)/) : [...text]; const total = g.measureText(text).width; const n = Math.ceil(total / max); const lines = []; let cur = '';
  for (const b of bits) { if (cur && lines.length < n - 1 && g.measureText(cur + b).width > Math.max(total / n, 1) * 1.08) { lines.push(cur.trim()); cur = b; } else cur += b; } lines.push(cur.trim()); return lines;
}
const pick = {
  id: 'pick', face: true, view: { low: true, wide: true }, demo: { pick: { i: 3, at: -9 } },
  draw(c, f, env) {
    const t = env.words; const s = spun(f.mem, 'pick', FRUIT.length, env);
    card(c, f, env, 152, 66, (g) => {
      stamp(g, sprite('pi-card', [-84, -42, 168, 92], (q) => { softShadow(q, 4, 3, 0.32); q.fillStyle = '#fff6e6'; box(q, -76, -33, 152, 66, 13); q.fill(); q.beginPath(); q.moveTo(-9, 32); q.lineTo(0, 43); q.lineTo(9, 32); q.fill(); noShadow(q); q.strokeStyle = 'rgba(200,69,47,.6)'; q.lineWidth = 1.2; q.setLineDash([4, 3]); box(q, -71.5, -28.5, 143, 57, 9.5); q.stroke(); q.setLineDash([]); q.fillStyle = '#ffe0b8'; q.beginPath(); q.arc(-42, 0, 25, 0, TAU); q.fill(); }));
      g.save(); g.translate(-42, s.done ? 0 : Math.sin(env.t * 40) * 1.5); g.scale(0.86, 0.86); fruit(g, FRUIT[s.i], s.done ? Math.sin(env.t * 2) * 0.08 : 0); g.restore();
      write(g, t.pickTop, 27, -16, 10, '#8f5a45', 86); write(g, s.done ? t.fruit[s.i][0] : '？', 27, 1, 19, '#8f2817', 86); if (s.done) write(g, t.fruit[s.i][1], 27, 18, 11, '#6d4b3f', 86);
    }, s.pop);
  },
};
const ask = {
  id: 'ask', face: true, view: { low: true, wide: true }, demo: { ask: { i: 0, at: -9 } },
  draw(c, f, env) {
    const t = env.words; const s = spun(f.mem, 'ask', t.asks.length, env);
    card(c, f, env, 160, 70, (g) => {
      stamp(g, sprite('as-card', [-90, -46, 180, 100], (q) => { softShadow(q, 4, 3, 0.34); q.fillStyle = '#c8452f'; box(q, -80, -35, 160, 70, 18); q.fill(); q.beginPath(); q.moveTo(-26, 33); q.quadraticCurveTo(-22, 44, -34, 48); q.quadraticCurveTo(-14, 47, -8, 33); q.fill(); noShadow(q); q.strokeStyle = 'rgba(255,226,194,.55)'; q.lineWidth = 1.2; box(q, -75, -30, 150, 60, 14); q.stroke(); q.fillStyle = '#ffd9a0'; box(q, -25, -43, 50, 17, 8.5); q.fill(); }));
      write(g, t.askTop, 0, -34, 10.5, '#8f2817', 46);
      if (!s.done) { g.globalAlpha = 0.75; } const lines = wrap(g, t.asks[s.i], 15.5, 134); lines.forEach((l, i) => write(g, l, 0, 4 + (i - (lines.length - 1) / 2) * 20, 15.5, '#fff6e6', 142)); g.globalAlpha = 1;
    }, s.pop);
  },
};

let game = null; const ROUND = 20;
const catcher = {
  id: 'catch', face: true, demo: {},
  reset() { game = null; },
  thumb(c, size, resting) { const f = resting(size / 2, size * 0.7, size / 38, { open: 1 }); paper(c, f); [['apple', 0.5, 0.17, 0.3], ['grape', 0.17, 0.32, -0.3], ['orange', 0.85, 0.4, 0.4]].forEach(([k, x, y, r]) => { c.save(); c.translate(x * size, y * size); c.scale(size / 170, size / 170); fruit(c, k, r); c.restore(); }); },
  frame(c, env) {
    const { W, H, dt, faces } = env; const S = Math.min(W, H); const G = game ??= { t: 0, next: 0.2, score: 0, items: [], pops: [], taps: env.taps, best: 0 }; const X = (x) => (env.flip ? W - x : x);
    if (dt > 0) {
      if (G.over && env.taps !== G.taps && G.t > ROUND + 0.8) { game = { ...G, t: 0, next: 0.2, score: 0, items: [], pops: [], over: false, taps: env.taps }; return; }
      if (!G.over) G.taps = env.taps;
      if (faces.length || G.over) G.t += dt; // waits while nobody is in view
      if (!G.over && faces.length && G.t > G.next) { const k = G.t / ROUND; G.next = G.t + lerp(0.85, 0.42, k); G.items.push({ x: lerp(0.14, 0.86, Math.random()), y: -0.08, v: lerp(0.3, 0.46, k) * lerp(0.85, 1.15, Math.random()), k: FRUIT[Math.floor(Math.random() * FRUIT.length)], r: Math.random() * 6, w: lerp(-2, 2, Math.random()) }); }
      for (const o of G.items) { if (faces.length || G.over) { o.y += o.v * dt; o.r += o.w * dt; } for (const f of faces) if (!o.eaten && !G.over && f.open > 0.18 && Math.hypot(o.x * W - f.mouth.x, o.y * H - f.mouth.y) < f.unit * 17 + S * 0.05) { o.eaten = true; G.score++; G.pops.push({ x: f.mouth.x / W, y: f.mouth.y / H, t: G.t }); } }
      G.items = G.items.filter((o) => !o.eaten && o.y < 1.1); G.pops = G.pops.filter((p) => G.t - p.t < 0.8);
      if (!G.over && G.t >= ROUND) { G.over = true; G.best = Math.max(G.best, G.score); }
    }
    for (const o of G.items) { c.save(); c.translate(X(o.x * W), o.y * H); const s = S * 0.0034; c.scale(s, s); fruit(c, o.k, o.r); c.restore(); }
    const t = env.words;
    for (const p of G.pops) { const a = (G.t - p.t) / 0.8; c.save(); c.globalAlpha = 1 - a * a; c.lineWidth = S * 0.012; c.strokeStyle = '#8f2817'; c.lineJoin = 'round'; c.font = `${S * 0.08}px ${HEAD}`; c.textAlign = 'center'; c.strokeText('+1', X(p.x * W), p.y * H - S * (0.09 + a * 0.12)); c.fillStyle = '#fff6e6'; c.fillText('+1', X(p.x * W), p.y * H - S * (0.09 + a * 0.12)); c.restore(); }
    c.save(); c.translate(W / 2, H * 0.115 + S * 0.05); const u = S / 330; c.scale(u, u);
    if (G.over) {
      const k = bounce((G.t - ROUND) / 0.6); c.translate(0, 24 - (1 - k) * 60); stamp(c, sprite('ct-end', [-118, -50, 236, 112], (q) => { softShadow(q, 5, 4, 0.34); q.fillStyle = '#fff6e6'; box(q, -108, -42, 216, 88, 18); q.fill(); noShadow(q); q.strokeStyle = 'rgba(200,69,47,.6)'; q.lineWidth = 1.5; q.setLineDash([5, 4]); box(q, -102, -36, 204, 76, 13); q.stroke(); q.setLineDash([]); }));
      write(c, t.catchEnd.replace('{n}', G.score), 0, -8, 27, '#8f2817', 190); write(c, t.catchAgain, 0, 21, 13.5, '#6d4b3f', 190);
    } else {
      stamp(c, sprite('ct-pill', [-72, -26, 144, 56], (q) => { softShadow(q, 3.5, 2.5, 0.32); q.fillStyle = '#fff6e6'; box(q, -64, -20, 128, 40, 20); q.fill(); }));
      c.save(); c.translate(-41, 0); c.scale(0.56, 0.56); fruit(c, 'apple'); c.restore(); write(c, String(G.score), -4, 1, 24, '#8f2817', 40);
      const left = Math.max(0, 1 - G.t / ROUND); c.translate(42, 0); c.lineWidth = 5; c.strokeStyle = '#ecd9bd'; c.beginPath(); c.arc(0, 0, 11.5, 0, TAU); c.stroke(); c.strokeStyle = '#1f7a6c'; c.beginPath(); c.arc(0, 0, 11.5, -Math.PI / 2, -Math.PI / 2 + TAU * left); c.stroke();
    }
    c.restore();
  },
};

// ==================== new surroundings ====================
const plates = new Map(); // still scenery, painted once for each picture size
function plate(key, env, paint) {
  const w = Math.round(env.W * env.px); const h = Math.round(env.H * env.px); const id = `${key}${w}x${h}`; let p = plates.get(id);
  if (!p) { if (plates.size > 3) plates.clear(); p = canvas(w, h); const q = p.getContext('2d'); q.scale(env.px, env.px); paint(q, env.W, env.H); plates.set(id, p); } return p;
}
function cutout(c, env, scene) {
  const mask = env.mask?.(); if (!mask) { env.drawSrc(c); return; }
  const { W, H } = env; scene(c); const l = env.layer(); l.clearRect(0, 0, W, H); env.drawSrc(l); l.save(); l.globalCompositeOperation = 'destination-in'; l.imageSmoothingQuality = 'high'; if (env.flip) { l.translate(W, 0); l.scale(-1, 1); } l.drawImage(mask, 0, 0, W, H); l.restore(); c.drawImage(l.canvas, 0, 0, W, H);
}
const hill = (q, W, H, y, amp, n, ph, col) => { q.fillStyle = col; q.beginPath(); q.moveTo(0, H); for (let x = 0; x <= 40; x++) q.lineTo((x / 40) * W, y * H - Math.sin((x / 40) * n + ph) * amp * H); q.lineTo(W, H); q.fill(); };
function ewe(q, x, y, s, flip) { q.save(); q.translate(x, y); q.scale(flip ? -s : s, s); q.strokeStyle = '#5a4038'; q.lineWidth = 2; for (const k of [-6, -2, 5, 9]) { q.beginPath(); q.moveTo(k, 6); q.lineTo(k, 14); q.stroke(); } q.fillStyle = '#fffaf0'; q.beginPath(); for (const [a, b, r] of [[-8, 0, 7], [-2, -5, 7.5], [6, -4, 7], [10, 2, 6.5], [2, 3, 8], [-5, 4, 6]]) { q.moveTo(a + r, b); q.arc(a, b, r, 0, TAU); } q.fill(); q.fillStyle = '#5a4038'; q.beginPath(); q.ellipse(-17, 3, 4.4, 5.6, 0.5, 0, TAU); q.fill(); q.beginPath(); q.ellipse(-12.5, -1, 3.6, 1.6, 0.4, 0, TAU); q.fill(); q.restore(); }
const meadowPlate = (q, W, H) => {
  const S = Math.min(W, H); const g = q.createLinearGradient(0, 0, 0, H * 0.62); g.addColorStop(0, '#8fcbd8'); g.addColorStop(1, '#fdf1d2'); q.fillStyle = g; q.fillRect(0, 0, W, H); q.fillStyle = '#ffe08a'; q.beginPath(); q.arc(W * 0.8, H * 0.15, S * 0.085, 0, TAU); q.fill(); q.fillStyle = 'rgba(255,240,190,.35)'; q.beginPath(); q.arc(W * 0.8, H * 0.15, S * 0.13, 0, TAU); q.fill();
  hill(q, W, H, 0.47, 0.035, 5, 0.4, '#a9cfb0'); hill(q, W, H, 0.55, 0.035, 4, 2.6, '#8dbd7b'); hill(q, W, H, 0.66, 0.045, 3.4, 5, '#6fa851');
  // quiet water between the hills
  q.fillStyle = '#9ed3da'; q.beginPath(); q.moveTo(W * 0.02, H * 0.73); q.bezierCurveTo(W * 0.25, H * 0.695, W * 0.3, H * 0.76, W * 0.12, H * 0.8); q.bezierCurveTo(-W * 0.05, H * 0.84, W * 0.1, H * 0.9, W * 0.3, H); q.lineTo(0, H); q.lineTo(0, H * 0.73); q.fill(); hill(q, W, H, 0.9, 0.02, 4, 1, '#5b9443');
  for (const [x, y, s, r] of [[0.12, 0.575, 0.62, 0], [0.24, 0.6, 0.78, 1], [0.85, 0.6, 0.86, 0], [0.7, 0.565, 0.6, 1]]) ewe(q, x * W, y * H, s * S * 0.0035, r);
};
const drifting = (c, env, col = 1) => { for (const [y, s, v, p] of [[0.1, 1, 0.012, 0.1], [0.2, 0.7, 0.018, 0.62], [0.3, 0.5, 0.01, 0.35]]) { const S = Math.min(env.W, env.H); const x = ((p + env.t * v) % 1.3) - 0.15; c.save(); c.globalAlpha = col; c.translate(x * env.W, y * env.H); c.scale(s * S * 0.004, s * S * 0.004); stamp(c, sprite('mo-cloud', [-46, -30, 92, 60], cloud)); c.restore(); } };
function grass(c, env, key, cols, extra) {
  const { W, H, t } = env; const r = rng(17); const S = Math.min(W, H); const n = Math.round(26 * (W / S));
  for (let i = 0; i <= n; i++) { const x = (i / n) * W; const h = S * lerp(0.05, 0.13, r()); const b = Math.sin(t * 1.3 + i * 0.7) * S * 0.008 + (r() - 0.5) * S * 0.05; c.fillStyle = cols[i % cols.length]; c.beginPath(); c.moveTo(x - S * 0.012, H); c.quadraticCurveTo(x, H - h * 0.6, x + b, H - h); c.quadraticCurveTo(x + S * 0.012, H - h * 0.5, x + S * 0.016, H); c.fill(); if (i % 4 === 1) { c.save(); c.translate(x + b, H - h * 1.02); const k = S * 0.0032 * lerp(0.7, 1.1, r()); c.scale(k, k); extra(c, i); c.restore(); } }
}
const meadow = {
  id: 'meadow', cut: true,
  base(c, env) { cutout(c, env, (g) => { g.drawImage(plate('meadow', env, meadowPlate), 0, 0, env.W, env.H); drifting(g, env, 0.95); }); },
  frame(c, env) { grass(c, env, 'g', ['#4f8a3c', '#6fa851', '#3b7a45'], (g, i) => stamp(g, sprite(`me-day${i % 3}`, [-13, -13, 26, 28], (q) => daisy(q, 10, ['#fffaf0', '#f8b9a0', '#ffe39a'][i % 3])))); },
};
const shorePlate = (q, W, H) => {
  const S = Math.min(W, H); const g = q.createLinearGradient(0, 0, 0, H * 0.5); g.addColorStop(0, '#f08a5d'); g.addColorStop(0.6, '#f9c27c'); g.addColorStop(1, '#ffe9bd'); q.fillStyle = g; q.fillRect(0, 0, W, H);
  q.fillStyle = 'rgba(255,246,214,.4)'; q.beginPath(); q.arc(W * 0.27, H * 0.47, S * 0.2, 0, TAU); q.fill(); q.fillStyle = '#fff3cc'; q.beginPath(); q.arc(W * 0.27, H * 0.47, S * 0.125, 0, TAU); q.fill();
  hill(q, W, H, 0.475, 0.018, 7, 1.5, '#c9805f'); q.fillStyle = '#2f7f88'; q.fillRect(0, H * 0.5, W, H); ['#3b8f95', '#2f7f88', '#286f79', '#215f6a', '#1a4f5a'].forEach((col, i) => hill(q, W, H, 0.515 + i * 0.085, 0.004 + i * 0.0015, 22 - i * 3, i * 1.7, col));
};
const shore = {
  id: 'shore', cut: true,
  base(c, env) {
    cutout(c, env, (g) => {
      const { W, H, t } = env; const S = Math.min(W, H); g.drawImage(plate('shore', env, shorePlate), 0, 0, W, H);
      const r = rng(61); g.fillStyle = '#ffe7b0'; for (let i = 0; i < 26; i++) { const k = r(); const y = lerp(0.512, 0.8, k * k); const a = Math.abs(Math.sin(t * lerp(0.8, 1.9, r()) + i)); g.globalAlpha = a * lerp(0.85, 0.35, k); const w = S * lerp(0.03, 0.11, r()) * (0.5 + 0.5 * a); g.fillRect(W * 0.27 + (r() - 0.5) * S * lerp(0.2, 0.5, k) - w / 2, y * H, w, S * 0.005); } g.globalAlpha = 1;
      g.save(); g.translate(W * (0.76 + Math.sin(t * 0.12) * 0.03), H * 0.565 + Math.sin(t * 1.1) * S * 0.004); g.rotate(Math.sin(t * 0.9) * 0.03); g.scale(S * 0.0042, S * 0.0042);
      stamp(g, sprite('so-boat', [-34, -62, 72, 84], (q) => { q.fillStyle = 'rgba(15,60,70,.35)'; q.beginPath(); q.ellipse(0, 12, 28, 3.4, 0, 0, TAU); q.fill(); softShadow(q, 2, 1.4, 0.25); q.fillStyle = '#7a4226'; q.beginPath(); q.moveTo(-28, -3); q.quadraticCurveTo(0, 5, 29, -6); q.quadraticCurveTo(22, 12, 8, 12); q.lineTo(-12, 12); q.quadraticCurveTo(-24, 11, -28, -3); q.fill(); noShadow(q); q.strokeStyle = '#a8653c'; q.lineWidth = 1.6; q.beginPath(); q.moveTo(-26, 1); q.quadraticCurveTo(0, 9, 26, -1); q.stroke(); q.strokeStyle = '#5b3019'; q.lineWidth = 2; q.beginPath(); q.moveTo(2, 2); q.lineTo(1, -56); q.stroke(); q.fillStyle = '#fff3dc'; q.beginPath(); q.moveTo(3, -54); q.bezierCurveTo(24, -40, 27, -20, 24, -9); q.quadraticCurveTo(12, -5, 4, -7); q.fill(); q.fillStyle = 'rgba(200,120,70,.3)'; q.beginPath(); q.moveTo(3, -54); q.bezierCurveTo(24, -40, 27, -20, 24, -9); q.quadraticCurveTo(20, -30, 3, -54); q.fill(); })); g.restore();
    });
  },
  frame(c, env) { grass(c, env, 's', ['#1c4a3f', '#2a6350', '#143b38'], (g) => stamp(g, sprite('so-reed', [-7, -22, 14, 42], (q) => { q.fillStyle = '#8a5330'; q.beginPath(); q.ellipse(0, -2, 4, 13, 0, 0, TAU); q.fill(); q.fillStyle = 'rgba(255,215,160,.4)'; q.beginPath(); q.ellipse(-1.4, -4, 1.1, 8, 0, 0, TAU); q.fill(); }))); },
};
let small = [];
const blur = {
  id: 'blur', cut: true,
  thumb(c, size, resting) { for (const [x, y, r, col] of [[0.16, 0.2, 0.2, '#e8a07c'], [0.8, 0.16, 0.24, '#7fb5a4'], [0.9, 0.66, 0.2, '#f0c46f'], [0.1, 0.7, 0.18, '#8fa9c9'], [0.45, 0.06, 0.13, '#f3d9a8']]) { c.fillStyle = col; c.globalAlpha = 0.55; c.beginPath(); c.arc(x * size, y * size, r * size, 0, TAU); c.fill(); } c.globalAlpha = 1; paper(c, resting(size / 2, size * 0.58, size / 32)); },
  base(c, env) {
    cutout(c, env, (g) => { // shrink and stretch twice: a soft blur that every phone can do
      const { W, H } = env; const mk = (i, k) => { const w = Math.max(8, Math.round(W / k)); const h = Math.max(8, Math.round(H / k)); let s = small[i]; if (!s || s.width !== w || s.height !== h) { s = small[i] = canvas(w, h); } return s; };
      const a = mk(0, 9); const b = mk(1, 26); const p = a.getContext('2d'); const q = b.getContext('2d'); p.save(); p.setTransform(a.width / W, 0, 0, a.height / H, 0, 0); env.drawSrc(p); p.restore(); q.imageSmoothingQuality = 'high'; q.drawImage(a, 0, 0, b.width, b.height); p.imageSmoothingQuality = 'high'; p.drawImage(b, 0, 0, a.width, a.height); g.imageSmoothingQuality = 'high'; g.drawImage(a, 0, 0, W, H);
    });
  },
};
const studioPlate = (q, W, H) => { const g = q.createRadialGradient(W / 2, H * 0.4, 0, W / 2, H * 0.45, Math.max(W, H) * 0.7); g.addColorStop(0, '#f6b892'); g.addColorStop(0.55, '#dd7f5d'); g.addColorStop(1, '#a84a35'); q.fillStyle = g; q.fillRect(0, 0, W, H); };
const mybg = {
  id: 'mybg', cut: true,
  thumb(c, size, resting) { c.save(); c.translate(size * 0.06, size * 0.06); box(c, 0, 0, size * 0.88, size * 0.66, size * 0.06); c.fillStyle = '#fffaf0'; c.fill(); box(c, size * 0.035, size * 0.035, size * 0.81, size * 0.59, size * 0.04); c.clip(); c.scale(0.88, 0.7); meadowPlate(c, size, size); c.restore(); paper(c, resting(size / 2, size * 0.68, size / 40)); c.save(); c.translate(size * 0.8, size * 0.8); c.fillStyle = '#c8452f'; c.beginPath(); c.arc(0, 0, size * 0.13, 0, TAU); c.fill(); c.strokeStyle = '#fff6e6'; c.lineWidth = size * 0.034; c.lineCap = 'round'; c.beginPath(); c.moveTo(-size * 0.06, 0); c.lineTo(size * 0.06, 0); c.moveTo(0, -size * 0.06); c.lineTo(0, size * 0.06); c.stroke(); c.restore(); },
  base(c, env) { cutout(c, env, (g) => { const b = env.bg; const { W, H } = env; if (!b) { g.drawImage(plate('studio', env, studioPlate), 0, 0, W, H); return; } const k = Math.max(W / b.width, H / b.height); g.drawImage(b, (W - b.width * k) / 2, (H - b.height * k) / 2, b.width * k, b.height * k); }); },
};
const sceneThumb = (plateFn, front) => function thumb(c, size, resting) { plateFn(c, size, size); paper(c, resting(size / 2, size * 0.6, size / 36)); front.call(this, c, { W: size, H: size, t: 1, dt: 0, px: 1 }); };
meadow.thumb = sceneThumb(meadowPlate, meadow.frame); shore.thumb = sceneThumb(shorePlate, shore.frame);

// ==================== picture styles ====================
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
function digits(c, text, x, y, h, col, align = 'left') { // seven-part numbers like an old date stamp
  const w = h * 0.5; const adv = (ch) => (/\d/.test(ch) ? w * 1.42 : w * 0.72); const total = [...text].reduce((s, ch) => s + adv(ch), 0); let at = align === 'right' ? x - total : x;
  c.save(); c.strokeStyle = c.fillStyle = col; c.lineCap = 'round'; c.lineWidth = h * 0.13;
  for (const ch of text) { c.save(); c.translate(at, y); if (SEG[ch]) { const P = { a: [0, 0, w, 0], b: [w, 0, w, h / 2], c: [w, h / 2, w, h], d: [0, h, w, h], e: [0, h / 2, 0, h], f: [0, 0, 0, h / 2], g: [0, h / 2, w, h / 2] }; const e = h * 0.07; for (const s of SEG[ch]) { const [a, b, d, g] = P[s]; const v = a === d; c.beginPath(); c.moveTo(a + (v ? 0 : e), b + (v ? e : 0)); c.lineTo(d - (v ? 0 : e), g - (v ? e : 0)); c.stroke(); } } else if (ch === ':') { for (const k of [0.3, 0.7]) { c.beginPath(); c.arc(w * 0.18, h * k, h * 0.075, 0, TAU); c.fill(); } } else if (ch === "'") { c.beginPath(); c.moveTo(w * 0.2, 0); c.lineTo(w * 0.12, h * 0.2); c.stroke(); } c.restore(); at += adv(ch); }
  c.restore();
}
const two = (n) => String(n).padStart(2, '0');
let noise = null;
function grain(c, env, alpha) {
  if (!noise) { noise = canvas(256, 256); const q = noise.getContext('2d'); const im = q.createImageData(256, 256); const r = rng(1234); for (let i = 0; i < im.data.length; i += 4) { im.data[i] = im.data[i + 1] = im.data[i + 2] = r() * 255; im.data[i + 3] = 255; } q.putImageData(im, 0, 0); }
  const k = Math.max(1, Math.min(env.W, env.H) / 420); const s = 256 * k; const r = rng(Math.floor(env.t * 12) + 7); r(); const ox = -r() * s; const oy = -r() * s; c.save(); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = alpha; for (let y = oy; y < env.H; y += s) for (let x = ox; x < env.W; x += s) c.drawImage(noise, x, y, s, s); c.restore();
}
const wash = (c, env, mode, fill) => { c.save(); c.globalCompositeOperation = mode; c.fillStyle = fill; c.fillRect(0, 0, env.W, env.H); c.restore(); };
const miniCam = (paint) => function thumb(c, size, resting) { c.fillStyle = '#b9d6c9'; c.fillRect(0, 0, size, size); paper(c, resting(size / 2, size * 0.54, size / 30)); paint.call(this, c, { W: size, H: size, t: 3.2, dt: 0, px: 1, text: '', still: true }); };

const polaroidPlate = (c, W, H, S, m, foot) => {
    c.fillStyle = '#fdfaf1'; c.beginPath(); c.rect(0, 0, W, H); c.rect(m, H - foot, W - 2 * m, -(H - foot - m)); c.fill('evenodd');
    c.strokeStyle = 'rgba(60,40,25,.28)'; c.lineWidth = S * 0.003; c.strokeRect(m, m, W - 2 * m, H - foot - m); const g = c.createLinearGradient(0, H - foot, 0, H); g.addColorStop(0, 'rgba(150,120,80,.14)'); g.addColorStop(0.18, 'rgba(150,120,80,0)'); g.addColorStop(1, 'rgba(150,120,80,.1)'); c.fillStyle = g; c.fillRect(0, H - foot, W, foot);
    c.save(); c.translate(W / 2, m * 0.75); c.rotate(-0.03); c.fillStyle = 'rgba(242,198,110,.86)'; const tw = S * 0.13; const th = m * 0.75; c.beginPath(); c.moveTo(-tw, -th); for (let i = 0; i <= 6; i++) c.lineTo(tw + (i % 2 ? -1 : 1) * S * 0.006, -th + (i / 6) * th * 2); for (let i = 6; i >= 0; i--) c.lineTo(-tw + (i % 2 ? 1 : -1) * S * 0.006, -th + (i / 6) * th * 2); c.fill(); c.restore();
};
const polaroid = {
  id: 'polaroid', caption: true, writes: true,
  frame(c, env) {
    const { W, H } = env; const S = Math.min(W, H); const m = S * 0.05; const foot = S * 0.2; wash(c, env, 'soft-light', 'rgba(255,205,140,.22)'); wash(c, env, 'screen', 'rgba(30,24,38,.3)');
    c.drawImage(plate('polaroid', env, (q) => polaroidPlate(q, W, H, S, m, foot)), 0, 0, W, H); c.save();
    if (env.text) { c.translate(W / 2, H - foot * 0.5); c.rotate(-0.012); write(c, env.text, 0, 0, S * 0.062, '#5a3226', W * 0.86); } c.restore();
  },
};
polaroid.thumb = miniCam(polaroid.frame);
const film = {
  id: 'film',
  frame(c, env) {
    const { W, H, t } = env; const S = Math.min(W, H); wash(c, env, 'soft-light', 'rgba(255,186,120,.34)'); wash(c, env, 'screen', 'rgba(26,30,40,.42)'); wash(c, env, 'saturation', 'rgba(150,120,90,.16)');
    const leak = (x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col.replace('A', a)); g.addColorStop(1, col.replace('A', 0)); wash(c, env, 'screen', g); };
    const b = 0.5 + 0.5 * Math.sin(t * 0.6); leak(W * (1.02 - 0.05 * Math.sin(t * 0.4)), H * (0.24 + 0.05 * Math.sin(t * 0.33)), S * 0.62, 'rgba(255,112,50,A)', 0.42 + 0.25 * b); leak(-W * 0.02, H * (0.78 + 0.04 * Math.cos(t * 0.37)), S * 0.46, 'rgba(255,190,80,A)', 0.24 + 0.2 * (1 - b));
    const v = c.createRadialGradient(W / 2, H / 2, S * 0.35, W / 2, H / 2, Math.hypot(W, H) * 0.56); v.addColorStop(0, 'rgba(40,20,12,0)'); v.addColorStop(1, 'rgba(40,20,12,.62)'); wash(c, env, 'multiply', v); grain(c, env, 0.4);
    // the edges of the roll
    const e = S * 0.072; c.fillStyle = '#1a1210'; c.fillRect(0, 0, e, H); c.fillRect(W - e, 0, e, H); const n = Math.round(H / (S * 0.105)); c.fillStyle = 'rgba(255,238,210,.9)'; for (let i = 0; i < n; i++) for (const x of [e * 0.27, W - e * 0.73]) { box(c, x, ((i + 0.24) / n) * H, e * 0.46, (H / n) * 0.52, e * 0.11); c.fill(); }
    if (!env.still) { const d = new Date(); c.save(); c.shadowColor = 'rgba(255,90,20,.9)'; c.shadowBlur = S * 0.014 * env.px; digits(c, `'${two(d.getFullYear() % 100)} ${two(d.getMonth() + 1)} ${two(d.getDate())}`, W - e - S * 0.045, H - S * 0.105, S * 0.045, '#ffa04d', 'right'); c.restore(); }
  },
};
film.thumb = miniCam(film.frame);
let tape = null;
const camcorder = {
  id: 'camcorder', reset() { tape = null; },
  frame(c, env) {
    const { W, H, t } = env; const S = Math.min(W, H); tape ??= t; const s = Math.max(0, t - tape); wash(c, env, 'saturation', 'rgba(110,120,140,.3)'); wash(c, env, 'soft-light', 'rgba(120,170,220,.28)'); wash(c, env, 'screen', 'rgba(16,20,34,.5)'); grain(c, env, 0.26);
    const lh = S / 130; c.fillStyle = 'rgba(8,12,20,.13)'; for (let y = 0; y < H; y += lh * 2) c.fillRect(0, y, W, lh);
    const ty = ((t * 0.11) % 1.25) * H; const g = c.createLinearGradient(0, ty - H * 0.07, 0, ty); g.addColorStop(0, 'rgba(235,245,255,0)'); g.addColorStop(1, 'rgba(235,245,255,.14)'); c.fillStyle = g; c.fillRect(0, ty - H * 0.07, W, H * 0.07);
    c.save(); c.strokeStyle = c.fillStyle = 'rgba(255,252,240,.94)'; c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = S * 0.008 * env.px; c.lineWidth = S * 0.007; const m = S * 0.065; const l = S * 0.085; const top = env.still ? m : H * 0.1;
    for (const [x, y, a, b] of [[m, top, 1, 1], [W - m, top, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]]) { c.beginPath(); c.moveTo(x + a * l, y); c.lineTo(x, y); c.lineTo(x, y + b * l); c.stroke(); }
    if (env.still) { c.fillStyle = '#ff5d45'; c.beginPath(); c.arc(m * 2.6, top * 2.4, S * 0.045, 0, TAU); c.fill(); c.restore(); return; }
    const h = S * 0.043; const x0 = m + S * 0.045; const y0 = top + S * 0.045; if (t % 1.2 < 0.75) { c.fillStyle = '#ff5d45'; c.beginPath(); c.arc(x0 + h * 0.4, y0 + h * 0.5, h * 0.42, 0, TAU); c.fill(); }
    digits(c, `${two(Math.floor(s / 60))}:${two(Math.floor(s % 60))}`, x0 + h * 1.35, y0, h, 'rgba(255,252,240,.95)');
    c.fillStyle = 'rgba(255,252,240,.95)'; c.lineWidth = S * 0.005; const bx = W - m - S * 0.135; box(c, bx, y0, S * 0.085, h, S * 0.008); c.stroke(); c.fillRect(bx + S * 0.088, y0 + h * 0.3, S * 0.008, h * 0.4); c.fillRect(bx + S * 0.009, y0 + h * 0.2, S * 0.046, h * 0.6);
    const d = new Date(); digits(c, `${d.getFullYear()}  ${two(d.getMonth() + 1)}  ${two(d.getDate())}`, x0, H - m - S * 0.045 - h, h, 'rgba(255,252,240,.95)'); digits(c, `${two(d.getHours())}:${two(d.getMinutes())}`, W - m - S * 0.04, H - m - S * 0.045 - h, h, 'rgba(255,252,240,.95)', 'right'); c.restore();
  },
};
camcorder.thumb = miniCam(camcorder.frame);

const shadeBase = (name) => (c, env) => { const cv = env.shade?.(name); if (cv) c.drawImage(cv, 0, 0, env.W, env.H); else env.drawSrc(c); };
const comic = {
  id: 'comic', face: true, shade: 'comic', base: shadeBase('comic'),
  thumb(c, size, resting) { c.fillStyle = '#ffd36b'; c.fillRect(0, 0, size, size); c.fillStyle = 'rgba(200,69,47,.5)'; for (let y = 0; y < 13; y++) for (let x = 0; x < 13; x++) { c.beginPath(); c.arc((x + (y & 1) / 2) * size / 12, y * size / 12, size * 0.02 * (1.6 - y / 9), 0, TAU); c.fill(); } const f = resting(size * 0.42, size * 0.64, size / 34, { open: 1 }); paper(c, f, '#ffcfa0', '#2c1712'); c.strokeStyle = '#2c1712'; c.lineWidth = size * 0.022; c.beginPath(); c.ellipse(f.centre.x, f.centre.y + 3 * f.unit, 49 * f.unit, 60 * f.unit, 0, 0, TAU); c.stroke(); f.mem = { say: { k: 0, on: 1 } }; this.draw(c, f, { W: size, H: size, t: 1, dt: 0, words: { shout: ['!'] } }); },
  draw(c, f, env) {
    const m = f.mem; const s = m.say ??= { k: 0, on: 0 }; if (env.dt > 0) { if (f.open > 0.3 && !s.wide) s.k++; s.wide = f.open > (s.wide ? 0.12 : 0.3); s.on = lerp(s.on, s.wide ? 1 : 0, Math.min(1, env.dt * 16)); } if (s.on < 0.03) return;
    const word = env.words.shout[s.k % env.words.shout.length]; const u = f.unit; const dir = f.mouth.x < env.W * 0.56 ? 1 : -1; const p = f.at(f.top, dir * 56, -46); p.x = clamp(p.x, u * 46, env.W - u * 46); p.y = Math.max(p.y, u * 40);
    on(c, f, p, (g) => { g.scale(s.on, s.on); g.rotate(-dir * 0.12 + Math.sin(env.t * 14) * 0.015); const burst = (k) => { g.beginPath(); const r = rng(8); for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU; const q = (i % 2 ? 1 : 0.74) * k * lerp(0.9, 1.12, r()); g.lineTo(Math.cos(a) * 48 * q, Math.sin(a) * 34 * q); } g.closePath(); }; g.fillStyle = 'rgba(44,23,18,.35)'; g.save(); g.translate(3, 4); burst(1); g.fill(); g.restore(); g.lineJoin = 'round'; g.lineWidth = 3; g.strokeStyle = '#2c1712'; g.fillStyle = '#fff6e6'; burst(1); g.fill(); g.stroke(); g.lineWidth = 5; g.strokeStyle = '#2c1712'; g.font = `27px ${HEAD}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeText(word, 0, 1, 64); g.fillStyle = '#e0482f'; g.fillText(word, 0, 1, 64); }, f.angle * 0.4);
  },
  frame(c, env) { const { W, H } = env; const m = Math.min(W, H) * 0.028; c.fillStyle = '#fffaf0'; c.beginPath(); c.rect(0, 0, W, H); c.rect(m, H - m, W - 2 * m, 2 * m - H); c.fill('evenodd'); c.strokeStyle = '#2c1712'; c.lineWidth = m * 0.32; c.strokeRect(m, m, W - 2 * m, H - 2 * m); },
};
const sketch = {
  id: 'sketch', shade: 'sketch', base: shadeBase('sketch'),
  thumb(c, size, resting) { c.fillStyle = '#fbf4e6'; c.fillRect(0, 0, size, size); const f = resting(size / 2, size * 0.58, size / 32); const u = f.unit; c.save(); c.beginPath(); c.ellipse(f.centre.x, f.centre.y - 14 * u, 56 * u, 74 * u, 0, 0, TAU); c.ellipse(f.centre.x, f.centre.y + 8 * u, 46 * u, 56 * u, 0, 0, TAU); c.clip('evenodd'); c.strokeStyle = '#4a413d'; c.lineWidth = size * 0.012; for (let x = -size; x < size * 2; x += size * 0.035) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x - size * 0.5, size); c.stroke(); } c.restore(); c.strokeStyle = '#4a413d'; c.lineWidth = size * 0.014; for (const k of [0, 1.6]) { c.beginPath(); c.ellipse(f.centre.x + k, f.centre.y + 8 * u - k, 46 * u, 56 * u, 0.02 * k, 0, TAU); c.stroke(); } for (const e of [f.eyeL, f.eyeR]) { c.fillStyle = '#3a3330'; c.beginPath(); c.arc(e.x, e.y, 4.5 * u, 0, TAU); c.fill(); } c.beginPath(); c.arc(f.mouth.x, f.mouth.y - 10 * u, 14 * u, 0.5, 2.64); c.stroke(); },
};
const glitch = {
  id: 'glitch', shade: 'glitch', base: shadeBase('glitch'),
  thumb(c, size, resting) { c.fillStyle = '#16312c'; c.fillRect(0, 0, size, size); const f = resting(size / 2, size * 0.57, size / 32); [[0, 1, 0], [0.24, 0.09, 0.09], [0.4, 0.07, -0.08], [0.62, 0.1, 0.07], [0.8, 0.06, -0.07]].forEach(([y, h, dx], i) => { c.save(); c.beginPath(); c.rect(0, y * size, size, h * size); c.clip(); if (i) { c.fillStyle = i % 2 ? '#1f8f94' : '#a33a4c'; c.fillRect(0, y * size, size, h * size); } c.translate(dx * size, 0); paper(c, f, i ? (i % 2 ? '#8fe0dc' : '#ff9d9d') : '#f4c9a4', i ? '#2a4a55' : '#5a3a2b'); c.restore(); }); },
};

export const MORE = [butterfly, puppy, cat, bunny, shades, freckles, sparkle, gent, pick, ask, catcher, blur, meadow, shore, mybg, polaroid, film, camcorder, comic, sketch, glitch];
