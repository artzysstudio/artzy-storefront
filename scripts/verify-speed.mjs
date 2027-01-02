import { readFileSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import assert from 'node:assert/strict';

const html = readFileSync('out/index.html', 'utf8');
const css = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map(match => readFileSync('out' + match[1], 'utf8'));
const styles = css.join('\n');
assert.ok(styles.includes('.handmade-hero__image') && styles.includes('.store-header__inner'), 'Initial styles must contain the hero and navigation layout');
assert.ok(!/data:image\/[^;]+;base64,[\w/+]{10000}/.test(styles), 'Remove inline image payloads');
const runtime = html.match(/<script type="module" src="(\/_next\/static\/studio\/home-.*?\.js)"/)?.[1];
assert.ok(runtime && gzipSync(readFileSync('out' + runtime)).length < 60000, 'Keep compressed homepage JS below 60 KB');
assert.ok(['.search-overlay', '.muse-guide', '.product-card', '.mobile-navigation', '.footer'].every(selector => styles.includes(selector)), 'Keep interactive styles');
const size = css.reduce((sum, sheet) => sum + gzipSync(sheet).length, 0);
assert.ok(size < 35000, 'Compressed initial CSS should stay below 35 KB');
const hero = html.match(/<img [^>]*class="handmade-hero__image"[^>]*>/)?.[0];
assert.match(hero, /fetchPriority="high"/i);
assert.match(hero, /srcset=.*720w/i);
const sources = JSON.parse(readFileSync('src/data/compiled-media.json', 'utf8'));
const responsive = sources['/images/homepage-handmade-hero.webp'];
assert.ok(statSync('out' + responsive.find(file => file.width === 720).src).size < 75000);
for (const versions of Object.values(sources)) {
  for (const file of versions) assert.ok(statSync('out' + file.src).size > 0);
}
console.log('Compressed first page CSS', size, 'bytes. Verified responsive image sets', Object.keys(sources).length);

const shop = readFileSync('out/shop/index.html', 'utf8');
assert.ok(shop.includes('class="shop-toolbar"') && shop.includes('aria-label="Loading the studio collection"'),
  'Render the shop toolbar and reserve grid space before live stock arrives');
