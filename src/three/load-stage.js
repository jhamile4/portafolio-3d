/**
 * Carga diferida del 3D.
 * - Three.js (≈160 KB comprimido) no entra en el bundle inicial: se descarga cuando la página
 *   terminó de cargar y el navegador está libre, así el texto del hero se pinta primero (LCP).
 * - Si el navegador soporta OffscreenCanvas, el canvas se "transfiere" a un Web Worker y todo el
 *   trabajo de WebGL ocurre en otro hilo (el hilo principal no se bloquea: mejor TBT e INP).
 * - Si no lo soporta, la misma escena corre en el hilo principal.
 * En ambos casos el resto de la página solo escribe en stageState; este módulo hace el puente.
 */
import { gsap } from 'gsap';
import { stageState } from './state.js';

let bridge = null; // { send(type, payload) } una vez iniciado

export function loadStage({ reduceMotion }) {
  const stage = document.querySelector('.stage');
  const canvas = stage.querySelector('.stage__canvas');
  // Con "ahorro de datos" activado no se descarga el 3D: queda el brillo de respaldo en CSS.
  if (navigator.connection?.saveData) return;

  const options = { width: canvas.clientWidth, height: canvas.clientHeight, dpr: window.devicePixelRatio, reduceMotion };
  const onReady = () => stage.classList.add('is-ready');
  const onError = (err) => console.warn('No se pudo cargar la escena 3D:', err);

  async function start() {
    if ('transferControlToOffscreen' in canvas) {
      const worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
      const offscreen = canvas.transferControlToOffscreen();
      worker.postMessage({ type: 'init', canvas: offscreen, options }, [offscreen]);
      worker.onmessage = ({ data }) => (data.type === 'ready' ? onReady() : onError(data.message));
      bridge = { send: (type, payload) => worker.postMessage({ type, ...payload }) };
    } else {
      try {
        const { createScene } = await import('./scene.js');
        const ctrl = await createScene(canvas, options);
        bridge = {
          send(type, payload) {
            if (type === 'state') Object.assign(ctrl.state, payload.state);
            else if (type === 'pointer') Object.assign(ctrl.pointer, payload.pointer);
            else if (type === 'resize') ctrl.resize(payload.width, payload.height);
            else if (type === 'running') ctrl.setRunning(payload.running);
          },
        };
        ctrl.setRunning(true);
        onReady();
      } catch (err) {
        return onError(err);
      }
    }
    connect(reduceMotion);
  }

  const whenIdle = () => ('requestIdleCallback' in window ? requestIdleCallback(start, { timeout: 2000 }) : setTimeout(start, 300));
  if (document.readyState === 'complete') whenIdle();
  else window.addEventListener('load', whenIdle, { once: true });
}

/** Envía a la escena solo lo que cambió, una vez por fotograma (en el ticker de GSAP). */
function connect(reduceMotion) {
  let sent = '';
  const keys = ['hero', 'explode', 'spin', 'active'];
  gsap.ticker.add(() => {
    const snapshot = keys.map((k) => stageState[k]);
    const id = snapshot.join('|');
    if (id === sent) return;
    sent = id;
    bridge.send('state', { state: Object.fromEntries(keys.map((k, i) => [k, snapshot[i]])) });
  });

  if (!reduceMotion) {
    window.addEventListener(
      'pointermove',
      (e) => bridge.send('pointer', { pointer: { x: (e.clientX / innerWidth) * 2 - 1, y: (e.clientY / innerHeight) * 2 - 1 } }),
      { passive: true },
    );
  }
  const canvas = document.querySelector('.stage__canvas');
  window.addEventListener('resize', () => bridge.send('resize', { width: canvas.clientWidth, height: canvas.clientHeight }));
  const updateRunning = () => bridge.send('running', { running: stageState.visible && !document.hidden });
  document.addEventListener('visibilitychange', updateRunning);
  stageState.onVisibilityChange = updateRunning;
  updateRunning();
}

export function setStageVisible(visible) {
  if (stageState.visible === visible) return;
  stageState.visible = visible;
  stageState.onVisibilityChange?.();
}
