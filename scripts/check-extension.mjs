/**
 * Validate the unpacked extension without loading it into a browser.
 * Keeps the manifest, icons, content script and popup in sync in CI.
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const dir = join(root, 'extension');
const manifestPath = join(dir, 'manifest.json');

if (!existsSync(manifestPath)) throw new Error('extension/manifest.json is missing');
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

const errors = [];
if (manifest.manifest_version !== 3) errors.push('manifest_version must be 3');
if (manifest.version !== pkg.version) {
  errors.push(`extension version ${manifest.version} does not match package ${pkg.version}`);
}
if (!Array.isArray(manifest.content_scripts) || manifest.content_scripts.length === 0) {
  errors.push('no content_scripts declared');
}

const required = [
  'popup.html',
  'popup.css',
  'popup.js',
  'content.js',
  'content.css',
  'icons/icon16.png',
  'icons/icon32.png',
  'icons/icon48.png',
  'icons/icon128.png',
  'fonts/atkinson-hyperlegible-latin-400-normal.woff2',
];
for (const file of required) {
  if (!existsSync(join(dir, file))) errors.push(`missing ${file}`);
}

for (const size of [16, 32, 48, 128]) {
  const icon = manifest.icons?.[String(size)];
  if (icon !== `icons/icon${size}.png`)
    errors.push(`icons.${size} must point at icons/icon${size}.png`);
}

// MV3 forbids remote code. Warn on any http URL outside content-script match patterns.
const scripts = ['content.js', 'popup.js']
  .map((file) => readFileSync(join(dir, file), 'utf8'))
  .join('\n');
if (/https?:\/\//.test(scripts)) {
  errors.push('content/popup scripts must not reference remote URLs (MV3 remote-code policy)');
}
if (/eval\s*\(|new Function\s*\(/.test(scripts)) {
  errors.push('content/popup scripts must not use eval or new Function');
}

if (errors.length) {
  console.error('Extension check failed:\n- ' + errors.join('\n- '));
  process.exit(1);
}
console.log(
  `Extension OK: v${manifest.version}, ${required.length} required files, ${manifest.content_scripts.length} content script.`,
);
