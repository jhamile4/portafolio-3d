/**
 * Texto que se "enciende" palabra por palabra con el scroll.
 * Se separa el párrafo en <span class="word"> (sin librerías extra) y se anima la opacidad
 * con stagger; scrub ata el avance de la animación a la posición del scroll.
 */
import { gsap } from 'gsap';

function splitWords(el) {
  const words = el.textContent.trim().split(/\s+/);
  // Los lectores de pantalla leen la frase completa (texto oculto) y no palabra por palabra.
  el.innerHTML =
    `<span class="sr-only">${words.join(' ')}</span>` +
    words.map((w) => `<span class="word" aria-hidden="true">${w}</span>`).join(' ');
  return el.querySelectorAll('.word');
}

export function initAbout() {
  document.querySelectorAll('[data-reveal-words]').forEach((el) => {
    const words = splitWords(el);
    gsap.fromTo(
      words,
      { opacity: 0.12 },
      { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true } },
    );
  });
}
