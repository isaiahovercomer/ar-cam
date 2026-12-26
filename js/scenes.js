// The AR scenes listed on the first page. To add one: put its page in a folder beside /ark/, a 144 px picture in icons/, and a line here.
export const SCENES = [
  { href: 'ark/', img: 'icons/scene-ark.webp', zh: ['約櫃和至聖所', '讀出埃及記二十五章，把約櫃放在地上看'], en: ['The Ark and the Holy of Holies', 'Read Exodus 25, then stand the Ark on your floor'] },
];
export function drawScenes(box, lang) {
  box.replaceChildren(...SCENES.map((s) => {
    const a = document.createElement('a'), i = document.createElement('img'), p = document.createElement('span'), b = document.createElement('b'), l = document.createElement('small');
    a.href = s.href; i.src = s.img; i.alt = ''; i.width = i.height = 56; i.decoding = 'async'; b.textContent = s[lang][0]; l.textContent = s[lang][1]; p.append(b, l); a.append(i, p); return a;
  }));
}
