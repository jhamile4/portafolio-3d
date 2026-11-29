/**
 * Convierte las portadas de proyectos a WebP en dos tamaños (640 y 1280 px de ancho)
 * para usarlas con srcset. Las originales vienen del portafolio anterior.
 *
 * Uso: npm run images
 */
import sharp from 'sharp';

const SOURCE = '../mi_portafolio/assets/images';
const NAMES = ['prestafacil', 'control-asistencia', 'crecio', 'strata-erp'];

for (const name of NAMES) {
  for (const width of [640, 1280]) {
    const out = `public/img/${name}-${width}.webp`;
    const info = await sharp(`${SOURCE}/${name}.jpg`).resize({ width }).webp({ quality: 74 }).toFile(out);
    console.log(out, `${(info.size / 1024).toFixed(0)} KB`);
  }
}
