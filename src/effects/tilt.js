/**
 * Inclinación 3D de las tarjetas: según dónde está el mouse dentro de la tarjeta
 * se rota en X e Y unos grados. transformPerspective le da la profundidad.
 */
import { gsap } from 'gsap';

export function initTilt() {
  if (!matchMedia('(pointer: fine)').matches) return;

  document.querySelectorAll('[data-tilt]').forEach((card) => {
    gsap.set(card, { transformPerspective: 1000 });
    const rx = gsap.quickTo(card, 'rotationX', { duration: 0.5, ease: 'power3' });
    const ry = gsap.quickTo(card, 'rotationY', { duration: 0.5, ease: 'power3' });

    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5; // -0.5 a 0.5
      const py = (e.clientY - r.top) / r.height - 0.5;
      ry(px * 8);
      rx(-py * 8);
    });
    card.addEventListener('pointerleave', () => {
      rx(0);
      ry(0);
    });
  });
}
