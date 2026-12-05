/**
 * Build the downloadable font pack from the @fontsource packages.
 *
 *  1. Copy the WOFF2 subsets used by the app into public/fonts/woff2.
 *  2. Convert each WOFF2 to TTF with fontTools (public/fonts/ttf).
 *  3. Write a manifest with sizes + SHA-256 so downloads are verifiable.
 *
 * The generated files are committed, so a normal `npm install` never needs
 * Python. Re-run this script only when the font dependencies change.
 */
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const publicFonts = join(root, 'public', 'fonts');
const woff2Dir = join(publicFonts, 'woff2');
const ttfDir = join(publicFonts, 'ttf');
const licenseDir = join(publicFonts, 'licenses');

const PACKAGES = [
  {
    id: 'neurofont-reading',
    pkg: '@fontsource/atkinson-hyperlegible',
    files: ['atkinson-hyperlegible-latin-400-normal', 'atkinson-hyperlegible-latin-700-normal'],
  },
  {
    id: 'neurofont-literacy',
    pkg: '@fontsource/andika',
    files: ['andika-latin-400-normal', 'andika-latin-700-normal'],
  },
  {
    id: 'neurofont-flow',
    pkg: '@fontsource/lexend',
    files: ['lexend-latin-400-normal', 'lexend-latin-600-normal', 'lexend-latin-700-normal'],
  },
  {
    id: 'baseline-sans',
    pkg: '@fontsource/inter',
    files: ['inter-latin-400-normal', 'inter-latin-700-normal'],
  },
  {
    id: 'neurofont-hindi',
    pkg: '@fontsource/noto-sans-devanagari',
    files: [
      'noto-sans-devanagari-devanagari-400-normal',
      'noto-sans-devanagari-devanagari-600-normal',
    ],
  },
  {
    id: 'hand-homemade',
    pkg: '@fontsource/homemade-apple',
    files: ['homemade-apple-latin-400-normal'],
  },
  {
    id: 'hand-caveat',
    pkg: '@fontsource/caveat',
    files: ['caveat-latin-400-normal', 'caveat-latin-700-normal'],
  },
  {
    id: 'hand-patrick',
    pkg: '@fontsource/patrick-hand',
    files: ['patrick-hand-latin-400-normal'],
  },
  {
    id: 'hand-shadows',
    pkg: '@fontsource/shadows-into-light',
    files: ['shadows-into-light-latin-400-normal'],
  },
  {
    id: 'hand-indie',
    pkg: '@fontsource/indie-flower',
    files: ['indie-flower-latin-400-normal'],
  },
  {
    id: 'hand-kalam',
    pkg: '@fontsource/kalam',
    files: [
      'kalam-latin-400-normal',
      'kalam-devanagari-400-normal',
      'kalam-latin-700-normal',
      'kalam-devanagari-700-normal',
    ],
  },
];

for (const dir of [woff2Dir, ttfDir, licenseDir]) mkdirSync(dir, { recursive: true });

const manifest = {
  generatedAt: new Date().toISOString(),
  license: 'Mixed: SIL OFL 1.1 (10 faces) + Apache-2.0 (Homemade Apple)',
  fonts: [],
};
const copied = [];

for (const entry of PACKAGES) {
  const filesDir = join(root, 'node_modules', ...entry.pkg.split('/'), 'files');
  const licenseSource = join(root, 'node_modules', ...entry.pkg.split('/'), 'LICENSE');
  if (!existsSync(filesDir)) {
    console.error(`! ${entry.pkg} is not installed — skipping`);
    continue;
  }
  if (existsSync(licenseSource)) {
    copyFileSync(licenseSource, join(licenseDir, `${entry.id}.txt`));
  }
  for (const file of entry.files) {
    const source = join(filesDir, `${file}.woff2`);
    if (!existsSync(source)) {
      console.error(`! missing ${file}.woff2 in ${entry.pkg}`);
      continue;
    }
    const target = join(woff2Dir, `${file}.woff2`);
    copyFileSync(source, target);
    const bytes = readFileSync(target);
    copied.push({ entry, file, target, bytes });
  }
}

if (copied.length === 0) {
  console.error('No font files found. Run `npm install` first.');
  process.exit(1);
}

let converted = 0;
try {
  execFileSync('python', [join(root, 'scripts', 'woff2_to_ttf.py')], { stdio: 'inherit' });
  converted = readdirSync(ttfDir).filter((file) => file.endsWith('.ttf')).length;
} catch (error) {
  console.warn('! TTF conversion skipped (python + fontTools + brotli required).');
  console.warn(`  ${error instanceof Error ? error.message : String(error)}`);
}

for (const { entry, file, bytes } of copied) {
  const ttfName = `${file}.ttf`;
  manifest.fonts.push({
    id: entry.id,
    package: entry.pkg,
    license: entry.id === 'hand-homemade' ? 'Apache-2.0' : 'SIL OFL 1.1',
    weight: Number(file.match(/-(\d{3})-normal$/)?.[1] ?? 400),
    woff2: `fonts/woff2/${file}.woff2`,
    ttf: existsSync(join(ttfDir, ttfName)) ? `fonts/ttf/${ttfName}` : null,
    bytes: bytes.byteLength,
    sha256: createHash('sha256').update(bytes).digest('hex'),
  });
}

writeFileSync(join(publicFonts, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
console.log(
  `Font pack ready: ${copied.length} WOFF2 files, ${converted} TTF files, manifest at public/fonts/manifest.json`,
);
console.log('Font licenses copied to public/fonts/licenses/.');
