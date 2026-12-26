// AR inside the browser (Android Chrome with ARCore): find the floor, tap, and the model stands there at true size.
import * as T from '../vendor/three-0.188.0.js';
import { arkScene, roomScene } from './model.js';
import { environment, blob } from './light.js';
export async function startXR({ what, words, font, box, say, onEnd }) {
  const session = await navigator.xr.requestSession('immersive-ar', { requiredFeatures: ['hit-test'], optionalFeatures: ['dom-overlay'], domOverlay: { root: box } });
  const r = new T.WebGLRenderer({ antialias: true, alpha: true }); r.xr.enabled = true; r.xr.setReferenceSpaceType('local'); r.toneMapping = T.NeutralToneMapping; r.setPixelRatio(1);
  const s = new T.Scene(), cam = new T.PerspectiveCamera(); s.environment = environment(r); const sun = new T.DirectionalLight('#fff2dc', 1.2); sun.position.set(2, 4, 3); s.add(sun);
  const thing = what === 'room' ? roomScene(words, font) : arkScene(words, font); const sh = blob(1.75, 1.3, 0.5); if (what === 'room') thing.children[0].add(sh); else thing.add(sh); thing.visible = false; s.add(thing);
  const ring = new T.RingGeometry(0.11, 0.135, 40); ring.rotateX(-Math.PI / 2); const mark = new T.Mesh(ring, new T.MeshBasicMaterial({ color: '#f6f1e6' })); mark.visible = false; mark.matrixAutoUpdate = false; s.add(mark);
  let source = null, placed = false; const hint = () => say(placed ? (what === 'room' ? words.ar.placedRoom : words.ar.placedArk) : mark.visible ? (what === 'room' ? words.ar.tapRoom : words.ar.tapArk) : words.ar.scan, placed);
  const m = new T.Matrix4(), p = new T.Vector3(), up = new T.Vector3(), eye = new T.Vector3();
  session.addEventListener('select', () => { if (placed || !mark.visible) return; p.setFromMatrixPosition(mark.matrix); eye.setFromMatrixPosition(r.xr.getCamera().matrixWorld); thing.position.copy(p); thing.rotation.y = Math.atan2(eye.x - p.x, eye.z - p.z); thing.visible = placed = true; mark.visible = false; hint(); }); // its front turns to the person
  session.addEventListener('end', () => { r.setAnimationLoop(null); source?.cancel?.(); r.dispose(); onEnd(); });
  await r.xr.setSession(session); const viewer = await session.requestReferenceSpace('viewer'); source = await session.requestHitTestSource({ space: viewer });
  hint(); let seen = false;
  r.setAnimationLoop((t, f) => {
    if (f && !placed && source) { const hit = f.getHitTestResults(source)[0], pose = hit?.getPose(r.xr.getReferenceSpace()); if (pose) { m.fromArray(pose.transform.matrix); up.set(0, 1, 0).transformDirection(m); mark.visible = up.y > 0.85; mark.matrix.copy(m); } else mark.visible = false; if (seen !== mark.visible) { seen = mark.visible; hint(); } }
    r.render(s, cam);
  });
  return { again() { placed = false; thing.visible = false; hint(); }, end: () => session.end(), get placed() { return placed; } };
}
