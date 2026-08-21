import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const outputDirectory = join(process.cwd(), 'dist');
const manifestPath = join(outputDirectory, '.vite', 'manifest.json');
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const entry = Object.values(manifest).find((chunk) => chunk.isEntry);

if (!entry) throw new Error('Vite entry chunk was not found.');

const gzipSize = (relativePath) =>
  gzipSync(readFileSync(join(outputDirectory, relativePath))).byteLength;
const visited = new Set();
const initialFiles = new Set();

function collectInitial(chunk) {
  if (!chunk || visited.has(chunk.file)) return;
  visited.add(chunk.file);
  initialFiles.add(chunk.file);
  for (const css of chunk.css ?? []) initialFiles.add(css);
  for (const key of chunk.imports ?? []) collectInitial(manifest[key]);
}

collectInitial(entry);

const initialJs = [...initialFiles]
  .filter((file) => file.endsWith('.js'))
  .reduce((sum, file) => sum + gzipSize(file), 0);
const initialCss = [...initialFiles]
  .filter((file) => file.endsWith('.css'))
  .reduce((sum, file) => sum + gzipSize(file), 0);
const assetDirectory = join(outputDirectory, 'assets');
const allJs = readdirSync(assetDirectory).filter((file) =>
  file.endsWith('.js'),
);
const totalJs = allJs.reduce(
  (sum, file) => sum + gzipSize(join('assets', file)),
  0,
);
const largestLazy = Math.max(
  0,
  ...allJs
    .filter((file) => !initialFiles.has(`assets/${file}`))
    .map((file) => gzipSize(join('assets', file))),
);

const budgets = {
  initialJs: 150 * 1024,
  initialCss: 30 * 1024,
  largestLazy: 60 * 1024,
  totalJs: 250 * 1024,
};
const actual = { initialJs, initialCss, largestLazy, totalJs };
let failed = false;

for (const [name, limit] of Object.entries(budgets)) {
  const bytes = actual[name];
  const status = bytes <= limit ? 'PASS' : 'FAIL';
  console.log(
    `${status} ${name}: ${(bytes / 1024).toFixed(1)} KiB / ${(limit / 1024).toFixed(0)} KiB gzip`,
  );
  if (bytes > limit) failed = true;
}

if (statSync(outputDirectory).isDirectory() && failed) process.exitCode = 1;
