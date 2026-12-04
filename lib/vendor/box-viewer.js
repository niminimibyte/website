/**
 * Noisy Moves: 3D box viewer (Fifty Shades of Blue, Blurt)
 * ES module built on three.js r170 (MIT). See README.md for setup.
 *
 *   import { createBoxViewer } from './box-viewer.js';
 *   const viewer = createBoxViewer(document.querySelector('#box'), { model: 'fsob' });
 *   viewer.show('blurt');   // switch to the other box
 *   viewer.dispose();       // clean up, e.g. when a single-page-app route unmounts
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

/** The boxes this viewer knows. `dir` is relative to `assetsBase`. */
export const MODELS = {
  fsob:  { name: 'Fifty Shades of Blue', dir: 'textures/fsob/',  foil: true,  rim: 0x0b2557 },
  blurt: { name: 'Blurt',                dir: 'textures/blurt/', foil: false, rim: 0xe7b400 },
};

// Box size in millimetres (rigid telescope box, vendor keyline "Resize 02")
const W = 70.75, D = 100.75, H = 42;     // lid: top 70.75 × 100.75, walls 42
const BW = 64.75, BD = 94.75, BH = 40;   // base: bottom 64.75 × 94.75, walls 40
const NOTCH_FACES = new Set(['lid_right', 'lid_left']);   // these carry the R10 thumb-notch cut-out (PNG alpha)
const FACES = ['lid_top', 'lid_front', 'lid_back', 'lid_right', 'lid_left', 'base_bottom', 'base_right', 'base_left'];

/**
 * Mount a 3D box viewer into `container` (any element with a size; the canvas fills it).
 * @param {HTMLElement} container
 * @param {object}  [options]
 * @param {'fsob'|'blurt'} [options.model='fsob']  box shown first
 * @param {string}  [options.assetsBase]   URL of the folder that holds `textures/` (default: next to this file)
 * @param {boolean} [options.autoRotate]   slow turn until the visitor grabs the box (default: on, off for reduced motion)
 * @param {number}  [options.autoRotateSpeed=0.8]
 * @param {boolean} [options.zoom=false]   scroll / pinch to zoom; leave off inside a scrolling page so the wheel still scrolls it
 * @param {boolean} [options.preload=true] load the other box in the background once the first is showing
 * @param {(s:{state:'loading'|'ready'|'error', model:string, error?:Error})=>void} [options.onStatus]
 */
