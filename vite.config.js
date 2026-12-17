import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [{
    name: 'portfolio-resume',
    apply: 'build',
    generateBundle() {
      const fileName = 'Frenzter-Padal-Resume.pdf';
      this.emitFile({ type: 'asset', fileName, source: readFileSync(fileName) });
    },
  }],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three/build/three.module.js')) return 'three-renderer';
          if (id.includes('node_modules/three/build/three.core.js')) return 'three-core';
        },
      },
    },
  },
});
