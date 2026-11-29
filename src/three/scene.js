/**
 * Escena 3D del hero. Este archivo (y Three.js entero) se carga de forma diferida, después de que
 * la página ya se pintó. Normalmente corre dentro de un Web Worker (ver worker.js).
 */
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  BufferGeometry,
  Color,
  DirectionalLight,
  Float32BufferAttribute,
  Group,
  LineBasicMaterial,
  LineLoop,
  MathUtils,
  HemisphereLight,
  MeshStandardMaterial,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Scene,
  Shape,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const ACCENT = new Color('#3ee6c1');
const INK = new Color('#eeeae2');
const LAYER_NAMES = ['datos', 'dominio', 'api', 'interfaz'];
const GAP_CLOSED = 0.34; // separación vertical con las capas juntas
const GAP_OPEN = 1.0; // separación con las capas abiertas
const FOV = 35;
const CAMERA_DISTANCE = 7.8;

// Cede el hilo al navegador entre pasos pesados: en vez de una tarea larga de cientos
// de milisegundos (que bloquea clics y scroll), quedan varias cortas. Mejora TBT e INP.
const yieldToMain = () => (globalThis.scheduler?.yield ? scheduler.yield() : new Promise((r) => setTimeout(r, 0)));

/**
 * Crea la escena sobre un canvas. No usa window ni document, así funciona igual en el hilo
 * principal (canvas normal) y dentro de un Web Worker (OffscreenCanvas).
 * Devuelve un controlador: quien la usa le pasa el estado del scroll, el mouse y el tamaño.
 */
export async function createScene(canvas, { width, height, dpr, reduceMotion = false }) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: dpr < 2, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(dpr, 1.75));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 50);
  camera.position.set(0, 1.7, CAMERA_DISTANCE);
  camera.lookAt(0, 0, 0);

  // Iluminación barata: una luz ambiental de cielo/suelo y dos direccionales
  // (una cálida de frente y una turquesa de contraluz). Sin mapas de entorno: menos shaders que compilar.
  const hemi = new HemisphereLight('#cfd8e0', '#0b0c0e', 1.1);
  const key = new DirectionalLight('#ffd9a8', 1.6);
  key.position.set(3, 5, 4);
  const rim = new DirectionalLight(ACCENT, 2.2);
  rim.position.set(-4, 1, -3);
  scene.add(hemi, key, rim);

  // Modelo .glb (generado con scripts/build-model.mjs).
  const gltf = await new GLTFLoader().loadAsync('/models/capas.glb');
  await yieldToMain();
  const root = new Group(); // posición en pantalla y escala según el tamaño de ventana
  const spinner = new Group(); // rotación (mouse + scroll)
  const stack = gltf.scene.getObjectByName('stack');
  spinner.add(stack);
  root.add(spinner);
  scene.add(root);

  // Materiales finales: placas oscuras satinadas y detalles claros que brillan (emissive) al activarse.
  const slabMaterial = new MeshStandardMaterial({ color: '#1a1d22', metalness: 0.3, roughness: 0.38 });
  const layers = LAYER_NAMES.map((name) => {
    const slab = stack.getObjectByName(`capa-${name}`);
    slab.material = slabMaterial;
    const detailMaterial = new MeshStandardMaterial({ color: '#8d8a83', roughness: 0.35, metalness: 0.1, emissive: ACCENT, emissiveIntensity: 0 });
    slab.getObjectByName(`detalle-${name}`).traverse((o) => {
      if (o.isMesh) o.material = detailMaterial;
    });
    const outline = createOutline();
    outline.position.y = 0.105;
    slab.add(outline);
    return { slab, detailMaterial, outline, glow: 0 };
  });

  const dust = createDust(width < 900 ? 300 : 700);
  scene.add(dust);

  // Estado que llega desde afuera (scroll y mouse). pointer va de -1 a 1 en cada eje.
  const state = { hero: 0, explode: 0, spin: 0, active: -1 };
  const pointer = { x: 0, y: 0 };

  // Ubica el modelo a la derecha en escritorio y arriba al centro en móvil (pantalla vertical).
  // lift: cuánto sube al salir del hero; drop: cuánto baja al abrirse (para que la capa de arriba no se corte).
  const layout = { x: 0, y: 0, scale: 1, lift: 0, drop: 0 };
  function resize(w, h) {
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const viewH = 2 * Math.tan(MathUtils.degToRad(FOV / 2)) * CAMERA_DISTANCE;
    const viewW = viewH * camera.aspect;
    if (camera.aspect < 0.9) {
      Object.assign(layout, { x: 0, y: viewH * 0.24, scale: Math.min(0.62, viewW / 3.8), lift: 0, drop: viewH * 0.06 });
    } else {
      Object.assign(layout, { x: viewW * 0.25, y: -0.1, scale: Math.min(1, viewW / 10), lift: 0.6, drop: 0.5 });
    }
    if (reduceMotion) render(performance.now());
  }

  const tmp = new Vector3();
  let explode = 0;
  let spin = 0;
  let last = performance.now();

  function render(time) {
    const dt = Math.max(0, Math.min((time - last) / 1000, 0.1));
    last = time;
    const t = time / 1000;
    // "Lerp" (interpolación): cada valor se acerca un poco a su objetivo en cada fotograma.
    // Así el scroll con scrub y el mouse se sienten suaves aunque lleguen a saltos.
    const k = reduceMotion ? 1 : 1 - Math.exp(-dt * 6);
    explode += (state.explode - explode) * k;
    spin += (state.spin - spin) * k;

    root.position.set(layout.x, layout.y + state.hero * layout.lift - explode * layout.drop + (reduceMotion ? 0 : Math.sin(t * 0.9) * 0.06), 0);
    root.scale.setScalar(layout.scale);

    const targetX = 0.32 + pointer.y * 0.12 + explode * 0.05;
    const targetY = -0.6 + spin * Math.PI * 1.1 + pointer.x * 0.3 + (reduceMotion ? 0 : t * 0.08);
    spinner.rotation.x += (targetX - spinner.rotation.x) * k;
    spinner.rotation.y += (targetY - spinner.rotation.y) * k;
    spinner.rotation.z = -0.08;

    const gap = MathUtils.lerp(GAP_CLOSED, GAP_OPEN, explode);
    layers.forEach((layer, i) => {
      layer.slab.position.y = (i - (LAYER_NAMES.length - 1) / 2) * gap;
      const on = state.active === i ? 1 : 0;
      layer.glow += (on - layer.glow) * k;
      layer.detailMaterial.emissiveIntensity = layer.glow * 1.8;
      layer.outline.material.opacity = 0.35 + layer.glow * 0.65;
      tmp.set(1, 1, 1).multiplyScalar(1 + layer.glow * 0.03);
      layer.slab.scale.copy(tmp);
    });

    dust.rotation.y = t * 0.02;
    dust.position.y = state.hero * 0.8;
    renderer.render(scene, camera);
  }

  resize(width, height);
  // compileAsync compila los shaders sin congelar el hilo (extensión KHR_parallel_shader_compile).
  await renderer.compileAsync(scene, camera);
  await yieldToMain();
  render(performance.now());

  return {
    state,
    pointer,
    resize,
    // Bucle de animación: se pausa cuando el escenario no se ve o la pestaña está oculta.
    setRunning(running) {
      renderer.setAnimationLoop(running && !reduceMotion ? render : null);
    },
  };
}