export function createBoxViewer(container, options = {}) {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const opts = {
    model: 'fsob',
    assetsBase: new URL('/boxes/', window.location.href).href,   // site copy: textures live in public/boxes/
    autoRotate: !reduceMotion,
    autoRotateSpeed: 0.8,
    zoom: false,
    preload: true,
    onStatus: () => {},
    ...options,
  };
  if (!MODELS[opts.model]) throw new Error(`Unknown model "${opts.model}"`);

  // ---- renderer, scene, camera
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });   // transparent: the page background shows through
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;   // keeps the printed colours true
  const canvas = renderer.domElement;
  canvas.style.cssText = 'display:block;width:100%;height:100%;outline:none;cursor:grab;touch-action:pan-y';
  container.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 1, 6000);
  const target = new THREE.Vector3(0, 19, 0);
  const controls = new OrbitControls(camera, canvas);
  controls.target.copy(target);
  controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.enablePan = false; controls.enableZoom = opts.zoom;
  controls.minDistance = 150; controls.maxDistance = 800;
  controls.autoRotate = opts.autoRotate; controls.autoRotateSpeed = opts.autoRotateSpeed;
  const stopAutoRotate = () => { controls.autoRotate = false; };
  controls.addEventListener('start', stopAutoRotate);

  // ---- lighting: a bright photo studio for the foil to reflect, matte paper barely reflects it
  const env = (() => {
    const s = new THREE.Scene();
    s.add(new THREE.Mesh(new THREE.SphereGeometry(60, 32, 16),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(0.45, 0.46, 0.48), side: THREE.BackSide })));
    const panel = (w, h, p, k) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k * 0.97, k * 0.92), side: THREE.DoubleSide }));
      m.position.set(...p); m.lookAt(0, 0, 0); s.add(m);
    };
    panel(40, 16, [-26, 30, 22], 10); panel(10, 48, [40, 6, -8], 6); panel(56, 10, [0, 42, -20], 4);
    panel(16, 40, [-40, 4, -26], 4); panel(44, 44, [0, 50, 0], 3); panel(30, 30, [0, -34, 30], 0.6);
    panel(14, 44, [-38, 6, 18], 4.8); panel(44, 12, [10, 10, 44], 4.2);
    const pm = new THREE.PMREMGenerator(renderer);
    const tex = pm.fromScene(s, 0.03).texture;
    pm.dispose();
    s.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
    return tex;
  })();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x9aa0aa, 1.1));
  const key = new THREE.DirectionalLight(0xffffff, 2.1);
  key.position.set(-120, 240, 170); scene.add(key);

  // ---- soft contact shadow under the box
  const shadowTexture = (a) => {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d'), grd = g.createRadialGradient(128, 128, 6, 128, 128, 128);
    grd.addColorStop(0, `rgba(20,24,34,${a})`); grd.addColorStop(0.5, `rgba(20,24,34,${a * 0.45})`); grd.addColorStop(1, 'rgba(20,24,34,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  };
  for (const [sx, sz, a, y] of [[2.1, 1.75, 0.32, -0.4], [1.2, 1.15, 0.5, -0.3]]) {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(W * sx, D * sz),
      new THREE.MeshBasicMaterial({ map: shadowTexture(a), transparent: true, depthWrite: false }));
    s.rotation.x = -Math.PI / 2; s.position.y = y; scene.add(s);
  }

  // ---- textures and models
  const loader = new THREE.TextureLoader();
  const aniso = renderer.capabilities.getMaxAnisotropy();
  // fetch → blob keeps working under strict Content-Security-Policies and reports missing files clearly
  const loadTexture = async (path) => {
    const url = new URL(path, opts.assetsBase).href;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Texture failed to load (${res.status}): ${url}`);
    const blobUrl = URL.createObjectURL(await res.blob());
    try {
      const t = await loader.loadAsync(blobUrl);
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t;
    } finally { URL.revokeObjectURL(blobUrl); }
  };

  async function buildModel(id) {
    const cfg = MODELS[id];
    const mats = {};
    await Promise.all(FACES.map(async (f) => {
      const notch = NOTCH_FACES.has(f);
      const map = await loadTexture(`${cfg.dir}${f}_color.${notch ? 'png' : 'jpg'}`);
      const paper = new THREE.MeshPhysicalMaterial({ map, roughness: 0.88, metalness: 0, specularIntensity: 0.35,
        envMap: env, envMapIntensity: 0.25, alphaTest: notch ? 0.5 : 0 });
      const foil = cfg.foil ? new THREE.MeshStandardMaterial({ map: await loadTexture(`${cfg.dir}${f}_foil.png`),
        transparent: true, depthWrite: false, metalness: 1, roughness: 0.24, envMap: env, envMapIntensity: 1.5,
        polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }) : null;
      mats[f] = { paper, foil };
    }));

    const group = new THREE.Group();
    const face = (name, w, h, place) => {
      const geo = new THREE.PlaneGeometry(w, h);
      const m = new THREE.Mesh(geo, mats[name].paper); place(m); group.add(m);
      if (mats[name].foil) { const f = new THREE.Mesh(geo, mats[name].foil); place(f); group.add(f); }   // gold foil layer
    };
    face('lid_top',   W, D, m => { m.rotation.x = -Math.PI / 2; m.position.set(0, H, 0); });
    face('lid_front', W, H, m => m.position.set(0, H / 2, D / 2));
    face('lid_back',  W, H, m => { m.rotation.y = Math.PI; m.position.set(0, H / 2, -D / 2); });
    face('lid_right', D, H, m => { m.rotation.y = Math.PI / 2; m.position.set(W / 2, H / 2, 0); });
    face('lid_left',  D, H, m => { m.rotation.y = -Math.PI / 2; m.position.set(-W / 2, H / 2, 0); });
    // base walls sit 3 mm inside the lid; the thumb notches reveal them
    face('base_right', BD, BH, m => { m.rotation.y = Math.PI / 2; m.position.set(BW / 2, BH / 2, 0); });
    face('base_left',  BD, BH, m => { m.rotation.y = -Math.PI / 2; m.position.set(-BW / 2, BH / 2, 0); });
    // underside: lid rim, the gap, then the printed base bottom as seen from below
    const flat = (w, h, color, y) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
        new THREE.MeshPhysicalMaterial({ color, roughness: 0.9, specularIntensity: 0.35, envMap: env, envMapIntensity: 0.25 }));
      m.rotation.x = Math.PI / 2; m.position.y = y; group.add(m);
    };
    flat(W, D, cfg.rim, 0);
    flat(BW + 1, BD + 1, 0x15171d, -0.03);
    const below = new THREE.Matrix4().makeBasis(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, -1, 0));
    face('base_bottom', BW, BD, m => { m.quaternion.setFromRotationMatrix(below); m.position.y = -0.06; });
    // cut edge of the board around each thumb notch
    const edge = new THREE.MeshStandardMaterial({ color: 0x2b2d33, roughness: 0.95, side: THREE.DoubleSide });
    for (const s of [1, -1]) {
      const e = new THREE.Mesh(new THREE.CylinderGeometry(10, 10, 2.2, 48, 1, true, 0, Math.PI), edge);
      e.rotation.z = Math.PI / 2; e.position.set(s * (W / 2 - 1.1), 0, 0); group.add(e);
    }
    return group;
  }

  const built = {}, pending = {};
  let current = opts.model, disposed = false;
  function load(id) {
    if (!pending[id]) {
      pending[id] = buildModel(id).then((g) => {
        if (disposed) return null;
        built[id] = g; g.visible = current === id; scene.add(g);
        if (current === id) opts.onStatus({ state: 'ready', model: id });
        return g;
      }).catch((error) => {
        delete pending[id];                                   // allow a retry
        if (current === id) opts.onStatus({ state: 'error', model: id, error });
        console.error('[box-viewer]', error);
      });
    }
    return pending[id];
  }
  function show(id) {
    if (!MODELS[id]) throw new Error(`Unknown model "${id}"`);
    current = id;
    for (const [k, g] of Object.entries(built)) g.visible = k === id;
    if (built[id]) opts.onStatus({ state: 'ready', model: id });
    else { opts.onStatus({ state: 'loading', model: id }); load(id); }
  }

  // ---- sizing: fit the box to the container's shape
  const startDirection = new THREE.Spherical(1, THREE.MathUtils.degToRad(60), THREE.MathUtils.degToRad(36));
  camera.position.setFromSpherical(startDirection).add(target);
  function resize() {
    const w = Math.max(1, container.clientWidth), h = Math.max(1, container.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    const dist = 320 / Math.min(1, camera.aspect / 1.1);
    camera.position.sub(target).setLength(dist).add(target);
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  resize();

  // ---- render loop, paused while the viewer is off-screen
  let raf = 0, onScreen = true;
  const frame = () => { controls.update(); renderer.render(scene, camera); raf = requestAnimationFrame(frame); };
  const start = () => { if (!raf && onScreen && !disposed) raf = requestAnimationFrame(frame); };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  const visibilityObserver = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; onScreen ? start() : stop(); });
  visibilityObserver.observe(container);
  start();

  show(opts.model);
  if (opts.preload) load(opts.model).then(() => { for (const id of Object.keys(MODELS)) load(id); });

  function dispose() {
    disposed = true; stop();
    resizeObserver.disconnect(); visibilityObserver.disconnect();
    controls.removeEventListener('start', stopAutoRotate); controls.dispose();
    scene.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) for (const m of [].concat(o.material)) { if (m.map) m.map.dispose(); m.dispose(); }
    });
    env.dispose(); renderer.dispose(); canvas.remove();
  }

  return {
    show,
    get model() { return current; },
    dispose,
    renderer, scene, camera, controls,
  };
}
