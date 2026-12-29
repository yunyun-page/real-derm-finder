import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it } from 'node:test';

const WEB_DIR = resolve(import.meta.dirname, '..');

const TOKEN_CSS = 'src/styles/tokens.css';
const BASE_CSS = 'src/styles/base.css';
const LAYOUT_CSS = 'src/styles/layout.css';
const INTERACTIVE_MAP_CSS = 'src/components/InteractiveMap.css';
const INDEX_HTML = 'index.html';
const MANIFEST = 'public/manifest.webmanifest';
const FAVICON_SVG = 'public/favicon.svg';
const LOGO_SVG = 'public/logo.svg';

const CSS_FILES = [TOKEN_CSS, BASE_CSS, LAYOUT_CSS, INTERACTIVE_MAP_CSS];

const NEW_DESIGN_SYSTEM_HEX = ['#0891b2', '#059669', '#ecfeff', '#164e63', '#e8f1f6', '#a5f3fc'];

const LEGACY_MATCHA_PARCHMENT_HEX = ['#f6f6ee', '#ecece0', '#3f6212', '#141610', '#a3c962'];

const DECORATIVE_LOOP_KEYFRAMES = ['scrollHintBounce', 'pulseRing', 'ambientDrift'];

function readWebFile(relativePath) {
  return readFileSync(resolve(WEB_DIR, relativePath), 'utf8');
}

function stripCssComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

function readCssWithoutComments(relativePath) {
  return stripCssComments(readWebFile(relativePath));
}

function assertIncludesHex(css, hex, label) {
  assert.ok(
    css.toLowerCase().includes(hex.toLowerCase()),
    `${label}: expected design-system token ${hex} to exist`
  );
}

function assertCssTokenValue(css, tokenName, expectedValuePattern, label) {
  const valuePattern = expectedValuePattern.source;
  const regex = new RegExp(
    `${tokenName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*:\\s*${valuePattern}`,
    'i'
  );
  assert.ok(regex.test(css), `${label}: expected ${tokenName} to match ${expectedValuePattern}`);
}

