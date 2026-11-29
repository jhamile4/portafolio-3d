/**
 * Proyectos
 * - Escritorio: la sección se fija y el scroll vertical mueve la fila de tarjetas en horizontal.
 *   Dentro de cada tarjeta la imagen se desplaza en sentido contrario (parallax interno)
 *   usando containerAnimation: ScrollTrigger mide la posición dentro del movimiento horizontal.
 * - Móvil: lista vertical normal; solo se mantiene el parallax de las imágenes.
 * gsap.matchMedia crea y destruye las animaciones al cambiar el tamaño de pantalla.
 */
import { gsap } from 'gsap';

export function initWork() {
  const track = document.querySelector('.work__track');
  const images = gsap.utils.toArray('.card__media > *');
  const mm = gsap.matchMedia();

  mm.add('(min-width: 900px)', () => {
    const distance = () => track.scrollWidth - window.innerWidth;
    const horizontal = gsap.to(track, {
      x: () => -distance(),
      ease: 'none',
      scrollTrigger: {
        trigger: '.work',
        pin: '.work__pin',
        start: 'top top',
        end: () => `+=${distance()}`,
        scrub: 1,
        invalidateOnRefresh: true, // recalcula la distancia si cambia el ancho de la ventana
      },
    });

    images.forEach((img) => {
      gsap.fromTo(
        img,
        { xPercent: -6 },
        {
          xPercent: 6,
          ease: 'none',
          scrollTrigger: { trigger: img.parentElement, containerAnimation: horizontal, start: 'left right', end: 'right left', scrub: true },
        },
      );
    });
  });

  mm.add('(max-width: 899px)', () => {
    images.forEach((img) => {
      gsap.fromTo(
        img,
        { yPercent: -6 },
        { yPercent: 6, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } },
      );
    });
  });

  // Las tarjetas aparecen al entrar en pantalla (en móvil).
  gsap.utils.toArray('.card').forEach((card) => {
    gsap.from(card, {
      y: 60,
      autoAlpha: 0,
      duration: 1,
      ease: 'expo.out',
      scrollTrigger: { trigger: card, start: 'top 92%', once: true },
    });
  });
}
