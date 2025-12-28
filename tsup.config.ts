import { defineConfig } from 'tsup';

export default defineConfig([
  // Node.js build (full features including Node.js streams)
  {
    entry: ['src/index.ts'],
    format: ['cjs', 'esm'],
    dts: true,
    splitting: false,
    sourcemap: true,
    clean: true,
    minify: false,
    treeshake: true,
    target: 'es2022',
    outDir: 'dist',
    shims: true,
  },
  // Browser build (no Node.js stream dependency)
  {
    entry: { 'index.browser': 'src/index.browser.ts' },
    format: ['cjs', 'esm'],
    dts: true,
    splitting: false,
    sourcemap: true,
    clean: false, // Don't clean, we already cleaned in the first build
    minify: false,
    treeshake: true,
    target: 'es2022',
    outDir: 'dist',
    shims: true,
    platform: 'browser',
  },
]);