describe('ui-ux-pro-max Neumorphism Calm Cyan design system & motion rules', () => {
  it('defines the MASTER.md Calm Cyan + Health Green palette in tokens.css', () => {
    const tokens = readCssWithoutComments(TOKEN_CSS);

    for (const hex of NEW_DESIGN_SYSTEM_HEX) {
      assertIncludesHex(tokens, hex, TOKEN_CSS);
    }
  });

  it('defines dark-mode background and accent tokens in tokens.css', () => {
    const tokens = readCssWithoutComments(TOKEN_CSS);

    assertIncludesHex(tokens, '#0b1519', `${TOKEN_CSS} dark-mode background`);
    assertIncludesHex(tokens, '#22d3ee', `${TOKEN_CSS} dark-mode primary`);
    assertIncludesHex(tokens, '#34d399', `${TOKEN_CSS} dark-mode accent`);
  });

  it('removes legacy Matcha Parchment hex codes from theme stylesheets and static assets', () => {
    const files = new Map([
      [TOKEN_CSS, readCssWithoutComments(TOKEN_CSS)],
      [INDEX_HTML, readWebFile(INDEX_HTML)],
      [MANIFEST, readWebFile(MANIFEST)],
      [FAVICON_SVG, readWebFile(FAVICON_SVG)],
      [LOGO_SVG, readWebFile(LOGO_SVG)],
    ]);

    for (const [relativePath, content] of files) {
      const lowerContent = content.toLowerCase();
      for (const hex of LEGACY_MATCHA_PARCHMENT_HEX) {
        assert.ok(
          !lowerContent.includes(hex.toLowerCase()),
          `${relativePath}: legacy Matcha Parchment hex ${hex} must not remain`
        );
      }
    }
  });

  it('defines shared motion curve tokens in tokens.css', () => {
    const tokens = readCssWithoutComments(TOKEN_CSS);

    assertCssTokenValue(
      tokens,
      '--ease-out',
      /cubic-bezier\(\s*0\.23\s*,\s*1\s*,\s*0\.32\s*,\s*1\s*\)/i,
      TOKEN_CSS
    );
    assertCssTokenValue(
      tokens,
      '--ease-in-out',
      /cubic-bezier\(\s*0\.77\s*,\s*0\s*,\s*0\.175\s*,\s*1\s*\)/i,
      TOKEN_CSS
    );
    assertCssTokenValue(
      tokens,
      '--ease-drawer',
      /cubic-bezier\(\s*0\.32\s*,\s*0\.72\s*,\s*0\s*,\s*1\s*\)/i,
      TOKEN_CSS
    );
  });

  it('forbids transition: all declarations in tested stylesheets', () => {
    const transitionAllPattern = /\btransition(?:-property)?\s*:[^;]*\ball\b/gi;

    for (const relativePath of CSS_FILES) {
      const css = readCssWithoutComments(relativePath);
      const matches = [...css.matchAll(transitionAllPattern)].map((match) => match[0].trim());
      assert.equal(
        matches.length,
        0,
        `${relativePath}: transition declarations must not use "all": ${matches.join('; ')}`
      );
    }
  });

  it('forbids standalone ease-in timing functions in tested stylesheets', () => {
    const standaloneEaseInPattern = /(?<![a-z-])ease-in(?!-out)\b/gi;

    for (const relativePath of CSS_FILES) {
      const css = readCssWithoutComments(relativePath);
      const matches = [...css.matchAll(standaloneEaseInPattern)].map((match) => match[0]);
      assert.equal(
        matches.length,
        0,
        `${relativePath}: standalone ease-in timing functions are forbidden: ${matches.join(', ')}`
      );
    }
  });

  it('forbids scale(0) entrances in tested stylesheets', () => {
    const scaleZeroPattern = /\bscale\(\s*0(?:\.0+)?\s*\)/gi;

    for (const relativePath of CSS_FILES) {
      const css = readCssWithoutComments(relativePath);
      const matches = [...css.matchAll(scaleZeroPattern)].map((match) => match[0]);
      assert.equal(
        matches.length,
        0,
        `${relativePath}: entrances must not start from scale(0): ${matches.join(', ')}`
      );
    }
  });

  it('forbids decorative loop keyframes in tested stylesheets', () => {
    const keyframePattern = new RegExp(`\\b(?:${DECORATIVE_LOOP_KEYFRAMES.join('|')})\\b`, 'gi');

    for (const relativePath of CSS_FILES) {
      const css = readCssWithoutComments(relativePath);
      const matches = [...css.matchAll(keyframePattern)].map((match) => match[0]);
      assert.equal(
        matches.length,
        0,
        `${relativePath}: decorative loop keyframes are forbidden: ${matches.join(', ')}`
      );
    }
  });

  it('uses a tactile :active press scale in base.css', () => {
    const baseCss = readCssWithoutComments(BASE_CSS);

    assert.ok(
      /:active[^{]*\{[^}]*\bscale\(\s*0\.97\s*\)/i.test(baseCss),
      `${BASE_CSS}: expected an :active press state using scale(0.97)`
    );
  });

  it('gates hover styles behind hover-capable fine pointers in base.css or layout.css', () => {
    const hoverGatePattern =
      /@media\s*\(\s*hover\s*:\s*hover\s*\)\s*and\s*\(\s*pointer\s*:\s*fine\s*\)/i;
    const baseCss = readCssWithoutComments(BASE_CSS);
    const layoutCss = readCssWithoutComments(LAYOUT_CSS);

    assert.ok(
      hoverGatePattern.test(baseCss) || hoverGatePattern.test(layoutCss),
      `${BASE_CSS} or ${LAYOUT_CSS}: expected @media (hover: hover) and (pointer: fine) to gate hover styles`
    );
  });

  it('supports reduced motion in base.css without a 0.01ms transition-duration shortcut', () => {
    const baseCss = readCssWithoutComments(BASE_CSS);

    assert.ok(
      /@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/i.test(baseCss),
      `${BASE_CSS}: expected @media (prefers-reduced-motion: reduce)`
    );
    assert.ok(
      !/\btransition-duration\s*:\s*0\.01ms\b/i.test(baseCss),
      `${BASE_CSS}: reduced-motion handling must not use transition-duration: 0.01ms`
    );
  });

  it('uses tabular numerals and a readable measure in layout.css', () => {
    const layoutCss = readCssWithoutComments(LAYOUT_CSS);

    assert.ok(
      /\bfont-variant-numeric\s*:\s*tabular-nums\b/i.test(layoutCss),
      `${LAYOUT_CSS}: expected font-variant-numeric: tabular-nums`
    );
    assert.ok(
      /\bmax-width\s*:\s*65ch\b/i.test(layoutCss),
      `${LAYOUT_CSS}: expected max-width: 65ch`
    );
  });

  it('anchors popovers/dropdowns with transform-origin and @starting-style in layout.css', () => {
    const layoutCss = readCssWithoutComments(LAYOUT_CSS);

    assert.ok(
      /\btransform-origin\s*:/i.test(layoutCss),
      `${LAYOUT_CSS}: expected transform-origin for popovers/dropdowns`
    );
    assert.ok(
      /@starting-style\b/i.test(layoutCss),
      `${LAYOUT_CSS}: expected @starting-style for transition-based entrances`
    );
  });
});
