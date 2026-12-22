import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const clientDistDir = path.join(repoRoot, 'apps/web/dist/client');
const headersPath = path.join(clientDistDir, '_headers');
const assetsDir = path.join(clientDistDir, 'assets');

function parseHeadersFile(content) {
  const blocks = new Map();
  let currentPath = null;

  for (const rawLine of content.split(/\r?\n/)) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }

    if (!rawLine.startsWith(' ') && !rawLine.startsWith('\t')) {
      currentPath = trimmed;
      if (!blocks.has(currentPath)) {
        blocks.set(currentPath, []);
      }
      continue;
    }

    if (currentPath !== null) {
      blocks.get(currentPath).push(trimmed);
    }
  }

  return blocks;
}

const errors = [];

if (!existsSync(headersPath)) {
  errors.push(`Missing built headers file: ${headersPath}`);
} else {
  const blocks = parseHeadersFile(readFileSync(headersPath, 'utf8'));

  const expectedRules = [
    ['/*', 'X-Content-Type-Options: nosniff'],
    ['/*', 'X-Frame-Options: DENY'],
    ['/*', 'Referrer-Policy: strict-origin-when-cross-origin'],
    ['/*', 'Permissions-Policy: geolocation=(self), camera=(), microphone=()'],
    ['/assets/*', 'Cache-Control: public, max-age=31536000, immutable'],
    ['/data/*', 'Cache-Control: public, max-age=3600, stale-while-revalidate=86400'],
    ['/', 'Cache-Control: no-cache'],
    ['/index.html', 'Cache-Control: no-cache'],
  ];

  for (const [route, expectedHeader] of expectedRules) {
    const routeHeaders = blocks.get(route) ?? [];
    if (!routeHeaders.includes(expectedHeader)) {
      errors.push(`_headers route "${route}" is missing "${expectedHeader}"`);
    }
  }
}

if (!existsSync(assetsDir)) {
  errors.push(`Missing built assets directory: ${assetsDir}`);
} else {
  const assetFiles = readdirSync(assetsDir);
  const jsFiles = assetFiles.filter((file) => file.endsWith('.js'));
  const cssFiles = assetFiles.filter((file) => file.endsWith('.css'));

  if (jsFiles.length < 3) {
    errors.push(
      `Expected split vendor and app JS chunks (>= 3 files) in ${assetsDir}, found ${jsFiles.length}: ${jsFiles.join(', ')}`
    );
  }

  const requiredPatterns = [
    { label: 'vendor-react chunk', pattern: /^vendor-react-[A-Za-z0-9_-]+\.js$/ },
    { label: 'vendor-leaflet chunk', pattern: /^vendor-leaflet-[A-Za-z0-9_-]+\.js$/ },
    { label: 'app entry chunk', pattern: /^index-[A-Za-z0-9_-]+\.js$/ },
  ];

  for (const { label, pattern } of requiredPatterns) {
    if (!jsFiles.some((file) => pattern.test(file))) {
      errors.push(`Missing ${label} matching ${pattern} in ${assetsDir} (found: ${jsFiles.join(', ')})`);
    }
  }

  if (cssFiles.length === 0) {
    errors.push(`Expected at least one CSS asset in ${assetsDir}`);
  }
}

if (errors.length > 0) {
  console.error('Web build verification failed:');
  for (const error of errors) {
    console.error(`  - ${error}`);
  }
  process.exit(1);
}

const jsFiles = readdirSync(assetsDir).filter((file) => file.endsWith('.js'));
console.log(
  `Web build verification passed: _headers Cache-Control rules verified and JS split into ${jsFiles.length} chunks (${jsFiles.join(', ')}).`
);
