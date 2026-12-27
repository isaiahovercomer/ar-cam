import { FaceMemory, project, frameOf, restingFace } from './face.js';
import { FILTERS, GROUPS, LOOKS, addFilters, byId, decorate, groupOf, thumbnail, setDetail, spriteLoad } from './filters.js';
import { drawHero } from './hero.js';
import { TEXT } from './i18n.js';
import { drawScenes } from './scenes.js';
import { Tracker } from './tracker.js';

export const VERSION = '1.7.0';
const DATE = '2026/12/27';
const MAX_SECONDS = 60;
const $ = (id) => document.getElementById(id);
const body = document.body;
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---------- what kind of browser is this ----------
const UA = navigator.userAgent;
const iOS = /iPhone|iPad|iPod/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const android = /Android/.test(UA);
const APP = [[/\bLine\//i, 'LINE'], [/FBAN|FBAV|FB_IAB/, 'Facebook'], [/Instagram/, 'Instagram'], [/Barcelona/, 'Threads'], [/MicroMessenger/, 'WeChat']].find(([re]) => re.test(UA))?.[1];

// ---------- remembered choices (on this device only) ----------
const keep = {
  get(k, d) { try { const v = localStorage.getItem(`arcam.${k}`); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(`arcam.${k}`, JSON.stringify(v)); } catch { /* private mode */ } },
};
const S = {
  lang: keep.get('lang', /^zh/i.test(navigator.language || 'zh') ? 'zh' : 'en'),
  filter: byId(keep.get('filter', 'wreath')), look: 'natural', mode: 'photo', facing: 'user', timer: 0, light: false,
  mirror: keep.get('mirror', true), compat: keep.get('compat', false), cap: keep.get('cap', { text: '', date: false }),
  taps: 0, bg: null, photo: null, stream: null, mic: null, micNo: false, rec: null, busy: false, screen: 'start',
};
const T = () => TEXT[S.lang];
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]);

// ---------- screens, words, hints ----------
function show(name) {
  S.screen = name; body.dataset.screen = name;
  for (const id of ['start', 'camera', 'result']) $(id).hidden = id !== name;
  if (name === 'camera') resize();
}
let hintTimer;
function hint(text, ms = 2600) {
  const h = $('hint'); clearTimeout(hintTimer);
  if (!text) { h.classList.remove('on'); return; }
  h.textContent = text; h.classList.add('on');
  if (ms) hintTimer = setTimeout(() => h.classList.remove('on'), ms);
}
function words() {
  const t = T(); document.documentElement.lang = S.lang === 'zh' ? 'zh-Hant' : 'en'; document.title = t.title;
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = t[e.dataset.t];
  const [a, b] = t.title.split(/(?=AR)/); document.querySelector('h1').replaceChildren(a, document.createElement('wbr'), b); // two lines only between these parts
  for (const e of document.querySelectorAll('[data-label]')) { e.setAttribute('aria-label', t[e.dataset.label]); e.title = t[e.dataset.label]; }
  for (const e of document.querySelectorAll('.ver')) e.textContent = S.lang === "zh" ? `v${VERSION}（${DATE}）` : `v${VERSION} (${DATE})`;
  $('tips').replaceChildren(...t.tips.map(li)); $('news').replaceChildren(...t.news.map(li));
  $('capText').placeholder = t.capPh; $('view').setAttribute('aria-label', t.title);
  $('strip').setAttribute('aria-label', S.lang === 'zh' ? '濾鏡' : 'Filters');
  for (const b of $('strip').children) b.lastChild.textContent = t.filters[b.dataset.id];
  for (const b of $('groups').children) b.textContent = t.groups[b.dataset.group]; $('groups').setAttribute('aria-label', t.groupsLabel);
  const br = iOS ? 'Safari' : android ? 'Chrome' : S.lang === 'zh' ? '瀏覽器' : 'your browser';
  if (APP) {
    $('inapp').hidden = false; body.classList.add('inapp');
    $('inTitle').textContent = fill(t.inTitle, { b: br }); $('inBody').textContent = fill(t.inBody, { app: APP });
    const line = APP === 'LINE'; $('inOpen').hidden = !line; $('inHow').hidden = line; $('inCopy').hidden = line;
    // LINE opens links carrying this parameter in the phone's own browser
    const u = new URL(location.href); u.searchParams.set('openExternalBrowser', '1'); $('inOpen').href = u.href;
    $('inOpen').textContent = fill(t.inOpen, { b: br }); $('inHow').textContent = t.inHow; $('open').textContent = t.stay;
  }
  $('inCopy').onclick = async () => { try { await navigator.clipboard.writeText(location.href); $('inHow').textContent = fill(T().copied, { b: br }); } catch { $('inHow').textContent = location.href; } };
  drawScenes($('sceneList'), S.lang); labelShutter(); tools();
}
const li = (s) => Object.assign(document.createElement('li'), { textContent: s });
function labelShutter() {
  const t = T(); const l = S.rec ? t.shutterStop : S.mode === 'video' ? t.shutterVideo : t.shutterPhoto;
  $('shutter').setAttribute('aria-label', l); $('shutter').title = l;
}