/** Contorno de rectángulo redondeado sobre cada placa (el "brillo" turquesa de la capa activa). */
function createOutline() {
  const s = 1.12;
  const r = 0.08;
  const shape = new Shape();
  shape.moveTo(-s + r, -s);
  shape.lineTo(s - r, -s);
  shape.quadraticCurveTo(s, -s, s, -s + r);
  shape.lineTo(s, s - r);
  shape.quadraticCurveTo(s, s, s - r, s);
  shape.lineTo(-s + r, s);
  shape.quadraticCurveTo(-s, s, -s, s - r);
  shape.lineTo(-s, -s + r);
  shape.quadraticCurveTo(-s, -s, -s + r, -s);
  const points = shape.getPoints(6).map((p) => new Vector3(p.x, 0, p.y));
  const geometry = new BufferGeometry().setFromPoints(points);
  const material = new LineBasicMaterial({ color: ACCENT, transparent: true, opacity: 0.18 });
  return new LineLoop(geometry, material);
}

/** Polvo de partículas alrededor del modelo: da profundidad sin costo (un solo draw call). */
function createDust(count) {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const radius = 4 + Math.random() * 8;
    const theta = Math.random() * Math.PI * 2;
    const y = (Math.random() - 0.5) * 9;
    positions.set([Math.cos(theta) * radius, y, Math.sin(theta) * radius - 3], i * 3);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  const material = new PointsMaterial({ color: INK, size: 0.03, transparent: true, opacity: 0.55, depthWrite: false, blending: AdditiveBlending });
  return new Points(geometry, material);
}
