import { defineConfig } from 'vite';

export default defineConfig({
  root: './src',
  build: {
    outDir: '../dist',
    minify: true,
    rollupOptions: {
      output: {
        entryFileNames: 'projectname.js'
      }
    }
  },
});