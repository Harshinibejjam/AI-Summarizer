import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Tailwind CSS v4 ships an official Vite plugin, so no postcss/tailwind config files are needed.
export default defineConfig({
  plugins: [react(), tailwindcss()],
});
