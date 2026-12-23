import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const astroDir = path.join(rootDir, 'astro-app');

console.log('--- Building Astro Sub-Routes (DevelopersLab101 & /lab/) ---');
execSync('npm run build', { cwd: astroDir, stdio: 'inherit' });

const astroDist = path.join(astroDir, 'dist');
const destAssetsAstro = path.join(rootDir, 'assets', 'astro');

// Root index.html is maintained directly in the repository root (self-contained).
console.log('  ✓ Preserving self-contained root index.html');

// Self-contained developerslab101/index.html is preserved; only refresh legacy /lab/ redirect.
const destLab = path.join(rootDir, 'lab');
const srcLab = path.join(astroDist, 'lab');
if (fs.existsSync(srcLab)) {
  fs.mkdirSync(destLab, { recursive: true });
  fs.cpSync(srcLab, destLab, { recursive: true });
}

// 3. Copy generated astro assets
fs.mkdirSync(destAssetsAstro, { recursive: true });
fs.cpSync(path.join(astroDist, 'assets', 'astro'), destAssetsAstro, { recursive: true });

// 4. Ensure .nojekyll exists
fs.writeFileSync(path.join(rootDir, '.nojekyll'), '', 'utf8');

console.log('✓ Successfully deployed Astro sub-routes (developerslab101/, lab/, and assets/astro/) while preserving root index.html');
