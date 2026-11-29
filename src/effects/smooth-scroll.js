/**
 * Scroll suave con Lenis, sincronizado con ScrollTrigger.
 * Lenis interpola la posición del scroll; en cada fotograma del ticker de GSAP avanzamos Lenis
 * y le avisamos a ScrollTrigger, así ambos usan el mismo reloj y no hay "saltos".
 * En pantallas táctiles Lenis deja el scroll nativo (se siente mejor en móvil).
 */
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function initSmoothScroll() {
  const lenis = new Lenis({ autoRaf: false, anchors: true, lerp: 0.1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}
