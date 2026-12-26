import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it } from 'node:test';

const WEB_DIR = resolve(import.meta.dirname, '..');
const SOURCE_HTML = resolve(WEB_DIR, 'index.html');
const BUILT_HTML = resolve(WEB_DIR, 'dist/client/index.html');

function extractLinkTags(html) {
  return [...html.matchAll(/<link\b[^>]*>/gi)].map((match) => match[0]);
}

function getAttr(tag, name) {
  const regex = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i');
  const match = tag.match(regex);
  if (!match) return null;
  return match[1] ?? match[2] ?? match[3] ?? '';
}

function stripNoscriptBlocks(html) {
  return html.replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, '');
}

function extractNoscriptBlocks(html) {
  return [...html.matchAll(/<noscript\b[^>]*>([\s\S]*?)<\/noscript>/gi)].map((match) => match[1]);
}

function assertAsyncGoogleFonts(html, label) {
  const htmlWithoutNoscript = stripNoscriptBlocks(html);
  const activeLinks = extractLinkTags(htmlWithoutNoscript);
  const googleFontLinksOutsideNoscript = activeLinks.filter((tag) =>
    (getAttr(tag, 'href') ?? '').includes('fonts.googleapis.com/css')
  );

  // Fail if any render-blocking Google Fonts rel="stylesheet" exists outside <noscript>
  const blockingStylesheets = googleFontLinksOutsideNoscript.filter(
    (tag) => (getAttr(tag, 'rel') ?? '').toLowerCase() === 'stylesheet'
  );
  assert.equal(
    blockingStylesheets.length,
    0,
    `${label}: found render-blocking Google Fonts <link rel="stylesheet"> outside <noscript>: ${blockingStylesheets.join(', ')}`
  );

  // Confirm async preload link exists outside <noscript>
  const preloadLinks = googleFontLinksOutsideNoscript.filter(
    (tag) =>
      (getAttr(tag, 'rel') ?? '').toLowerCase() === 'preload' &&
      (getAttr(tag, 'as') ?? '').toLowerCase() === 'style'
  );
  assert.equal(
    preloadLinks.length,
    1,
    `${label}: expected exactly one Google Fonts <link rel="preload" as="style"> outside <noscript>`
  );

  const preloadTag = preloadLinks[0];
  const preloadHref = getAttr(preloadTag, 'href');
  assert.ok(preloadHref, `${label}: preload link must have an href`);
  assert.ok(
    preloadHref.includes('display=swap'),
    `${label}: Google Fonts URL must keep display=swap`
  );

  // CSP script-src 'self' 환경: 인라인 onload 핸들러는 차단되므로 외부 스크립트로 이관해야 합니다.
  const onloadAttr = getAttr(preloadTag, 'onload') ?? '';
  assert.equal(
    onloadAttr,
    '',
    `${label}: preload link must not use inline onload handler (blocked under CSP script-src 'self')`
  );
  const linkId = getAttr(preloadTag, 'id');
  assert.equal(
    linkId,
    'google-fonts-preload',
    `${label}: preload link must carry id google-fonts-preload for the promote script`
  );
  const htmlWithoutNoscriptForScript = stripNoscriptBlocks(html);
  const scriptTags = [...htmlWithoutNoscriptForScript.matchAll(/<script\b[^>]*>/gi)].map((m) => m[0]);
  const fontsInitScripts = scriptTags.filter(
    (tag) => (getAttr(tag, 'src') ?? '').includes('fonts-init.js')
  );
  assert.equal(
    fontsInitScripts.length,
    1,
    `${label}: expected exactly one external /fonts-init.js promote script outside <noscript>`
  );

  // Confirm preconnect links are preserved
  const preconnectHrefs = activeLinks
    .filter((tag) => (getAttr(tag, 'rel') ?? '').toLowerCase() === 'preconnect')
    .map((tag) => getAttr(tag, 'href'));
  assert.ok(
    preconnectHrefs.includes('https://fonts.googleapis.com'),
    `${label}: missing preconnect for https://fonts.googleapis.com`
  );
  assert.ok(
    preconnectHrefs.includes('https://fonts.gstatic.com'),
    `${label}: missing preconnect for https://fonts.gstatic.com`
  );

  // Confirm <noscript> fallback loads the exact same Google Fonts stylesheet
  const noscriptLinks = extractNoscriptBlocks(html).flatMap((block) => extractLinkTags(block));
  const noscriptFontStylesheets = noscriptLinks.filter(
    (tag) =>
      (getAttr(tag, 'rel') ?? '').toLowerCase() === 'stylesheet' &&
      getAttr(tag, 'href') === preloadHref
  );
  assert.equal(
    noscriptFontStylesheets.length,
    1,
    `${label}: expected a <noscript> fallback <link rel="stylesheet"> with matching href (${preloadHref})`
  );
}

describe('Google Fonts async preload regression check', () => {
  it('loads Google Fonts asynchronously with a noscript fallback in apps/web/index.html', () => {
    const html = readFileSync(SOURCE_HTML, 'utf8');
    assertAsyncGoogleFonts(html, 'apps/web/index.html');
  });

  it('preserves async Google Fonts preload and noscript fallback in built dist/client/index.html', (t) => {
    if (!existsSync(BUILT_HTML)) {
      t.skip('dist/client/index.html not built yet');
      return;
    }
    const html = readFileSync(BUILT_HTML, 'utf8');
    assertAsyncGoogleFonts(html, 'apps/web/dist/client/index.html');
  });

  it('guards fonts-init.js against missed load events on extreme cache hits', () => {
    const scriptPath = resolve(WEB_DIR, 'public/fonts-init.js');
    assert.ok(existsSync(scriptPath), 'public/fonts-init.js must exist');
    const source = readFileSync(scriptPath, 'utf8');

    // link load listener (normal path)
    assert.ok(
      source.includes("addEventListener('load'"),
      'fonts-init.js must attach a load listener on the preload link'
    );
    // window load fallback: load event fired before external script execution (cache hit)
    assert.ok(
      source.includes("window.addEventListener('load'"),
      'fonts-init.js must fall back to window load when the link load event was missed'
    );
    // already-loaded late execution: promote immediately
    assert.ok(
      source.includes("document.readyState === 'complete'"),
      'fonts-init.js must promote immediately when executed after window load'
    );
    // idempotent guard so fallback cannot churn rel after promotion
    assert.ok(
      source.includes("link.getAttribute('rel') !== 'stylesheet'"),
      'fonts-init.js must guard promotion with an idempotent rel check'
    );
    // no inline event handler pattern remains (CSP script-src self)
    assert.ok(
      !source.includes('onload='),
      'fonts-init.js must not reintroduce inline onload handlers'
    );
  });
});
