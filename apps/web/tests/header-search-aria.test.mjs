import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it } from 'node:test';

const HEADER_PATH = resolve(import.meta.dirname, '../src/components/Header.tsx');

function extractJsxTagContaining(source, marker) {
  const markerIndex = source.indexOf(marker);
  assert.notEqual(markerIndex, -1, `Expected to find ${marker} in Header.tsx`);

  const tagStart = source.lastIndexOf('<', markerIndex);
  assert.notEqual(tagStart, -1, `Expected opening '<' before ${marker}`);

  let braceDepth = 0;
  let quote = null;
  for (let i = tagStart + 1; i < source.length; i += 1) {
    const ch = source[i];
    if (quote) {
      if (ch === quote && source[i - 1] !== '\\') {
        quote = null;
      }
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      quote = ch;
      continue;
    }
    if (ch === '{') {
      braceDepth += 1;
      continue;
    }
    if (ch === '}') {
      braceDepth -= 1;
      continue;
    }
    if (ch === '>' && braceDepth === 0) {
      return source.slice(tagStart, i + 1);
    }
  }

  assert.fail(`Could not find closing '>' for tag containing ${marker}`);
}

describe('Header search input and recent searches panel ARIA semantics', () => {
  const headerSource = readFileSync(HEADER_PATH, 'utf8');

  it('omits invalid aria-expanded and aria-controls on the plain text search input while preserving accessible name and autoComplete', () => {
    const inputTag = extractJsxTagContaining(headerSource, 'className="search-glass-input"');

    assert.match(inputTag, /\btype="text"/);
    assert.match(inputTag, /\baria-label="피부과 전문의 병원 또는 지역 검색"/);
    assert.match(inputTag, /\bautoComplete="off"/);
    assert.doesNotMatch(
      inputTag,
      /\baria-expanded\s*=/,
      'Plain text input (implicit role="textbox") must not set aria-expanded'
    );
    assert.doesNotMatch(
      inputTag,
      /\baria-controls\s*=/,
      'Plain text input must not set aria-controls without a combobox/popup role'
    );
  });

  it('exposes #search-recent-panel as a named region labelled by #search-recent-title', () => {
    const panelTag = extractJsxTagContaining(headerSource, 'id="search-recent-panel"');
    const titleTag = extractJsxTagContaining(headerSource, 'className="search-recent-title"');

    assert.match(panelTag, /\brole="region"/);
    assert.match(panelTag, /\baria-labelledby="search-recent-title"/);
    assert.doesNotMatch(
      panelTag,
      /\baria-label\s*=/,
      '#search-recent-panel should be named via aria-labelledby rather than aria-label'
    );
    assert.match(titleTag, /\bid="search-recent-title"/);
  });

  it('preserves existing focus, blur, and Escape dismissal handlers with skipNextFocusOpenRef', () => {
    const inputTag = extractJsxTagContaining(headerSource, 'className="search-glass-input"');

    assert.match(inputTag, /\bonFocus=\{\(\) => \{[\s\S]*skipNextFocusOpenRef\.current/);
    assert.match(headerSource, /className="search-box-wrap"[\s\S]*?\bonBlur=/);
    assert.match(headerSource, /e\.key === 'Escape' && showRecentSearches/);
    assert.match(headerSource, /skipNextFocusOpenRef\.current = true;/);
  });
});
