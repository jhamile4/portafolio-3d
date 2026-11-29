/**
 * Línea de tiempo: la línea turquesa crece (scaleY de 0 a 1) al ritmo del scroll
 * y cada experiencia entra desde la izquierda cuando la línea llega a ella.
 * scaleY se anima en la GPU (transform), no cambia el layout: no provoca CLS.
 */
import { gsap } from 'gsap';

export function initExperience() {
  gsap.fromTo(
    '.exp__line span',
    { scaleY: 0 },
    { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.exp__list', start: 'top 70%', end: 'bottom 60%', scrub: true } },
  );

  gsap.utils.toArray('.exp__item').forEach((item) => {
    gsap.from(item, { x: -40, autoAlpha: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: item, start: 'top 75%', once: true } });
  });
}
