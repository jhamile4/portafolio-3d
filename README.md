# Portafolio 3D · Jhamile Macavilca

Landing personal hecha como demo de **frontend creativo**: hero 3D con Three.js, scroll con parallax,
animaciones con GSAP + ScrollTrigger y micro-interacciones, sin perder rendimiento.

> 🌐 **En vivo:** https://portafolio-3d-navy.vercel.app/ · desplegado en Vercel

La idea de diseño sale de cómo trabajo: **construyo por capas** (datos → dominio → API → interfaz).
El modelo 3D son cuatro placas apiladas; al hacer scroll se separan y se ilumina la capa de la que habla el texto.

## Stack

- **Vite** (build y servidor de desarrollo), HTML5, CSS3 y JavaScript moderno (módulos ES), sin framework.
- **Three.js** para el 3D, con un modelo **`.glb` propio** (generado por script, ver abajo).
- **GSAP + ScrollTrigger** para las animaciones ligadas al scroll.
- **Lenis** para el scroll suave.
- **sharp** para optimizar las imágenes a WebP.

## Estructura

```
src/
├── main.js               arranca todo; si el usuario pide "reducir movimiento" no crea animaciones
├── sections/             un archivo por sección
│   ├── hero.js           entrada del nombre + parallax del hero
│   ├── capas.js          sección fijada: el modelo 3D se abre capa por capa
│   ├── about.js          texto que se enciende palabra por palabra
│   ├── work.js           proyectos con scroll horizontal
│   ├── experience.js     línea de tiempo que se dibuja con el scroll
│   └── marquee.js        cintas de tecnologías que reaccionan a la velocidad del scroll
├── effects/              un archivo por micro-interacción
│   ├── smooth-scroll.js  Lenis sincronizado con ScrollTrigger
│   ├── cursor.js         cursor personalizado
│   ├── magnetic.js       botones magnéticos
│   ├── tilt.js           inclinación 3D de las tarjetas
│   └── copy-email.js     copiar el correo con un clic
├── three/
│   ├── state.js          estado compartido entre el scroll y la escena
│   ├── load-stage.js     carga diferida + puente con el worker
│   ├── worker.js         Web Worker que dibuja la escena (OffscreenCanvas)
│   └── scene.js          la escena: luces, modelo, materiales, partículas y bucle de render
└── styles/               base.css, sections.css, effects.css
scripts/
├── build-model.mjs       genera public/models/capas.glb
└── optimize-images.mjs   convierte las portadas a WebP en 640 y 1280 px
```

## Cómo funciona cada efecto

**Hero 3D (Three.js + `.glb`).** El modelo lo armé con geometrías de Three.js (placas redondeadas,
cilindros, cubos) en `scripts/build-model.mjs` y lo exporté a glTF binario con `GLTFExporter`.
En la página se carga con `GLTFLoader`, se le cambian los materiales y se le agrega un contorno turquesa
y un campo de partículas (`Points`, un solo draw call). El modelo se inclina hacia el mouse y todos los
movimientos usan interpolación (*lerp*): cada fotograma el valor avanza un poco hacia su objetivo, por eso
se siente suave aunque el scroll llegue a saltos.

**3D en un Web Worker.** El canvas se transfiere a un worker con `transferControlToOffscreen()`.
Crear el contexto WebGL, leer el `.glb`, compilar los shaders y renderizar pasan en otro hilo, así el
hilo principal queda libre para el scroll y los clics. El hilo principal solo le manda mensajes pequeños
(avance del scroll, posición del mouse, tamaño de la ventana) y solo cuando cambian. Si el navegador no
soporta OffscreenCanvas, la misma escena corre en el hilo principal.

**Carga diferida.** Three.js (~160 KB comprimido) no está en el bundle inicial (54 KB). Se pide recién
después del evento `load`, cuando el navegador está libre (`requestIdleCallback`). Mientras tanto se ve
un brillo en CSS en el mismo lugar. El render se pausa cuando el modelo ya no se ve o la pestaña está oculta.