// ---------- the picture ----------
const view = $('view'); const ctx = view.getContext('2d', { alpha: false });
const cam = $('cam'); const tracker = new Tracker(); const memory = new FaceMemory();
let ready = false; let loading = null; let lastFrame = -1; let lastDetect = 0; let clock = 0; let prev = 0; let lostSince = 0; let stillRuns = 0;

function source() {
  if (S.photo) return { el: S.photo, w: S.photo.width, h: S.photo.height, mirror: false };
  if (cam.readyState >= 2 && cam.videoWidth) return { el: cam, w: cam.videoWidth, h: cam.videoHeight, mirror: S.facing === 'user' };
  return null;
}
function resize() {
  if (S.rec) return; // never change size in the middle of a recording
  const box = $('stage').getBoundingClientRect(); if (!box.width || !box.height) return;
  let w; let h; const src = S.photo;
  if (src) { const k = Math.min(1280 / Math.max(src.width, src.height), 1080 / Math.min(src.width, src.height)); w = src.width * k; h = src.height * k; } else { const k = Math.min(devicePixelRatio || 1, 720 / Math.min(box.width, box.height)); w = box.width * k; h = box.height * k; }
  w = Math.max(16, Math.round(w / 16) * 16); h = Math.max(16, Math.round(h / 16) * 16); // video encoders like multiples of 16
  if (view.width !== w || view.height !== h) { view.width = w; view.height = h; memory.clear(); fresh(); }
}
function fit(src, W, H) {
  const k = Math.max(W / src.w, H / src.h); return { k, dx: (W - src.w * k) / 2, dy: (H - src.h * k) / 2 };
}
function captionText() {
  const t = S.cap.text.trim() || (S.filter.caption && !S.cap.off ? T().capDefault : ''); const d = new Date();
  const date = S.cap.date || (S.filter.caption && !S.cap.off && !S.cap.text) ? `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}` : '';
  return [t, date].filter(Boolean).join('  ');
}
function drawSource(c, src, W, H) {
  const { k, dx, dy } = fit(src, W, H);
  c.save(); if (src.mirror) { c.translate(W, 0); c.scale(-1, 1); } c.drawImage(src.el, dx, dy, src.w * k, src.h * k); c.restore();
}
const layer = document.createElement('canvas'); // the cut-out person is put together here
const seen = document.createElement('canvas'); // the frame the faces were last found in, for filters that cut pieces out of it
// cut-out filters always wait for that frame; on slow phones every face filter does, so artwork never trails behind the face
const synced = () => S.filter.face && !!(S.filter.sync || solid() || (tracker.slow ||= tracker.runs > 14 && tracker.cost > 45));
// a 3D filter is drawn by js/solid/ once that has arrived; until then, or if it cannot run, the flat drawing stands in
const solid = () => (S.filter.solid && extra.solid?.has(S.filter.solid) ? extra.solid : null);
const snap = document.createElement('canvas'); // the very frame the outline was found in, so the two never drift apart
/** px: pixels per picture unit (more for photos than for the live view); flip: this copy is turned round */
function compose(c, src, W, H, dt, { px = 1, flip = false } = {}) {
  const text = captionText(); const faces = S.filter.face ? memory.frames() : [];
  const env = {
    W, H, t: clock, dt, px, flip, faces, text, words: T(), taps: S.taps, tap: S.tap, bg: S.bg, bottom: S.filter.caption ? W * 0.05 : 0,
    drawSrc: (g) => { if (synced() && seen.ok && px === 1 && !flip && !S.photo && seen.width === W && seen.height === H) g.drawImage(seen, 0, 0, W, H); else if (S.filter.cut && extra.cut?.ready && px === 1 && !flip && !S.photo && snap.width === W) g.drawImage(snap, 0, 0, W, H); else drawSource(g, src, W, H); },
    mask: () => (extra.cut?.ready ? extra.cut.mask : null),
    layer() { const w = Math.round(W * px); const h = Math.round(H * px); if (layer.width !== w || layer.height !== h) { layer.width = w; layer.height = h; } const g = layer.getContext('2d'); g.setTransform(px, 0, 0, px, 0, 0); return g; },
    has3d: !!solid(),
    solid: (g) => { const s3 = solid(); if (!s3) return false; try { const cv = s3.draw(S.filter.solid, W * px, H * px, fit(src, W, H).k * px, clock, dt, px !== 1 || !!S.photo); if (!cv) return true; g.save(); if (src.mirror) { g.translate(W, 0); g.scale(-1, 1); } g.drawImage(cv, 0, 0, W, H); g.restore(); return true; } catch (e) { console.warn('solid', e); extra.solid = null; S.no3d = true; return false; } },
    shade: (name, o) => { if (!extra.shade) return null; try { return extra.shade.draw(name, src, fit(src, W, H), W, H, px, clock, o); } catch (e) { console.warn('style', e); extra.shade = null; hint(T().fxFail, 4000); return null; } },
  };
  if (S.filter.base) S.filter.base(c, env); else env.drawSrc(c);
  decorate(c, { filter: S.filter, look: S.look, faces, env, caption: text });
}

