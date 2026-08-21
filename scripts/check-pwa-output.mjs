import { access, readFile } from 'node:fs/promises';

const required = [
  'dist/index.html',
  'dist/manifest.webmanifest',
  'dist/sw.js',
  'dist/icons/icon.svg',
  'dist/icons/icon-maskable.svg',
  'dist/_headers',
  'dist/_redirects',
];
await Promise.all(required.map((file) => access(file)));
const manifest = JSON.parse(
  await readFile('dist/manifest.webmanifest', 'utf8'),
);
if (manifest.display !== 'standalone' || manifest.icons.length < 2)
  throw new Error('PWA manifest is incomplete.');
const worker = await readFile('dist/sw.js', 'utf8');
if (!worker.includes('caches.open') || !worker.includes('/index.html'))
  throw new Error('Service worker output is incomplete.');
console.log('PASS PWA output, manifest, icons, fallback, and headers');
