import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' lets the build be served from any sub-path of an intranet site.
export default defineConfig({
  base: './',
  plugins: [react()],
});
