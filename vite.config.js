import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    target: 'es2020',
    // El chunk de Three.js pesa ~640 KB sin comprimir, pero se carga de forma diferida.
    chunkSizeWarningLimit: 700,
  },
  // El worker del 3D se compila como módulo ES (import/export dentro del worker).
  worker: { format: 'es' },
});
