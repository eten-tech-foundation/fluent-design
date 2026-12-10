import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Published at https://eten-tech-foundation.github.io/fluent-design/v2/
export default defineConfig({
  base: '/fluent-design/v2/',
  build: {
    // One bundle is fine for mockups; silence the size warning.
    chunkSizeWarningLimit: 1500,
  },
  plugins: [react(), tailwindcss()],
  resolve: {
    tsconfigPaths: true,
  },
});