// ---------- parts fetched only when a filter needs them ----------
const extra = { cut: null, shade: null, solid: null, going: {} };
function fresh() { stillRuns = 0; extra.solid?.clear(); seen.ok = false; cutRuns = 0; extra.cut?.clear(); }
function fetchFor(f) {
  const get = (key, make) => (extra[key] || (extra.going[key] ??= make().then((v) => { extra[key] = v; fresh(); if (S.filter === f) hint(T().hints[f.id] || '', 2600); }).catch((e) => { console.warn(key, e); if (S.filter === f && S.screen === 'camera') hint(e.net || /fetch|import|load/i.test(e.message) ? T().faceNet : T().fxFail, 5000); }).finally(() => { delete extra.going[key]; })));
  if (f.cut) get('cut', async () => { const { Cutout } = await import('./cutout.js'); const c = new Cutout(); await c.load((n) => { if (S.filter.cut && S.screen === 'camera') hint(n < 100 ? fill(T().cutting, { n }) : '', 0); }); return c; });
  if (f.solid && !S.no3d) (async () => {
    if (!extra.solid) { extra.going.solid ??= import('./solid/solid.js').then(({ Solid }) => { extra.solid = new Solid(); }); await extra.going.solid; }
    if (!extra.solid.has(f.solid)) { if (S.filter === f && ready && S.screen === 'camera') hint(T().dressing, 0); await extra.solid.want(f.solid); if (S.filter === f) { fresh(); hint(T().hints[f.id] || '', 2600); } }
  })().catch((e) => { console.warn('solid', e); delete extra.going.solid; if (!e.net) S.no3d = true; if (S.filter === f && S.screen === 'camera') hint('', 0); });
  if (f.shade) get('shade', async () => { const { Shade } = await import('./gl.js'); return new Shade(); });
}
let cutRuns = 0; let cutFrame = -1; let cutAt = 0;
function cut(src, now, W, H, force = false) {
  const c = extra.cut; if (!S.filter.cut || !c?.task) return;
  if (force) c.clear(); else if (S.photo) { if (cutRuns >= 3) return; } else { if (cam.currentTime === cutFrame || now - cutAt < c.interval) return; cutFrame = cam.currentTime; }
  cutRuns++; cutAt = now; if (snap.width !== W || snap.height !== H) { snap.width = W; snap.height = H; }
  try { drawSource(snap.getContext('2d', { alpha: false }), src, W, H); c.run((g) => g.drawImage(snap, 0, 0, W, H), W, H, now); } catch (e) { console.warn('cutout', e); extra.cut = null; hint(T().fxFail, 4000); }
}
function track(src, now, W, H, force = false) {
  if (!ready || !S.filter.face) return;
  if (S.photo && !S.clip) { if (stillRuns >= 4) return; stillRuns++; } else if (!force) {
    if (cam.currentTime === lastFrame || now - lastDetect < tracker.interval) return;
    lastFrame = cam.currentTime;
  }
  lastDetect = now;
  if (synced() && !S.photo) { if (seen.width !== W || seen.height !== H) { seen.width = W; seen.height = H; } drawSource(seen.getContext('2d', { alpha: false }), src, W, H); seen.ok = true; }
  let found; try { found = tracker.detect(src.el, now); } catch (e) { console.warn('tracking', e); if (tracker.kind === 'GPU') { ready = false; prepare(true); } else ready = false; return; }
  if (!found) return;
  if (S.filter.solid) extra.solid?.track(found, src.el, src.w, src.h, now, (force || !!S.photo) && !S.clip);
  if (!S.photo && !S.rec) tracker.settle();
  const { k, dx, dy } = fit(src, W, H);
  memory.update(found.map((l) => project(l, (p) => { const x = dx + p.x * src.w * k; return { x: src.mirror ? W - x : x, y: dy + p.y * src.h * k }; }, src.mirror)), now);
  if (found.length) { if (lostSince && $('hint').dataset.k === 'lost') { hint(''); $('hint').dataset.k = ''; } lostSince = 0; } else { lostSince ||= now; if (now - lostSince > 1800 && !$('hint').classList.contains('on') && !S.rec) { $('hint').dataset.k = 'lost'; hint(T().noFace, 0); } }
}
function loop(now) {
  requestAnimationFrame(loop);
  if (S.screen === 'start') { hero(now); return; }
  if (S.screen !== 'camera') { prev = now; return; }
  const dt = Math.min(0.1, (now - prev) / 1000); prev = now; clock += dt;
  const src = source(); if (!src) return;
  track(src, now, view.width, view.height); cut(src, now, view.width, view.height);
  compose(ctx, src, view.width, view.height, dt);
}

