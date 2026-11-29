/**
 * Cintas de tecnologías en bucle infinito.
 * - Se duplica el contenido y se mueve -50 %: cuando termina, la copia está exactamente donde
 *   empezó el original, así el salto al reiniciar es invisible.
 * - La velocidad del scroll acelera las cintas y las inclina (skew) un poco; luego vuelven solas.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function initMarquee() {
  const loops = gsap.utils.toArray('.marquee').map((marquee) => {
    const row = marquee.querySelector('.marquee__row');
    const copy = row.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    marquee.append(copy);
    const dir = Number(marquee.dataset.direction);
    const tween = gsap.fromTo(marquee, { xPercent: dir > 0 ? 0 : -50 }, { xPercent: dir > 0 ? -50 : 0, duration: 40, ease: 'none', repeat: -1 });
    return { marquee, tween };
  });

  const skewTo = gsap.quickTo('.marquee', 'skewX', { duration: 0.6, ease: 'power3' });
  let resetCall;

  ScrollTrigger.create({
    trigger: '.stack',
    start: 'top bottom',
    end: 'bottom top',
    onUpdate(self) {
      const v = self.getVelocity(); // píxeles por segundo
      const boost = gsap.utils.clamp(1, 5, 1 + Math.abs(v) / 400);
      loops.forEach(({ tween }) => gsap.to(tween, { timeScale: boost, duration: 0.2, overwrite: true }));
      skewTo(gsap.utils.clamp(-8, 8, v / -250));
      resetCall?.kill();
      resetCall = gsap.delayedCall(0.15, () => {
        loops.forEach(({ tween }) => gsap.to(tween, { timeScale: 1, duration: 1, overwrite: true }));
        skewTo(0);
      });
    },
  });
}
