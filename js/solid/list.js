// Which filters are drawn in 3D, and the ones that exist only in 3D. Small on purpose: it comes with the camera, the 3D itself comes when chosen.
import { FILTERS } from '../filters.js';
export const IN3D = { shades: 'shades', wreath: 'crown', puppy: 'puppy' };
const straw = FILTERS.find((f) => f.id === 'straw');
export const SOLID = [{ id: 'sunhat', face: true, solid: 'hat', pic: 'icons/3d-sunhat.webp', view: { wide: true }, draw: straw.draw }];