// ---------- face tracking download ----------
function prepare(compat = S.compat) {
  loading = (async () => {
    try {
      tracker.tried = false; await tracker.load((n) => { if (S.screen === 'camera' && S.filter.face && !ready) hint(n < 100 ? fill(T().loading, { n }) : '', 0); }, { compat });
      ready = true; memory.clear(); fresh(); lostSince = 0; if (S.screen === 'camera') hint(T().hints[S.filter.id] || '');
    } catch (e) { console.warn('filters', e); loading = null; if (S.screen === 'camera') hint(e.net ? T().faceNet : T().faceFail, 5000); }
  })();
  return loading;
}

// ---------- camera ----------
async function startCamera() {
  stopCamera(); $('trouble').hidden = true; S.photo = null;
  if (!isSecureContext) return trouble('insecure');
  if (!navigator.mediaDevices?.getUserMedia) return trouble('old');
  const ask = (video) => navigator.mediaDevices.getUserMedia({ audio: false, video });
  try {
    let s; try { s = await ask({ facingMode: S.facing, width: { ideal: 1920 }, height: { ideal: 1080 }, frameRate: { ideal: 30 } }); } catch (e) { if (['OverconstrainedError', 'NotReadableError', 'AbortError'].includes(e.name)) s = await ask(true); else throw e; }
    if (S.photo || S.screen === 'start') { s.getTracks().forEach((t) => t.stop()); return false; }
    S.stream = s; const track0 = s.getVideoTracks()[0];
    const real = track0.getSettings?.().facingMode; if (real === 'environment' || real === 'user') S.facing = real; else if (!iOS && !android) S.facing = 'user';
    track0.addEventListener('ended', () => { if (S.stream === s && S.screen === 'camera') trouble('other'); });
    cam.srcObject = s; await cam.play().catch(() => {});
    memory.clear(); lostSince = 0; tools(); awake(); return true;
  } catch (e) {
    console.warn('camera', e.name);
    return trouble({ NotAllowedError: 'denied', SecurityError: 'denied', NotFoundError: 'none', NotReadableError: 'busy', AbortError: 'busy' }[e.name] || 'other');
  }
}
function stopCamera() { S.stream?.getTracks().forEach((t) => t.stop()); S.stream = null; cam.srcObject = null; S.light = false; body.classList.remove('lit'); }
function trouble(kind) {
  const [h, p] = T().err[kind]; const box = $('trouble'); box.hidden = false; hint('');
  box.querySelector('h2').textContent = h; box.querySelector('p').textContent = typeof p === 'string' ? p : p[iOS ? 'ios' : android ? 'android' : 'desktop'];
  if (APP && kind !== 'none') box.querySelector('p').textContent = T().inBody.replace('{app}', APP) + (APP === 'LINE' ? '' : T().inHow);
  $('troubleOpen').hidden = APP !== 'LINE'; $('troubleOpen').href = $('inOpen').href; $('troubleOpen').textContent = $('inOpen').textContent;
  $('retry').hidden = kind === 'insecure' || kind === 'old'; return false;
}
let lock; async function awake() { try { lock = await navigator.wakeLock?.request('screen'); } catch { /* fine without it */ } }

async function openCamera() {
  show('camera'); center(false); more(); if (!loading) prepare(); fetchFor(S.filter);
  if (S.filter.face && ready) hint(T().hints[S.filter.id] || '');
  window.__arcamTrack?.('camera_open', { filterId: S.filter.id, filterGroup: groupOf(S.filter.id), lang: S.lang });
  await startCamera(); resize();
}
async function flip() {
  if (S.rec || S.busy) return;
  if (!S.photo) S.facing = S.facing === 'user' ? 'environment' : 'user';
  S.busy = true; try { await startCamera(); resize(); } finally { S.busy = false; }
}

