/* The bits both 3D pieces share: a renderer, soft studio light to reflect, a wall, and a clean shutdown. */
import * as T from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export function kit(cv: HTMLCanvasElement, fov: number, wall: string, light: { sky: number; key: number; pos: [number, number, number]; exp?: number; soft?: number }) {
  const r = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'low-power', preserveDrawingBuffer: true });
  r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = light.exp ?? 1; r.shadowMap.enabled = true; r.shadowMap.type = T.VSMShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(fov, 1.5, 0.1, 40);
  const pm = new T.PMREMGenerator(r), env = pm.fromScene(new RoomEnvironment(), 0.03).texture; scene.environment = env; scene.environmentIntensity = light.sky; pm.dispose();
  const sun = new T.DirectionalLight('#FFF6EA', light.key); sun.position.set(...light.pos); sun.castShadow = true;
  const small = cv.clientWidth < 520; sun.shadow.mapSize.set(small ? 1024 : 1536, small ? 1024 : 1536); sun.shadow.intensity = 0.78; sun.shadow.radius = (light.soft ?? 9) * (small ? 0.55 : 0.78); sun.shadow.blurSamples = small ? 10 : 14; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.012;
  const c = sun.shadow.camera; c.left = c.bottom = -2.2; c.right = c.top = 2.2; c.near = 0.5; c.far = 12; scene.add(sun, sun.target);
  scene.background = new T.Color(wall);
  const size = (fitW: number, fitH: number) => { // keep a box of this size in view, whatever the shape of the stage
    const w = cv.clientWidth || 2, h = cv.clientHeight || 2; r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.setSize(w, h, false);
    cam.aspect = w / h; const t = Math.tan((fov * Math.PI) / 360); cam.position.z = Math.max(fitH / 2 / t, fitW / 2 / t / cam.aspect); cam.updateProjectionMatrix();
  };
  /* where a pointer lands on the flat plane at depth z */
  const ray = new T.Raycaster(), v2 = new T.Vector2();
  const aim = (x: number, y: number) => { const b = cv.getBoundingClientRect(); v2.set(((x - b.left) / b.width) * 2 - 1, 1 - ((y - b.top) / b.height) * 2); ray.setFromCamera(v2, cam); return ray; };
  const at = (x: number, y: number, z: number) => { const { origin: o, direction: d } = aim(x, y).ray, k = (z - o.z) / d.z; return { x: o.x + d.x * k, y: o.y + d.y * k }; };
  const free = () => {
    scene.traverse((o) => { const m = o as T.Mesh; m.geometry?.dispose(); (Array.isArray(m.material) ? m.material : m.material ? [m.material] : []).forEach((x) => { const q = x as T.MeshPhysicalMaterial; q.map?.dispose(); q.alphaMap?.dispose(); q.dispose(); }); });
    env.dispose(); r.dispose(); r.forceContextLoss();
  };
  return { r, scene, cam, sun, size, aim, at, free };
}
export function canvasTex(w: number, h: number, paint: (g: CanvasRenderingContext2D) => void, aniso = 8) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d')!);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = aniso; return t;
}
/* a wall with a pool of light on it, so the background is never one flat colour */
export const pool = (mid: string, far: string, x = 0.4, y = 0.36) => canvasTex(512, 512, (g) => { const G = g.createRadialGradient(512 * x, 512 * y, 10, 512 * x, 512 * y, 330); G.addColorStop(0, mid); G.addColorStop(1, far); g.fillStyle = G; g.fillRect(0, 0, 512, 512); });
export { T };
