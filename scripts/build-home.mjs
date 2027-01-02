import { readFile, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';
import postcss from 'postcss';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

const path = 'out/index.html';
const html = await readFile(path, 'utf8');
const bundle = await build({
  entryPoints: ['scripts/home/entry.jsx'],
  outdir: 'out/_next/static/studio',
  entryNames: 'home-[hash]',
  bundle: true, minify: true, format: 'esm', target: 'es2020',
  splitting: false, metafile: true,
  jsx: 'automatic', jsxImportSource: 'preact',
  loader: { '.css': 'empty' },
  alias: {
    react: 'preact/compat', 'react-dom': 'preact/compat',
    'next/image': './scripts/home/image.jsx',
    'next/link': './scripts/home/link.jsx',
    'next/navigation': './scripts/home/navigation.js',
    'next/dynamic': './scripts/home/dynamic.jsx',
  },
});
const entry = Object.keys(bundle.metafile.outputs).find(file => /\/home-.*\.js$/.test(file));
assert.ok(entry, 'Missing homepage runtime');

// Keep initial and interactive styles together, in their original cascade.
// Exclude only rules that require classes absent from every homepage source.
// Dynamic classes (menus, product states, assistant, etc.) are retained.
const inputs = Object.keys(bundle.metafile.inputs).filter(file => file.startsWith('src/') && /\.[jt]sx?$/.test(file));
const markup = html.split('<script src="/_next/static/chunks/webpack')[0];
const source = [markup, ...await Promise.all(inputs.map(file => readFile(file, 'utf8')))].join('\n');
const keep = /^(?:is-|has-|muse-|mobile-|mega-|desktop-|store-|home-|product-|search-|cart-|social-|btn-)/;
const sheets = [...html.matchAll(/<link rel="stylesheet" href="(\/_next\/static\/css\/[^"]+)"[^>]*>/g)];
assert.ok(sheets.length);
const css = postcss.parse((await Promise.all(sheets.map(match => readFile('out' + match[1], 'utf8')))).join('\n'));
css.walkRules(rule => {
  if (/:(is|not|has|where)\(/.test(rule.selector) || rule.selector.includes('\\')) return;
  if (rule.selectors.every(selector => [...selector.matchAll(/\.([a-zA-Z_][\w-]*)/g)].some(([, name]) =>
    !keep.test(name) && !source.includes(name)))) rule.remove();
});
css.walkAtRules(rule => { if (rule.nodes?.length === 0) rule.remove(); });
const styles = css.toString();
const sheet = '/_next/static/studio/home-' + createHash('sha256').update(styles).digest('hex').slice(0, 16) + '.css';
await writeFile('out' + sheet, styles);

// Keep the exported metadata, JSON-LD, responsive preloads and rendered HTML.
// Fail the build on unfamiliar Next output instead of shipping two runtimes.
const page = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, script =>
  script.startsWith('<script src="/_next/static/') || /^<script>\(?self\.__next_f/.test(script) ? '' : script)
  .replace(/<link rel="preload" as="script"[^>]*>/g, '')
  .replace(/<link rel="stylesheet"[^>]*>/g, '')
  .replace(/<!--(?:\/?\$| )?-->/g, '')
  .replace('</head>', '<link rel="stylesheet" href="' + sheet + '"><script type="module" src="' + entry.slice(3) + '"></script></head>')
  .replace('<div class="store-announcement">', '<div id="studio-home" style="display:contents">$&')
  .replace('</body>', '</div></body>');
assert.ok(page.includes('id="studio-home"') && page.includes('application/ld+json') &&
  page.includes('type="module"') && !page.includes('/_next/static/chunks/') && !page.includes('__next_f'));
await writeFile(path, page);
console.log('Static homepage', page.length, 'characters, entry', entry);
