/**
 * Cursor personalizado: un punto que sigue al mouse al instante y un anillo que lo sigue con retraso.
 * gsap.quickTo crea una función reutilizable que anima una sola propiedad: es mucho más barato
 * que crear un tween nuevo en cada evento pointermove.
 * Solo se activa con mouse (pointer: fine); en celulares no existe cursor.
 */
import { gsap } from 'gsap';

export function initCursor() {
  if (!matchMedia('(pointer: fine)').matches) return;
  const cursor = document.querySelector('.cursor');
  const dot = cursor.querySelector('.cursor__dot');
  const ring = cursor.querySelector('.cursor__ring');
  document.documentElement.classList.add('has-cursor');

  const dotX = gsap.quickTo(dot, 'x', { duration: 0.1, ease: 'power3' });
  const dotY = gsap.quickTo(dot, 'y', { duration: 0.1, ease: 'power3' });
  const ringX = gsap.quickTo(ring, 'x', { duration: 0.5, ease: 'power3' });
  const ringY = gsap.quickTo(ring, 'y', { duration: 0.5, ease: 'power3' });

  gsap.set(cursor, { autoAlpha: 0 }); // oculto hasta el primer movimiento (si no, aparece en la esquina 0,0)
  let shown = false;

  window.addEventListener(
    'pointermove',
    (e) => {
      if (!shown) {
        shown = true;
        gsap.set([dot, ring], { x: e.clientX, y: e.clientY });
        gsap.to(cursor, { autoAlpha: 1, duration: 0.3 });
      }
      dotX(e.clientX);
      dotY(e.clientY);
      ringX(e.clientX);
      ringY(e.clientY);
    },
    { passive: true },
  );

  // Delegación de eventos: un solo listener para todos los enlaces y botones.
  document.addEventListener('pointerover', (e) => cursor.classList.toggle('is-hover', !!e.target.closest('a, button, [data-tilt]')));
  document.addEventListener('pointerleave', () => gsap.to(cursor, { autoAlpha: 0, duration: 0.3 }));
  document.addEventListener('pointerenter', () => gsap.to(cursor, { autoAlpha: 1, duration: 0.3 }));
}
