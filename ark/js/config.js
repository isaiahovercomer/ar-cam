// The one value to change if you use another length for the cubit (metres).
// After changing it, run tools/build-models.mjs again so the iPhone and Android files match.
export const CUBIT = 0.45;
export const VERSION = '1.0.0';
export const DATE = '2026-12-26';
export const CAMERA_PAGE = '../';
export const HUB = 'https://isaiah-hub.pages.dev/';
// Sizes the text gives, in cubits (Exo. 25:10, 17; 26:16).
export const TEXT = { ark: [2.5, 1.5, 1.5], cover: [2.5, 1.5], room: 10 };
// Sizes the text does not give, in cubits. Chosen for this drawing; each is listed on the page.
export const CHOSEN = {
  wall: 0.06, foot: 0.12, footWide: 0.2,
  rimOut: 0.05, rimDrop: 0.1, rimRise: 0.05, tooth: 0.045,
  ringR: 0.088, ringTube: 0.02, ringInset: 0.26, ringY: 0.17,
  poleR: 0.055, poleLength: 5, coverThick: 0.09, cherub: 1.1,
};
export const cm = (cubits) => Math.round(cubits * CUBIT * 100);
export const m = (cubits) => Math.round(cubits * CUBIT * 100) / 100;