**Sección fijada ("Cómo construyo").** ScrollTrigger fija la sección (`pin`) durante 3 pantallas de scroll
con `scrub` (la animación avanza con el scroll). El avance (0 → 1) separa las placas, gira el modelo y se
divide en 4 tramos: cada tramo cambia el texto y enciende una capa del modelo.

**Parallax.** En el hero, el texto gigante del fondo, el contenido y el modelo recorren distancias
distintas en el mismo tramo de scroll. En los proyectos, cada imagen es 15 % más grande que su marco y se
desplaza en sentido contrario: en escritorio con `containerAnimation` (mide la posición dentro del scroll
horizontal) y en móvil en vertical.

**Scroll horizontal.** En escritorio la sección de proyectos se fija y el scroll vertical mueve la fila
de tarjetas en horizontal. `gsap.matchMedia()` crea esa animación solo desde 900 px y la destruye en móvil,
donde las tarjetas quedan en una lista normal.

**Texto que se enciende.** El párrafo se separa en palabras (`<span>`) y la opacidad sube de 0.12 a 1 con
`stagger` atado al scroll. Los lectores de pantalla leen una copia oculta del texto completo.

**Cintas infinitas.** El contenido se duplica y se mueve −50 %: al terminar, la copia está donde empezó el
original y el reinicio no se nota. `getVelocity()` de ScrollTrigger acelera las cintas y las inclina (`skewX`)
según lo rápido que se haga scroll.

**Micro-interacciones.** Cursor con un punto y un anillo que lo sigue con retraso; botones magnéticos que
se acercan al puntero y vuelven con un rebote elástico; tarjetas que se inclinan en 3D; correo que se copia
con un clic y muestra un aviso. Usan `gsap.quickTo`, que reutiliza una sola animación en vez de crear una
nueva en cada movimiento del mouse. Solo se activan con mouse (`pointer: fine`).

**Scroll suave (Lenis).** Lenis interpola el scroll y en cada fotograma del ticker de GSAP se actualiza
ScrollTrigger, así ambos usan el mismo reloj. En pantallas táctiles se deja el scroll nativo.

## Rendimiento y accesibilidad

- **Core Web Vitals:** el texto del hero se pinta sin esperar al 3D (buen LCP), las animaciones usan
  `transform` y `opacity` (no mueven el layout: CLS ≈ 0) y el trabajo pesado está en el worker (TBT bajo).
- **Imágenes:** WebP en dos tamaños con `srcset`, `loading="lazy"` y `width`/`height` fijos.
- **Fuente:** una sola familia variable, autoalojada, con `font-display: swap`.
- **`prefers-reduced-motion`:** si el sistema pide reducir movimiento no se crea ninguna animación ni el
  scroll suave; el modelo 3D se dibuja quieto y la página queda como un documento normal.
- **Ahorro de datos:** con `Save-Data` activado no se descarga el 3D.
- Navegación con teclado (enlace "Saltar al contenido", foco visible) y HTML semántico.

### Lighthouse

Medido con Lighthouse 12 sobre el sitio publicado en Vercel (dos corridas por modo):

| | Performance | Accesibilidad | Buenas prácticas | SEO |
|---|---|---|---|---|
| Escritorio | 100 | 100 | 100 | 100 |
| Móvil (simulado: red 4G lenta y CPU 4× más lenta) | 94–99 | 100 | 100 | 100 |

Escritorio: FCP 0.4–0.5 s · LCP 0.4–0.5 s · TBT 0–30 ms · CLS 0.01.
Móvil: FCP 1.3–1.6 s · LCP 1.3–1.6 s · TBT 130–260 ms · CLS 0.

Antes de mover el 3D al worker, la misma página sacaba 71 en escritorio (TBT de 1.1 s): Lighthouse usa
Chrome sin GPU y compilar los shaders bloqueaba el hilo principal.

## Ejecutar en local

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # genera dist/
npm run preview    # sirve dist/
npm run model      # vuelve a generar el modelo .glb
npm run images     # vuelve a generar las imágenes WebP
```
