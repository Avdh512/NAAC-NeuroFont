/**
 * Prepare the built app for a Surge deployment.
 *
 * Surge serves `200.html` for unknown paths. The app uses hash routing, so this
 * is only a safety net, but it makes direct links behave predictably.
 * No CNAME is added: a CNAME in `dist` would also be served by GitHub Pages
 * and would break the Pages mirror.
 */
import { copyFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const dist = join(process.cwd(), 'dist');
if (!existsSync(join(dist, 'index.html'))) {
  console.error('dist/index.html is missing. Run `npm run build` first.');
  process.exit(1);
}
copyFileSync(join(dist, 'index.html'), join(dist, '200.html'));
console.log('Surge bundle ready: dist/200.html written.');
console.log('Deploy with: npx surge dist neurofont.surge.sh');