// ---------- the tools on the picture ----------
function tools() {
  $("timer").querySelector('b').textContent = S.timer || ''; $('timer').setAttribute('aria-pressed', !!S.timer);
  $('look').setAttribute('aria-pressed', S.look !== 'natural'); $('caption').setAttribute('aria-pressed', !!(S.cap.text || S.cap.date));
  const tr = S.stream?.getVideoTracks()[0]; const torch = !!tr?.getCapabilities?.().torch;
  $('light').hidden = !!S.photo || !(S.facing === 'user' || torch); $('light').setAttribute('aria-pressed', S.light);
  $('timer').hidden = !!S.photo; $('mode').hidden = !!S.photo || !!S.rec;
  for (const b of $('mode').children) b.setAttribute('aria-pressed', b.dataset.mode === S.mode);
  body.classList.toggle('video', S.mode === 'video' && !S.photo);
}
$('timer').onclick = () => { S.timer = { 0: 3, 3: 10, 10: 0 }[S.timer]; tools(); hint(S.timer ? fill(T().timerN, { n: S.timer }) : T().timerOff, 1400); };
$('look').onclick = () => { S.look = LOOKS[(LOOKS.indexOf(S.look) + 1) % LOOKS.length]; tools(); hint(T().looks[S.look], 1400); };
$('light').onclick = async () => {
  S.light = !S.light; const tr = S.stream?.getVideoTracks()[0];
  if (S.facing === 'user') body.classList.toggle('lit', S.light); else { try { await tr.applyConstraints({ advanced: [{ torch: S.light }] }); } catch { S.light = false; } }
  tools(); hint(S.light ? T().lightOn : T().lightOff, 1400);
};
$('caption').onclick = () => { $('capText').value = S.cap.text; $('capDate').checked = S.cap.date || (S.filter.caption && !S.cap.off && !S.cap.text); $('capBox').showModal(); };
$('capClear').onclick = () => { $('capText').value = ''; $('capDate').checked = false; };
$('capBox').onclose = () => { const text = $('capText').value.trim(); const date = $('capDate').checked; S.cap = { text, date, off: !text && !date }; keep.set('cap', S.cap); tools(); };
for (const id of ['help', 'helpStart']) $(id).onclick = () => $('helpBox').showModal();
for (const d of document.querySelectorAll('dialog')) d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
$('setMirror').checked = S.mirror; $('setMirror').onchange = (e) => keep.set('mirror', S.mirror = e.target.checked);
$('setCompat').checked = S.compat; $('setCompat').onchange = (e) => { keep.set('compat', S.compat = e.target.checked); if (tracker.files) { ready = false; prepare(); } };
for (const id of ['langStart', 'langBox']) $(id).onclick = () => { keep.set('lang', S.lang = S.lang === 'zh' ? 'en' : 'zh'); words(); window.__arcamTrack?.('lang_switch', { lang: S.lang }); };

// ---------- filter tray ----------
let painting = 0;
function buildStrip() {
  $('strip').replaceChildren(...FILTERS.map((f) => {
    const b = document.createElement('button'); b.type = 'button'; b.dataset.id = f.id; b.setAttribute('aria-pressed', f === S.filter);
    const c = document.createElement('canvas'); c.width = c.height = 132; const s = document.createElement('span'); s.textContent = T().filters[f.id]; b.append(c, s); b.onclick = () => { choose(f); if (f.id === 'mybg' && !S.bg) $('bgFile').click(); }; return b;
  }));
  // paint thumbnails a few at a time so the first screen is never held up
  const run = ++painting; const list = [...FILTERS]; let i = 0; const next = () => { if (run !== painting || i >= list.length) return; const f = list[i]; const c = $('strip').children[i++].firstChild; setDetail(5); thumbnail(c.getContext('2d'), f, 132, restingFace, T()); if (f.pic && !S.no3d) { const im = new Image(); im.onload = () => { const g = c.getContext('2d'); g.clearRect(0, 0, 132, 132); g.drawImage(im, 0, 0, 132, 132); }; im.src = f.pic; } setTimeout(next, 16); };
  setTimeout(next, 60);
}
// the rest of the filters come with the camera, not with the first page
let rest = null; let last = keep.get('filter', 'wreath');
function more() {
  return (rest ??= Promise.all([import('./more.js'), import('./funny.js'), import('./guise.js'), import('./solid/list.js')]).then(([{ MORE }, { FUNNY }, { GUISE }, { SOLID, IN3D }]) => { for (const l of [MORE, FUNNY, GUISE, SOLID]) addFilters(l); for (const id in IN3D) Object.assign(byId(id), { solid: IN3D[id], pic: `icons/3d-${id}.webp` }); if (S.filter.solid) fetchFor(S.filter); buildStrip(); tabs(); if (last !== S.filter.id && !touched) { const f = byId(last); if (f.id === last) choose(f); } center(false); group(); }).catch((e) => { console.warn('more', e); rest = null; }));
}
let touched = false;
function tabs() {
  $('groups').replaceChildren(...Object.keys(GROUPS).map((g) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.group = g; b.textContent = T().groups[g]; b.onclick = () => { const s = $('strip'); const to = [...s.children].find((x) => groupOf(x.dataset.id) === g); if (to) { const pad = 14; s.scrollTo({ left: to.offsetLeft - pad, top: to.offsetTop - pad, behavior: still ? 'auto' : 'smooth' }); } mark(g); }; return b; })); group();
}
function mark(g) { for (const b of $('groups').children) b.setAttribute('aria-pressed', b.dataset.group === g); const b = $('groups').querySelector('[aria-pressed=true]'); const box = $('groups'); if (b && box.scrollWidth > box.clientWidth) box.scrollTo({ left: b.offsetLeft - (box.clientWidth - b.offsetWidth) / 2, behavior: still ? 'auto' : 'smooth' }); }
const group = () => mark(groupOf(S.filter.id));
let scrolled; $('strip').addEventListener('scroll', () => { clearTimeout(scrolled); scrolled = setTimeout(() => { const s = $('strip'); const mid = s.scrollLeft + s.clientWidth * 0.3; const at = [...s.children].find((b) => b.offsetLeft + b.offsetWidth > mid); if (at && s.scrollWidth > s.clientWidth + 4) mark(groupOf(at.dataset.id) || groupOf(S.filter.id)); }, 90); }, { passive: true });
function center(smooth = true) {
  const b = $('strip').querySelector('[aria-pressed=true]'); const s = $('strip');
  if (b) s.scrollTo({ left: b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2, top: b.offsetTop - (s.clientHeight - b.offsetHeight) / 2, behavior: smooth && !still ? 'smooth' : 'auto' });
}
function choose(f) {
  touched = true;
  const faceless = !S.filter.face; S.filter = f; keep.set('filter', f.id); fresh(); lostSince = 0; if (faceless) memory.clear(); for (const m of memory.faces) m.mem = {}; f.reset?.();
  if (f.face && !ready && !loading) prepare(); fetchFor(f);
  for (const b of $('strip').children) b.setAttribute('aria-pressed', b.dataset.id === f.id);
  center(); group(); const waiting = f.cut && !extra.cut; if (!waiting) hint(!f.face || ready ? T().hints[f.id] || T().filters[f.id] : hintLoading(), 2600);
  window.__arcamTrack?.('filter_select', { filterId: f.id, filterGroup: groupOf(f.id), lang: S.lang });
}
const hintLoading = () => (loading ? $('hint').textContent : T().faceNet);
function step(d) { const i = FILTERS.indexOf(S.filter); choose(FILTERS[(i + d + FILTERS.length) % FILTERS.length]); }

