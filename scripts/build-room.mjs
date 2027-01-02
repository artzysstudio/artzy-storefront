import { build } from 'esbuild';

// The existing room visualiser is a separate static app. Bundle the same
// version picker used by the storefront without changing its vendor bundle.
await build({
  entryPoints: ['scripts/room.jsx'],
  outfile: 'public/artzy-world/preview/creative/room.js',
  bundle: true, minify: true, format: 'esm', target: 'es2020',
  jsx: 'automatic', jsxImportSource: 'preact',
  alias: {react: 'preact/compat', 'react-dom': 'preact/compat'},
});
