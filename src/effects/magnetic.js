/**
 * Botones magnéticos: al acercar el mouse, el botón se desplaza hacia el puntero
 * y su texto se mueve un poco más (dos capas a distinta velocidad = sensación de profundidad).
 * Al salir vuelve a su lugar con un rebote elástico.
 */
import { gsap } from 'gsap';

export function initMagnetic() {
  if (!matchMedia('(pointer: fine)').matches) return;

  document.querySelectorAll('[data-magnetic]').forEach((el) => {
    const label = el.querySelector('span');
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3' });
    const lx = label && gsap.quickTo(label, 'x', { duration: 0.6, ease: 'power3' });
    const ly = label && gsap.quickTo(label, 'y', { duration: 0.6, ease: 'power3' });

    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      xTo(dx * 0.3);
      yTo(dy * 0.4);
      lx?.(dx * 0.15);
      ly?.(dy * 0.2);
    });

    el.addEventListener('pointerleave', () => {
      gsap.to(label ? [el, label] : el, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.4)', overwrite: true });
    });
  });
}
