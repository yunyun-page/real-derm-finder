import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { fileURLToPath } from 'node:url';
import { describe, it } from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';

// Allow direct Node ESM import of .ts/.tsx source modules without extra test dependencies.
registerHooks({
  resolve(specifier, context, nextResolve) {
    try {
      return nextResolve(specifier, context);
    } catch (error) {
      if (
        (specifier.startsWith('./') || specifier.startsWith('../')) &&
        !/\.[a-z]+$/i.test(specifier) &&
        context.parentURL
      ) {
        for (const ext of ['.tsx', '.ts']) {
          const candidateUrl = new URL(`${specifier}${ext}`, context.parentURL);
          if (existsSync(fileURLToPath(candidateUrl))) {
            return nextResolve(`${specifier}${ext}`, context);
          }
        }
      }
      throw error;
    }
  },
  load(url, context, nextLoad) {
    if (url.endsWith('.tsx')) {
      const source = readFileSync(fileURLToPath(url), 'utf8');
      const { outputText } = ts.transpileModule(source, {
        fileName: fileURLToPath(url),
        compilerOptions: {
          module: ts.ModuleKind.ESNext,
          target: ts.ScriptTarget.ES2023,
          jsx: ts.JsxEmit.ReactJSX,
        },
      });
      return {
        format: 'module',
        shortCircuit: true,
        source: outputText,
      };
    }
    return nextLoad(url, context);
  },
});

const { Header } = await import('../src/components/Header.tsx');

function renderHeaderMarkup(props) {
  return renderToStaticMarkup(
    React.createElement(Header, {
      searchQuery: '',
      onSearchChange: () => {},
      recentSearches: [],
      locationName: '서울 강남구',
      isLocating: false,
      onRefreshLocation: () => {},
      viewMode: 'map',
      onViewModeChange: () => {},
      themePreference: 'system',
      onThemePreferenceChange: () => {},
      ...props,
    })
  );
}

function tagWithClass(html, className) {
  const tags = [...html.matchAll(/<input\b[^>]*>/g)].map((m) => m[0]);
  return tags.find((tag) => tag.includes(`class="${className}"`)) ?? null;
}

describe('Header search input ARIA semantics (rendered markup)', () => {
  it('omits invalid aria-expanded and aria-controls on the plain text search input while preserving accessible name and autoComplete', () => {
    const html = renderHeaderMarkup({});
    const inputTag = tagWithClass(html, 'search-glass-input');
    assert.ok(inputTag, 'search-glass-input must render');
    assert.match(inputTag, /\btype="text"/);
    assert.match(inputTag, /aria-label="피부과 전문의 병원 또는 지역 검색"/);
    assert.match(inputTag, /\bautoComplete="off"/);
    assert.doesNotMatch(inputTag, /aria-expanded\s*=/, 'Plain text input must not set aria-expanded');
    assert.doesNotMatch(inputTag, /aria-controls\s*=/, 'Plain text input must not set aria-controls');
  });

  it('renders search form role=search with submit button when empty and clear button when query present', () => {
    const emptyHtml = renderHeaderMarkup({});
    assert.match(emptyHtml, /<form[^>]*role="search"/);
    assert.match(emptyHtml, /aria-label="검색"/);

    const filledHtml = renderHeaderMarkup({ searchQuery: '강남' });
    assert.match(filledHtml, /aria-label="검색어 지우기"/);
    assert.doesNotMatch(filledHtml, /aria-label="검색"/);
  });

  it('keeps the recent searches panel closed until the search input is focused', () => {
    const html = renderHeaderMarkup({ recentSearches: ['피부과'] });
    assert.doesNotMatch(html, /id="search-recent-panel"/, 'panel must not render before focus');
  });

  it('wires focus, blur, Escape, and change handlers on the search box elements', () => {
    function renderHeaderProps(props) {
      let captured = null;
      function Probe() {
        captured = Header(props);
        return captured;
      }
      renderToStaticMarkup(React.createElement(Probe));
      return captured;
    }

    const captured = renderHeaderProps({
      searchQuery: '',
      onSearchChange: () => {},
      recentSearches: [],
      locationName: '서울 강남구',
      isLocating: false,
      onRefreshLocation: () => {},
      viewMode: 'map',
      onViewModeChange: () => {},
      themePreference: 'system',
      onThemePreferenceChange: () => {},
    });

    function walk(node, predicate, results = []) {
      if (!node || typeof node !== 'object') return results;
      if (Array.isArray(node)) {
        for (const child of node) walk(child, predicate, results);
        return results;
      }
      if (React.isValidElement(node)) {
        if (predicate(node)) results.push(node);
        if (node.props && 'children' in node.props) walk(node.props.children, predicate, results);
      }
      return results;
    }

    const inputs = walk(captured, (el) => el.props?.className === 'search-glass-input');
    assert.equal(inputs.length, 1, 'exactly one search input must render');
    assert.equal(typeof inputs[0].props.onFocus, 'function', 'input must wire onFocus');
    assert.equal(typeof inputs[0].props.onChange, 'function', 'input must wire onChange');

    const wraps = walk(captured, (el) => el.props?.className === 'search-box-wrap');
    assert.equal(wraps.length, 1, 'exactly one search box wrap must render');
    assert.equal(typeof wraps[0].props.onBlur, 'function', 'wrap must wire onBlur');
    assert.equal(typeof wraps[0].props.onKeyDown, 'function', 'wrap must wire onKeyDown');
  });
});
