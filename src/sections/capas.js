/**
 * "Cómo construyo": sección fijada (pin) durante 3 pantallas de scroll.
 * - El avance del scroll (0 → 1) separa las capas del modelo 3D y lo hace girar.
 * - El avance se divide en 4 tramos: cada tramo activa una capa (se ilumina en 3D)
 *   y cambia el texto con una transición corta.
 * - Al terminar, el escenario 3D se desvanece y se pausa su render.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { stageState } from '../three/state.js';
import { setStageVisible } from '../three/load-stage.js';

export function initCapas() {
  const steps = gsap.utils.toArray('.capa');
  const bar = document.querySelector('.capas__progress span');
  let current = -1;

  function show(index) {
    if (index === current) return;
    const prev = steps[current];
    const next = steps[index];
    const dir = index > current ? 1 : -1;
    if (prev) gsap.to(prev, { autoAlpha: 0, y: -30 * dir, duration: 0.35, ease: 'power2.in', overwrite: true });
    if (next) {
      next.classList.add('is-active');
      gsap.fromTo(next, { autoAlpha: 0, y: 30 * dir }, { autoAlpha: 1, y: 0, duration: 0.6, delay: prev ? 0.2 : 0, ease: 'expo.out', overwrite: true });
    }
    current = index;
    stageState.active = index;
  }

  ScrollTrigger.create({
    trigger: '.capas',
    pin: '.capas__pin',
    start: 'top top',
    end: '+=300%',
    scrub: true,
    onUpdate(self) {
      const p = self.progress;
      stageState.explode = gsap.utils.clamp(0, 1, p / 0.18); // se abre en el primer 18 % del tramo
      stageState.spin = p;
      gsap.set(bar, { scaleX: p });
      show(Math.min(steps.length - 1, Math.floor(p * steps.length)));
    },
    onLeaveBack() {
      stageState.active = -1;
      stageState.explode = 0;
    },
  });
  show(0);

  // El escenario 3D se apaga cuando la sección "Sobre mí" cubre la pantalla.
  gsap.to('.stage', {
    autoAlpha: 0,
    ease: 'none',
    scrollTrigger: {
      trigger: '.about',
      start: 'top 90%',
      end: 'top 20%',
      scrub: true,
      onLeave: () => setStageVisible(false),
      onEnterBack: () => setStageVisible(true),
    },
  });
}
