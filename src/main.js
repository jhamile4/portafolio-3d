import '@fontsource-variable/bricolage-grotesque';
import './styles/base.css';
import './styles/sections.css';
import './styles/effects.css';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { initSmoothScroll } from './effects/smooth-scroll.js';
import { initCursor } from './effects/cursor.js';
import { initMagnetic } from './effects/magnetic.js';
import { initTilt } from './effects/tilt.js';
import { initCopyEmail } from './effects/copy-email.js';
import { initHero } from './sections/hero.js';
import { initCapas } from './sections/capas.js';
import { initAbout } from './sections/about.js';
import { initWork } from './sections/work.js';
import { initExperience } from './sections/experience.js';
import { initMarquee } from './sections/marquee.js';
import { loadStage } from './three/load-stage.js';

gsap.registerPlugin(ScrollTrigger);
// En móvil la barra de direcciones cambia el alto de la ventana al hacer scroll;
// sin esto ScrollTrigger recalcularía todo en cada cambio y los pins "saltarían".
ScrollTrigger.config({ ignoreMobileResize: true });

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

initCopyEmail();
loadStage({ reduceMotion });

if (!reduceMotion) {
  // Con "reducir movimiento" activado en el sistema no se crea ninguna animación:
  // la página queda como un documento normal, con el modelo 3D quieto.
  document.documentElement.classList.add('js-motion');
  initSmoothScroll();
  initCursor();
  initMagnetic();
  initTilt();
  initHero();
  initCapas();
  initAbout();
  initWork();
  initExperience();
  initMarquee();

  // Cuando la fuente termina de cargar cambia el tamaño del texto: se recalculan las posiciones.
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}
