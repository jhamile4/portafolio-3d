/**
 * Estado que comparten las animaciones de scroll (GSAP) y la escena 3D.
 * GSAP escribe aquí y la escena lo lee en cada fotograma: así la escena puede cargarse
 * más tarde (carga diferida) sin que las secciones dependan de ella.
 */
export const stageState = {
  hero: 0, // 0 → 1 mientras el hero sale de la pantalla
  explode: 0, // 0 = capas juntas, 1 = capas separadas
  spin: 0, // giro extra del modelo según el avance de la sección de capas
  active: -1, // capa resaltada (0 a 3), -1 = ninguna
  visible: true, // false cuando el escenario ya no se ve: se pausa el render
};