// swipe to change filter, double tap to flip
let down = null; let tapAt = 0;
$('stage').addEventListener('pointerdown', (e) => { if (!e.target.closest('button,#trouble')) down = { x: e.clientX, y: e.clientY }; });
$('stage').addEventListener('pointerup', (e) => {
  if (!down) return; const dx = e.clientX - down.x; const dy = e.clientY - down.y; down = null;
  if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.4) { step(dx < 0 ? 1 : -1); return; }
  if (Math.hypot(dx, dy) < 12) { const box = view.getBoundingClientRect(); S.tap = { x: (e.clientX - box.left) / box.width, y: (e.clientY - box.top) / box.height }; S.taps++; if (S.filter.id === 'mybg') { if (!S.rec) $('bgFile').click(); return; } if (e.timeStamp - tapAt < 320) { tapAt = 0; flip(); } else tapAt = e.timeStamp; }
});
$('stage').addEventListener('pointercancel', () => { down = null; });
addEventListener('keydown', (e) => {
  if (S.screen !== 'camera' || document.querySelector('dialog[open]')) return;
  if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1); else if (e.key === ' ' && e.target === body) { e.preventDefault(); $('shutter').click(); }
});

// ---------- taking a photo ----------
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function countdown() {
  for (let n = S.timer; n > 0 && S.busy; n--) { const s = document.createElement('span'); s.textContent = n; $('count').replaceChildren(s); await wait(1000); }
  $('count').replaceChildren(); return S.busy;
}
function takePhoto() {
  let src = source(); if (!src) return Promise.resolve(null);
  const W = view.width; const H = view.height;
  if (!S.photo && synced()) { // hold one frame still, find the face in it, and cut from that same frame
    const el = document.createElement('canvas'); el.width = src.w; el.height = src.h; el.getContext('2d', { alpha: false }).drawImage(src.el, 0, 0, src.w, src.h); src = { ...src, el }; for (let i = 0; i < (tracker.cost > 120 ? 2 : 4); i++) track(src, performance.now() + i * 34, W, H, true); // a few looks at the same frame, so the points settle on it
  } else if (!S.photo) cut(src, performance.now(), W, H, true); const { k: kk } = fit(src, W, H);
  const k = Math.min(2.5, Math.max(1, 1 / kk)); // use the camera's real detail
  const cv = document.createElement('canvas'); cv.width = Math.round(W * k); cv.height = Math.round(H * k);
  const c = cv.getContext('2d', { alpha: false }); c.imageSmoothingQuality = 'high'; c.scale(k, k);
  if (src.mirror && !S.mirror) unmirrored(c, src, W, H, k); else compose(c, src, W, H, 0, { px: k });
  return new Promise((r) => cv.toBlob(r, 'image/jpeg', 0.92));
}
// same moment, seen the way others see you: faces are reflected, artwork and words stay readable
function unmirrored(c, src, W, H, px) {
  const saved = memory.faces;
  memory.faces = saved.map((f) => ({ ...f, P: project(f.P, (p) => ({ x: W - p.x, y: p.y }), true), raw: f.raw && project(f.raw, (p) => ({ x: W - p.x, y: p.y }), true), mem: { ...f.mem, notes: f.mem.notes?.map((n) => ({ ...n, x: W - n.x, s: -n.s })) } }));
  try { compose(c, { ...src, mirror: false }, W, H, 0, { px, flip: true }); } finally { memory.faces = saved; }
}
$('shutter').onclick = async () => {
  if (S.rec) { stopRecording(); return; }
  if (S.busy) { S.busy = false; return; } // press again to cancel the countdown
  if (!source()) return;
  S.busy = true;
  try {
    if (S.timer && !S.photo && !(await countdown())) return;
    if (S.mode === 'video' && !S.photo) { await startRecording(); return; }
    $('flash').classList.remove('go1'); void $('flash').offsetWidth; $('flash').classList.add('go1'); navigator.vibrate?.(12);
    const blob = await takePhoto(); if (blob) { window.__arcamTrack?.('photo_capture', { filterId: S.filter.id, filterGroup: groupOf(S.filter.id), lang: S.lang }); result(blob, 'jpg'); }
  } finally { S.busy = false; }
};

