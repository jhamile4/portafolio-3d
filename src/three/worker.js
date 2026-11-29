/**
 * Web Worker del 3D. Recibe el canvas ya transferido (OffscreenCanvas) y dibuja la escena
 * en este hilo aparte: crear el contexto WebGL, leer el .glb, compilar shaders y renderizar
 * no ocupan el hilo principal, que queda libre para el scroll, GSAP y los clics.
 * El hilo principal solo le envía mensajes pequeños: estado del scroll, mouse y tamaño.
 */
import { createScene } from './scene.js';

// Algunos navegadores no tienen requestAnimationFrame dentro de workers.
if (!self.requestAnimationFrame) {
  self.requestAnimationFrame = (cb) => setTimeout(() => cb(performance.now()), 16);
  self.cancelAnimationFrame = (id) => clearTimeout(id);
}

let ctrl = null;
let running = true;

self.onmessage = async ({ data }) => {
  switch (data.type) {
    case 'init':
      try {
        ctrl = await createScene(data.canvas, data.options);
        ctrl.setRunning(running);
        self.postMessage({ type: 'ready' });
      } catch (err) {
        self.postMessage({ type: 'error', message: String(err) });
      }
      break;
    case 'state':
      if (ctrl) Object.assign(ctrl.state, data.state);
      break;
    case 'pointer':
      if (ctrl) Object.assign(ctrl.pointer, data.pointer);
      break;
    case 'resize':
      ctrl?.resize(data.width, data.height);
      break;
    case 'running':
      running = data.running;
      ctrl?.setRunning(running);
      break;
  }
};
