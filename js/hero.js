// The opening picture: paper friends trying on the real filters.
import { restingFace } from './face.js';
import { byId, paper } from './filters.js';

const CAST = [ // x, y (of the scene), size, filter, skin, hair, shirt
  { x: 0.2, y: 0.4, s: 0.94, id: 'olive', skin: '#e9b48c', hair: '#2f221d', shirt: '#f0b440', p: 0.4 },
  { x: 0.8, y: 0.42, s: 0.94, id: 'straw', skin: '#f6cfae', hair: '#7a4a2a', shirt: '#4f86b8', p: 2.1 },
  { x: 0.5, y: 0.52, s: 1.1, id: 'sing', skin: '#f4c9a4', hair: '#3a2620', shirt: '#1f7a6c', p: 1.2 },
  { x: 0.2, y: 0.77, s: 1.16, id: 'lamb', skin: '#f6d2b4', hair: '#5a3a2b', shirt: '#f3e6d3', p: 3 },
  { x: 0.81, y: 0.79, s: 1.16, id: 'glasses', skin: '#d99f76', hair: '#221915', shirt: '#5d9e4b', p: 4.4 },
];
const mem = CAST.map(() => ({ born: -9 }));
let last = 0;

export function drawHero(c, W, H, t, cast = CAST) {
  const dt = Math.min(0.1, Math.max(0, t - last)); last = t;
  c.clearRect(0, 0, W, H);
  cast.forEach((p, i) => {
    const s = (W / 72) * p.s; const cx = p.x * W; const cy = p.y * H + Math.sin(t * 1.3 + p.p) * s * 0.22;
    const lean = Math.sin(t * 0.9 + p.p) * 0.06;
    const sing = p.id === 'sing' ? Math.max(0, Math.sin(t * 2.6)) * 0.9 : 0;
    const f = restingFace(cx, cy, s, { open: sing });
    // body
    c.save(); c.fillStyle = p.shirt; c.shadowColor = 'rgba(70,10,0,.25)'; c.shadowBlur = s; c.beginPath();
    c.moveTo(cx - s * 11.5, H + s * 4); c.bezierCurveTo(cx - s * 11.5, cy + s * 13, cx - s * 6, cy + s * 11.5, cx, cy + s * 11.5); c.bezierCurveTo(cx + s * 6, cy + s * 11.5, cx + s * 11.5, cy + s * 13, cx + s * 11.5, H + s * 4); c.fill(); c.restore();
    c.save(); c.translate(cx, cy + s * 9); c.rotate(lean); c.translate(-cx, -(cy + s * 9));
    c.fillStyle = p.skin; c.beginPath(); c.roundRect(cx - s * 2.6, cy + s * 5, s * 5.2, s * 8.4, s * 2); c.fill();
    c.fillStyle = 'rgba(80,20,0,.14)'; c.fillRect(cx - s * 2.6, cy + s * 8.4, s * 5.2, s * 1.6);
    f.mem = mem[i] ?? {}; paper(c, f, p.skin, p.hair);
    byId(p.id).draw(c, f, { W, H, t: t + p.p, dt }); c.restore();
  });
}
