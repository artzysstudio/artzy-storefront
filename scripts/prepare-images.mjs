import { mkdir, readFile, writeFile, readdir, unlink } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import sharp from 'sharp';

// The static export has no Next image server. Emit real, content-addressed
// files during the build, with the original always available as a fallback.
const folder = 'public/studio-media';
const index = 'src/data/compiled-media.json';
const sources = {};
const emitted = new Set();
await mkdir(folder, { recursive: true });
const theme = [
  'images/homepage-handmade-hero.webp', 'images/artzy-studio-logo.png',
  'images/gift-packages-hero.webp', 'assets/painting_1.png',
  'images/name-plates-hero-v2.webp', 'images/digital-hero-v3.webp',
  'images/caricature-hero-v2.webp', 'images/business-hero-v2.webp',
  'images/artzy-world-hero-v2.webp', 'images/deepti_portrait.jpg',
];
async function optimise(source, input, sizes, quality) {
  const image = sharp(input, { limitInputPixels: 40000000 }).rotate();
  const { width, pages } = await image.metadata();
  if (!width || pages > 1) return;
  const versions = [];
  for (const size of new Set(sizes.map(size => Math.min(size, width)))) {
    const { data, info } = await image.clone().resize({ width: size, withoutEnlargement: true })
      .webp({ quality, effort: 4 }).toBuffer({ resolveWithObject: true });
    const file = createHash('sha256').update(data).digest('hex').slice(0, 20) + '.webp';
    await writeFile(folder + '/' + file, data);
    emitted.add(file);
    versions.push({ src: '/studio-media/' + file, width: info.width });
  }
  sources[source] = versions;
}

for (const file of theme) {
  const logo = file.includes('studio-logo');
  const hero = file.includes('homepage-handmade');
  const input = hero ? 'images/homepage-handmade-hero-source.png' : file;
  await optimise('/' + file, await readFile('public/' + input),
    logo ? [168, 256] : hero ? [480, 720, 960, 1536] : [384, 640, 960],
    logo ? 94 : hero ? 82 : 78);
}

// Only use public first-party cover photos. Never ship stock or prices here.
const origin = 'https://media.artzysstudio.in';
const products = JSON.parse(await readFile('src/data/erp-products.json', 'utf8'));
const covers = new Set();
for (const product of products) {
  const cover = product.images?.[0] || product.cover_image;
  if (!cover || product.quantity <= 0 || product.availability === 'out_of_stock') continue;
  try {
    const url = new URL(cover, origin);
    if (url.origin === 'https://cdn.artzysstudio.in') url.hostname = 'media.artzysstudio.in';
    if (url.origin === origin && !url.username && !url.password && !url.search && !url.hash) covers.add(url.href);
  } catch { /* Unknown media remains with the storefront URL validator. */ }
}
const queue = Array.from(covers);
const retries = new Set();
const deadline = Date.now() + 80000;
async function worker() {
  while (queue.length && Date.now() < deadline) {
    const source = queue.shift();
    try {
      const response = await fetch(source, { redirect: 'error', signal: AbortSignal.timeout(14000) });
      if (!response.ok || !response.headers.get('content-type')?.startsWith('image/')) throw Error('Invalid cover');
      await optimise(source, Buffer.from(await response.arrayBuffer()), [396, 672], 82);
    } catch {
      if (!retries.has(source)) {
        retries.add(source);
        queue.push(source);
      } else {
        console.warn('Cover thumbnail unavailable. Keeping original for', source);
      }
    }
  }
}
await Promise.all(Array.from({ length: 4 }, worker));
const sorted = Object.fromEntries(Object.keys(sources).sort().map(key => [key, sources[key]]));
await writeFile(index, JSON.stringify(sorted, null, 2) + '\n');
for (const file of await readdir(folder)) {
  if (/^[a-f0-9]{20}\.webp$/.test(file) && !emitted.has(file)) await unlink(folder + '/' + file);
}
console.log('Responsive media prepared for', Object.keys(sources).length - theme.length, 'of', covers.size, 'covers and', theme.length, 'studio images.');