// ---------- recording ----------
const KINDS = ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
const kind = () => (window.MediaRecorder && view.captureStream ? KINDS.find((k) => MediaRecorder.isTypeSupported(k)) : null);
async function setMode(mode) {
  if (S.rec || S.busy) return;
  if (mode === 'video' && !kind()) { hint(T().recNo, 4500); return; }
  S.mode = mode; tools(); labelShutter();
  if (mode === 'video') { hint(T().micAsk, 2600); await openMic(); if (S.mode === 'video') hint(S.micNo ? T().micNo : T().recMax, 3000); } else closeMic();
}
async function openMic() {
  if (S.mic?.getAudioTracks()[0]?.readyState === 'live') return;
  try { S.mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true } }); S.micNo = false; if (S.mode !== 'video') closeMic(); } catch { S.mic = null; S.micNo = true; }
}
function closeMic() { S.mic?.getTracks().forEach((t) => t.stop()); S.mic = null; }
for (const b of $('mode').children) b.onclick = () => setMode(b.dataset.mode);

async function startRecording() {
  await openMic();
  const out = view.captureStream(30); const mic = S.mic?.getAudioTracks()[0]; if (mic) out.addTrack(mic);
  let r; try { r = new MediaRecorder(out, { mimeType: kind(), videoBitsPerSecond: 6e6, audioBitsPerSecond: 128e3 }); } catch { try { r = new MediaRecorder(out); } catch { hint(T().recNo, 4500); return; } }
  const parts = []; const began = performance.now(); const silent = !mic;
  r.ondataavailable = (e) => { if (e.data?.size) parts.push(e.data); };
  r.onerror = () => { S.rec = null; done(); hint(T().recFail, 4000); };
  const tick = setInterval(() => { const s = (performance.now() - began) / 1000; $('recTime').textContent = `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`; document.querySelector('#shutter .arc').style.strokeDasharray = `${Math.min(100, (s / MAX_SECONDS) * 100)} 100`; if (s >= MAX_SECONDS) stopRecording(); }, 200);
  const done = () => { clearInterval(tick); body.classList.remove('recording'); $('rec').hidden = true; document.querySelector('#shutter .arc').style.strokeDasharray = ''; out.getVideoTracks().forEach((t) => t.stop()); labelShutter(); tools(); resize(); };
  r.onstop = () => { const ok = !!S.rec; S.rec = null; done(); if (!ok) return; const type = (r.mimeType || kind() || 'video/mp4').split(';')[0]; const blob = new Blob(parts, { type }); if (blob.size < 1000) hint(T().recFail, 4000); else { window.__arcamTrack?.('video_record', { filterId: S.filter.id, filterGroup: groupOf(S.filter.id), lang: S.lang, meta: { silent } }); result(blob, type.includes('webm') ? 'webm' : 'mp4', silent); } };
  S.rec = r; r.start(1000); navigator.vibrate?.(12); hint('');
  $('recTime').textContent = '0:00'; $('rec').hidden = false; body.classList.add('recording'); labelShutter(); tools();
}
function stopRecording() { if (S.rec && S.rec.state !== 'inactive') { try { S.rec.requestData?.(); } catch { /* optional */ } S.rec.stop(); } }

