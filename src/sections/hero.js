/**
 * Hero
 * 1) Entrada: cada línea del nombre sube desde abajo de una "máscara" (overflow: hidden en .line).
 * 2) Parallax: al hacer scroll, el texto gigante del fondo sube más lento que el contenido
 *    y el nombre se desvanece; el modelo 3D también sube (stageState.hero).
 */
import { gsap } from 'gsap';
import { stageState } from '../three/state.js';

export function initHero() {
  const intro = gsap.timeline({ defaults: { ease: 'expo.out', duration: 1.2 } });
  intro
    .from('.hero__title .line__in', { yPercent: 110, stagger: 0.08 })
    .from('.hero__eyebrow, .hero__lead', { y: 24, autoAlpha: 0, stagger: 0.08, duration: 1 }, 0.25)
    .from('.hero__cta .btn', { y: 24, autoAlpha: 0, stagger: 0.08, duration: 1 }, 0.4)
    .from('.nav', { autoAlpha: 0, duration: 1 }, 0.3);

  const scroll = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };

  // Parallax por capas: cada elemento recorre una distancia distinta en el mismo tramo de scroll.
  gsap.to('.hero__bg', { yPercent: -60, ease: 'none', scrollTrigger: scroll });
  gsap.to('.hero__inner', { yPercent: -25, autoAlpha: 0, ease: 'none', scrollTrigger: { ...scroll, end: '80% top' } });
  gsap.to(stageState, { hero: 1, ease: 'none', scrollTrigger: scroll });
}
