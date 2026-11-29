/**
 * Genera public/models/capas.glb: el modelo 3D del hero.
 *
 * El modelo es propio (no descargado): cuatro placas redondeadas apiladas que representan
 * las capas de un sistema (Datos, Dominio, API e Interfaz), cada una con un detalle encima.
 * Se construye con geometrías de Three.js y se exporta a glTF binario (.glb) con GLTFExporter.
 *
 * Uso: npm run model
 */
import { writeFile } from 'node:fs/promises';
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// GLTFExporter usa FileReader (API del navegador) para convertir el Blob final; Node no lo trae.
globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((buffer) => {
      this.result = buffer;
      this.onloadend?.();
    });
  }
};

const scene = new THREE.Scene();
const stack = new THREE.Group();
stack.name = 'stack';
scene.add(stack);

const LAYERS = ['datos', 'dominio', 'api', 'interfaz'];
const GAP = 0.34;

const slabGeometry = new RoundedBoxGeometry(2.4, 0.2, 2.4, 3, 0.09);
const detailMaterial = new THREE.MeshStandardMaterial({ name: 'detalle', color: 0xeeeae2, roughness: 0.4 });

LAYERS.forEach((name, i) => {
  const material = new THREE.MeshStandardMaterial({ name: `material-${name}`, color: 0x16181c, roughness: 0.3, metalness: 0.2 });
  const slab = new THREE.Mesh(slabGeometry, material);
  slab.name = `capa-${name}`;
  slab.position.y = (i - (LAYERS.length - 1) / 2) * GAP;
  stack.add(slab);

  const details = new THREE.Group();
  details.name = `detalle-${name}`;
  details.position.y = 0.1;
  slab.add(details);

  if (name === 'datos') {
    // Cilindros: tablas de una base de datos.
    const cyl = new THREE.CylinderGeometry(0.18, 0.18, 0.12, 24);
    [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]].forEach(([x, z]) => {
      const m = new THREE.Mesh(cyl, detailMaterial);
      m.position.set(x, 0.06, z);
      details.add(m);
    });
  } else if (name === 'dominio') {
    // Esfera central: el núcleo de reglas de negocio.
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.26, 1), detailMaterial);
    m.position.y = 0.2;
    details.add(m);
  } else if (name === 'api') {
    // Fila de pequeños cubos: endpoints.
    const box = new RoundedBoxGeometry(0.22, 0.1, 0.22, 2, 0.03);
    for (let x = -3; x <= 3; x++) {
      const m = new THREE.Mesh(box, detailMaterial);
      m.position.set(x * 0.3, 0.05, 0);
      details.add(m);
    }
  } else {
    // Barras: los bloques de una interfaz.
    const bar = new RoundedBoxGeometry(1.6, 0.06, 0.24, 2, 0.03);
    [-0.55, 0, 0.55].forEach((z, j) => {
      const m = new THREE.Mesh(bar, detailMaterial);
      m.scale.x = 1 - j * 0.25;
      m.position.set(-j * 0.2, 0.03, z);
      details.add(m);
    });
  }
});

const exporter = new GLTFExporter();
const glb = await exporter.parseAsync(scene, { binary: true });
await writeFile(new URL('../public/models/capas.glb', import.meta.url), Buffer.from(glb));
console.log(`capas.glb generado (${(glb.byteLength / 1024).toFixed(1)} KB)`);
