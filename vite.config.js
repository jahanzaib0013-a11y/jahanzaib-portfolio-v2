import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Absolute, not './': /blog/<slug> is a real URL now, and a relative base
  // would resolve its script and style URLs under /blog/ instead of the root.
  base: '/',
  assetsInclude: ['**/*.glb'],
});
