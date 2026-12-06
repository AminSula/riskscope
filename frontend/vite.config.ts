/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/** Built files the service worker doesn't need to keep for offline use: the PDF libraries and rare font sets. */
const NOT_OFFLINE = /jspdf|html2canvas|purify|index\.es|cyrillic|greek|vietnamese|\.map$/;

// Writes precache.json, the list of built files (their names change on every build) that the
// service worker (public/sw.js) saves on its first visit, so the app opens offline straight away
function precacheList(): Plugin {
  return {
    name: 'riskscope-precache-list',
    apply: 'build',
    // Runs once the bundle is ready, with every output file name
    generateBundle(_options, bundle) {
      const files = Object.keys(bundle)
        .filter((name) => !NOT_OFFLINE.test(name))
        .map((name) => `/${name}`);
      this.emitFile({ type: 'asset', fileName: 'precache.json', source: JSON.stringify(files) });
    },
  };
}

export default defineConfig({
  plugins: [react(), precacheList()],
  server: {
    // Requests to /api go to the Spring Boot backend, so the browser sees one address and no CORS setup is needed
    proxy: {
      '/api': 'http://localhost:8080',
    },
  },
  css: {
    modules: {
      // Readable class names in DevTools: `.option` in OptionTile.module.scss becomes `OptionTile-module_option_x1y2z`
      generateScopedName: '[name]_[local]_[hash:base64:5]',
    },
  },
  // Vitest: runs the *.test.ts(x) files in a fake browser (jsdom)
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: false,
  },
});
