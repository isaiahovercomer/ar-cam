// Which filters are drawn in 3D, and the ones that exist only in 3D. Small on purpose: it comes with the camera, the 3D itself comes when chosen.
import { FILTERS } from '../filters.js';
export const IN3D = { shades: 'shades', wreath: 'crown', puppy: 'puppy', glasses: 'specs', astronaut: 'space', gent: 'tophat', straw: 'straw', butterfly: 'butterfly', olive: 'olive' };
const like = (id) => FILTERS.find((f) => f.id === id)?.draw;
const only = (id, flat, more = {}) => ({ id, face: true, solid: id, pic: `icons/3d-${id}.webp`, draw: flat ? like(flat) : undefined, ...more });
export const SOLID = [{ ...only('sunhat', 'straw', { view: { wide: true } }), solid: 'hat' }, only('pilot'), only('phones'), only('gradcap', '', { view: { wide: true } }), only('bird', '', { view: { wide: true } }), only('china'), only('sakura'), only('koi')];
