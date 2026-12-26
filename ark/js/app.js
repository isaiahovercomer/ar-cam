import { VERSION, DATE, CAMERA_PAGE, HUB } from './config.js';
import { WORDS, LINKS } from './text.js';
const $ = (id) => document.getElementById(id), body = document.body, UA = navigator.userAgent;
const iOS = /iPhone|iPad|iPod/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), android = /Android/.test(UA);
const APP = /\bLine\//.test(UA) ? 'LINE' : /FBAN|FBAV/.test(UA) ? 'Facebook' : /Instagram/.test(UA) ? 'Instagram' : /Barcelona/.test(UA) ? 'Threads' : /MicroMessenger/.test(UA) ? 'WeChat' : '';
const keep = { get: (k) => { try { return localStorage.getItem('ark-' + k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem('ark-' + k, v); } catch { /* private window */ } } };
const shared = () => { try { return JSON.parse(localStorage.getItem('arcam.lang')); } catch { return null; } }; // one language choice for the camera page and this one
const FONT = 'ArkSerif, "Songti TC", "Noto Serif TC", serif', q = new URLSearchParams(location.search);
let lang = [q.get('lang'), shared()].find((l) => WORDS[l]) || (/^zh/i.test(navigator.language) ? 'zh' : 'en'), step = 'start', stage = null;
const T = () => WORDS[lang], el = (tag, props, ...kids) => { const o = Object.assign(document.createElement(tag), props); o.append(...kids); return o; };
const link = (text, href) => el('a', { textContent: text, href, target: '_blank', rel: 'noopener' });
const fill = (s, o) => s.replace(/\{(\w)\w*\}/g, (_, k) => (k === 'b' ? o.b : o.app));

/* ---------- which kind of AR this phone has ---------- */
const relAR = document.createElement('a').relList; let kind = 'none';
const ready = (async () => {
  if (iOS) { const other = /CriOS\/|EdgiOS\/|FxiOS\/|GSA\/|DuckDuckGo\//.test(UA); kind = !APP && (relAR?.supports?.('ar') || other) ? 'quicklook' : 'none'; return; }
  try { if (await navigator.xr?.isSessionSupported('immersive-ar')) { kind = 'webxr'; return; } } catch { /* not offered here */ }
  if (android && !APP) kind = 'viewer';
})();

/* ---------- words on the page ---------- */
const index = () => T().steps.findIndex((s) => s.id === step);
function verse(text) { return text.split('*').map((p, i) => (i % 2 ? el('i', { textContent: p }) : p)); }
function button(text, fn, cls = '') { return el('button', { type: 'button', textContent: text, className: cls, onclick: fn }); }
function draw(focus) {
  const t = T(), i = index(), v = i >= 0 ? t.steps[i] : step === 'room' || step === 'inside' ? t.room : null;
  document.documentElement.lang = t.html; body.dataset.step = step; document.title = t.title;
  const cut = lang === 'zh' ? ['約櫃和', '至聖所'] : [t.title]; $('title').replaceChildren(...cut.flatMap((c, n) => (n ? [document.createElement('wbr'), c] : [c])));
  $('lang').textContent = t.other; $('lang').lang = WORDS[t.otherLang].html; $('view').setAttribute('aria-label', t.stage);
  for (const [id, key] of [['tDims', 'dims'], ['tMan', 'man'], ['help', 'help'], ['camera', 'camera'], ['hub', 'hub']]) $(id).textContent = t[key];
  $('camera').href = CAMERA_PAGE; $('hub').href = HUB; for (const b of document.querySelectorAll('[data-close]')) b.textContent = t.close; for (const b of document.querySelectorAll('.ver')) b.textContent = `v${VERSION}`;
  $('threads').replaceChildren(...t.steps.map((_, n) => el('i', { className: (i < 0 ? step !== 'start' : n <= i) ? 'on' : '' })));
  $('ref').replaceChildren(...(v ? [v.ref, link(t.readAll, v === t.room ? LINKS[lang].exo26 : LINKS[lang].exo)] : [])); $('ref').hidden = !v;
  $('head').hidden = step !== 'ark'; $('head').textContent = t.ark.head; $('verse').replaceChildren(...(v ? verse(v.verse) : []));
  $('note').replaceChildren(...(step === 'start' ? [t.lead] : step === 'ark' ? [t.ark.body] : v?.note ? [v.note, ...(v.src ? ['（', link(v.src, LINKS[lang].rev61), '）'] : [])] : [])); $('note').hidden = !$('note').firstChild;
  const bar = $('bar'); bar.className = ''; 
  if (step === 'start') { bar.replaceChildren(button(t.start, () => go(t.steps[0].id), 'go')); if (keep.get('read')) { bar.append(button(t.again, () => go('ark'))); bar.className = 'stack'; } }
  else if (i >= 0) bar.replaceChildren(button(t.prev, () => go(i ? t.steps[i - 1].id : 'start'), 'less'), button(i === t.steps.length - 1 ? t.finish : t.next, () => go(i === t.steps.length - 1 ? 'ark' : t.steps[i + 1].id), 'go'));
  else if (step === 'ark') { bar.className = 'stack'; bar.replaceChildren(button(t.ark.place, () => place('ark'), 'go'), button(t.ark.room, () => go('room'))); }
  else bar.replaceChildren(button(t.room.back, () => go('ark'), 'less'), button(t.room.place, () => place('room'), 'go'));
  $('tInside').hidden = step !== 'room' && step !== 'inside'; $('tInside').textContent = step === 'inside' ? t.outside : t.inside; $('body').scrollTop = 0; marks();
  if (focus) $('body').focus({ preventScroll: true });
}
function marks() { const s = stage?.state; $('tDims').setAttribute('aria-pressed', !!s?.dims); $('tMan').setAttribute('aria-pressed', !!s?.man); $('tMan').hidden = step === 'inside'; $('tDims').hidden = step === 'inside'; }
function go(to, first) {
  step = to; if (to === 'ark') keep.set('read', '1'); if (!first) history.replaceState(null, '', to === 'start' ? location.pathname + location.search : '#' + to); stage?.go(to, first); draw(!first);
  if (to === 'v22' || to === 'ark') warm();
}
function helpDialog() {
  const t = T(), h = t.helpBox, ul = (a) => el('ul', {}, ...a.map((x) => el('li', {}, x)));
  $('helpBody').replaceChildren(el('h2', { textContent: h.how }), ul(h.tips), el('h2', { textContent: h.silent }), el('p', { textContent: h.silentLead }), ul(h.chosen), el('h2', { textContent: h.read }), ul(h.links.map(([a, k]) => link(a, LINKS[lang][k]))),
    el('h2', { textContent: h.priv }), el('p', { textContent: h.privBody }), el('h2', { textContent: h.news }), ul(h.newsList), el('p', { className: 'fine', textContent: h.credits }), el('p', { className: 'fine', textContent: `v${VERSION} (${DATE})` }));
  $('helpBox').showModal(); $('helpBox').scrollTop = 0;
}

/* ---------- placing it on the floor ---------- */
let warmed = false; function warm() { if (warmed) return; warmed = true; ready.then(() => { if (kind === 'webxr') import('./xr.js'); }); }
async function place(what) {
  window.__arcamTrack?.('ark_ar_launch', { scene: what, lang, meta: { kind } });
  const t = T();
  if (kind === 'quicklook') { // the iPhone's own AR screen; true size only, no pinching to another size
    const a = el('a', { rel: 'ar', href: new URL(`models/${what}-${lang}.usdz?v=${VERSION}#allowsContentScaling=0`, location.href).href }); a.append(document.createElement('img')); a.click(); return;
  }
  if (kind === 'webxr') {
    try {
      const { startXR } = await import('./xr.js'); stage?.pause(true); $('xr').hidden = false; $('xrSpace').textContent = `${t.before[what]}${lang === 'en' ? ' ' : ''}${t.ar.space}`; $('xrAgain').textContent = t.ar.again; $('xrQuit').textContent = t.ar.quit;
      const xr = await startXR({ what, words: t, font: FONT, box: $('xr'), say: (s, placed) => { $('xrSay').textContent = s; $('xrSpace').hidden = placed; $('xrAgain').hidden = !placed; }, onEnd: () => { $('xr').hidden = true; stage?.pause(false); } });
      $('xrAgain').onclick = () => xr.again(); $('xrQuit').onclick = () => xr.end(); window.ARK_XR = xr;
    } catch (e) { console.info('AR', e?.name, e?.message); $('xr').hidden = true; stage?.pause(false); sorry(t.no.title, t.no.fail); }
    return;
  }
  if (kind === 'viewer') { // Google's viewer, for Android browsers that have no AR of their own
    const file = new URL(`models/${what}-${lang}.glb?v=${VERSION}`, location.href).href, back = location.href.split('#')[0] + '#noar-' + what;
    location.href = `intent://arvr.google.com/scene-viewer/1.0?file=${encodeURIComponent(file)}&mode=ar_only&resizable=false&title=${encodeURIComponent(t[what === 'ark' ? 'plaqueArk' : 'plaqueRoom'].title)}#Intent;scheme=https;package=com.google.ar.core;action=android.intent.action.VIEW;S.browser_fallback_url=${encodeURIComponent(back)};end;`; return;
  }
  if (APP) return inApp(what);
  sorry(t.no.title, android || iOS ? t.no.phone : t.no.desktop, !(android || iOS));
}
function sorry(head, text, qr) { $('noHead').textContent = head; $('noBody').textContent = text; $('noQR').hidden = !qr; $('noUrl').textContent = qr ? location.origin + location.pathname : ''; if (qr) $('noQR').src = 'qr.svg'; $('noOpen').hidden = $('noCopy').hidden = true; $('noBox').showModal(); }
function inApp(what) { // LINE opens links that carry this parameter in the phone's own browser
  const t = T().inapp, o = { b: iOS ? 'Safari' : 'Chrome', app: APP }; sorry(fill(t.title, o), fill(t.body, o)); const u = new URL(location.href); u.hash = what; u.searchParams.set('lang', lang);
  if (APP === 'LINE') { u.searchParams.set('openExternalBrowser', '1'); $('noOpen').href = u.href; $('noOpen').textContent = fill(t.open, o); $('noOpen').hidden = false; }
  else { $('noUrl').textContent = t.how; $('noCopy').textContent = t.copy; $('noCopy').hidden = false; $('noCopy').onclick = async () => { try { await navigator.clipboard.writeText(u.href); $('noUrl').textContent = fill(t.copied, o); } catch { $('noUrl').textContent = u.href; } }; }
}

/* ---------- start ---------- */
$('lang').onclick = () => { lang = T().otherLang; try { localStorage.setItem('arcam.lang', JSON.stringify(lang)); } catch { /* private window */ } draw(); stage?.setWords(T(), FONT); fontReady(); window.__arcamTrack?.('lang_switch', { scene: step, lang }); };
$('help').onclick = helpDialog; $('tDims').onclick = () => { stage.toggle('dims'); marks(); }; $('tMan').onclick = () => { stage.toggle('man'); marks(); }; $('tInside').onclick = () => go(step === 'inside' ? 'room' : 'inside');
for (const d of document.querySelectorAll('dialog')) d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
$('xr').addEventListener('beforexrselect', (e) => { if (e.target.closest('button')) e.preventDefault(); });
relAR && document.addEventListener('visibilitychange', () => { if (!document.hidden) stage?.wake(); });
const asked = location.hash.slice(1), noAR = asked.match(/^noar-(ark|room)$/); step = noAR ? noAR[1] : asked === 'ark' || asked === 'room' ? asked : 'start'; draw();
window.__arcamTrack?.('ark_scene_open', { scene: step, lang });
const fontReady = () => document.fonts?.load(`40px ArkSerif`, T().title + T().veil + T().plaqueArk.ref).then(() => stage?.setWords(T(), FONT)).catch(() => {});
(async () => {
  try { const { createStage } = await import('./stage.js'); await document.fonts?.load('40px ArkSerif', T().title).catch(() => {}); stage = createStage($('view'), $('labels'), T()); stage.setWords(T(), FONT); go(step, true); body.dataset.ready = '1'; } catch (e) { console.error(e); $('view').hidden = true; body.dataset.ready = 'flat'; }
  if (noAR) sorry(T().no.title, T().no.phone);
})();
if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
window.ARK = { go, place, get stage() { return stage; }, get kind() { return kind; }, ready };