// ---------- result: look, save, share ----------
let shot = null;
function result(blob, ext, silent = false) {
  const d = new Date(); const p = (n) => String(n).padStart(2, '0');
  const name = `AR_${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}.${ext}`;
  if (shot) URL.revokeObjectURL(shot.url);
  shot = { blob, name, url: URL.createObjectURL(blob), file: new File([blob], name, { type: blob.type }) };
  const isVideo = ext !== 'jpg'; const el = document.createElement(isVideo ? 'video' : 'img'); el.src = shot.url;
  if (isVideo) { el.controls = el.loop = el.playsInline = el.autoplay = true; el.setAttribute('playsinline', ''); } else el.alt = T().photo;
  $('shot').replaceChildren(el);
  let can = false; try { can = !!navigator.canShare?.({ files: [shot.file] }); } catch { can = false; }
  // on iPhone the share menu is the way into Photos, so it is the one main button
  $('share').hidden = !can || iOS; $('save').textContent = iOS && can ? T().saveShare : T().save; $('save').dataset.t = iOS && can ? 'saveShare' : 'save';
  $('shotNote').textContent = [silent ? T().silent : '', iOS && can ? (isVideo ? T().iosHintV : T().iosHint) : ''].filter(Boolean).join(' ');
  $('save').onclick = () => (iOS && can ? share() : download()); $('share').onclick = share;
  show('result'); $('save').focus({ preventScroll: true });
}
async function share() { window.__arcamTrack?.('result_share', { filterId: S.filter.id, filterGroup: groupOf(S.filter.id), lang: S.lang }); try { await navigator.share({ files: [shot.file] }); } catch (e) { if (e.name !== 'AbortError') download(); } }
function download() {
  window.__arcamTrack?.('result_save', { filterId: S.filter.id, filterGroup: groupOf(S.filter.id), lang: S.lang });
  const a = document.createElement('a'); a.href = shot.url; a.download = shot.name; body.append(a); a.click(); a.remove();
  $('shotNote').textContent = APP ? T().holdHint : T().saved;
}
$('again').onclick = async () => {
  $('shot').replaceChildren(); if (shot) { URL.revokeObjectURL(shot.url); shot = null; }
  show('camera'); center(false); if (!S.photo && S.stream?.getVideoTracks()[0]?.readyState !== 'live') await startCamera(); else if (!S.photo) cam.play().catch(() => {});
};

// ---------- filters on a photo you already have ----------
for (const id of ['album', 'pickStart', 'pickTrouble']) $(id).onclick = () => $('file').click();
async function readPicture(e, most) {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return null;
  const url = URL.createObjectURL(f); const img = new Image(); img.src = url;
  try { await img.decode(); } catch { URL.revokeObjectURL(url); return null; }
  const k = Math.min(1, most / Math.max(img.naturalWidth, img.naturalHeight)); const cv = document.createElement('canvas');
  cv.width = Math.round(img.naturalWidth * k); cv.height = Math.round(img.naturalHeight * k); cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url); return cv;
}
$('bgFile').onchange = async (e) => { const cv = await readPicture(e, 1600); if (cv) S.bg = cv; };
$('file').onchange = async (e) => {
  const cv = await readPicture(e, 2400); if (!cv) return;
  window.__arcamTrack?.('photo_pick', { filterId: S.filter.id, filterGroup: groupOf(S.filter.id), lang: S.lang });
  stopCamera(); $('trouble').hidden = true; S.photo = cv; memory.clear(); fresh(); more(); fetchFor(S.filter); show('camera'); resize(); center(false); tools(); if (!loading) prepare();
};

// ---------- start screen ----------
const heroCv = $('hero'); let heroAt = 0;
function hero(now) {
  if (now - heroAt < 40 || (still && heroAt)) return; heroAt = now;
  const r = heroCv.getBoundingClientRect(); const k = Math.min(2, devicePixelRatio || 1); const w = Math.round(r.width * k); const h = Math.round(r.height * k); if (!w || !h) return;
  if (heroCv.width !== w || heroCv.height !== h) { heroCv.width = w; heroCv.height = h; }
  const c = heroCv.getContext('2d'); const sw = Math.min(w, h * 1.06); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); c.translate((w - sw) / 2, 0); drawHeroIn(c, sw, h, now / 1000);
}
const drawHeroIn = (c, w, h, t) => drawHero(c, w, h, t);

$('open').onclick = openCamera; $('flip').onclick = flip; $('retry').onclick = () => startCamera().then(resize);
new ResizeObserver(() => { if (S.screen === 'camera') resize(); if (still) heroAt = 0; }).observe($('stage'));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { stopRecording(); return; }
  if (S.screen === 'camera' && !S.photo && $('trouble').hidden) { if (S.stream?.getVideoTracks()[0]?.readyState === 'live') { cam.play().catch(() => {}); if (lock?.released) awake(); } else startCamera(); }
});
addEventListener('pagehide', () => { stopCamera(); closeMic(); });

buildStrip(); words(); requestAnimationFrame(loop);
window.__arcamTrack?.('page_view', { lang: S.lang });
if ('serviceWorker' in navigator && isSecureContext && !window.AR_TEST) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
if (window.AR_TEST) window.AR = { S, synced, track, advance: (s) => { clock += s; }, spriteLoad, tracker, memory, choose, setMode, takePhoto, compose, source, cut, result, more, prepare, frameOf, extra, view, FILTERS, get ready() { return ready; } };
