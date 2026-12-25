import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { resolve } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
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

const { Toast } = await import('../src/components/Toast.tsx');
const { HospitalDetailModal } = await import('../src/components/HospitalDetailModal.tsx');

const WEB_DIR = resolve(import.meta.dirname, '..');
const APP_TSX_PATH = resolve(WEB_DIR, 'src/App.tsx');

const SAMPLE_HOSPITAL = {
  id: 'hosp-1',
  name: '테스트 피부과의원',
  category: '의원',
  address: '서울특별시 강남구 테헤란로 123',
  addressDetail: '3층',
  tel: '02-1234-5678',
  lat: 37.5,
  lng: 127.03,
  specialistCount: 2,
  distance: 0.4,
};

function captureRenderedTree(Component, props) {
  let captured = null;
  function Probe() {
    captured = Component(props);
    return captured;
  }
  renderToStaticMarkup(React.createElement(Probe));
  return captured;
}

function findElements(node, predicate, results = []) {
  if (!node || typeof node !== 'object') return results;
  if (Array.isArray(node)) {
    for (const child of node) {
      findElements(child, predicate, results);
    }
    return results;
  }
  if (React.isValidElement(node)) {
    if (predicate(node)) {
      results.push(node);
    }
    if (node.props && 'children' in node.props) {
      findElements(node.props.children, predicate, results);
    }
  }
  return results;
}

function renderAppShellWithModal({ isDetailOpen, message, toastKey = 1 }) {
  const noop = () => {};
  const toastNode = React.createElement(Toast, {
    message,
    action: null,
    toastKey,
    onAction: noop,
    onDismiss: noop,
    onPause: noop,
    onResume: noop,
  });

  const tree = React.createElement(
    'div',
    { className: 'app-shell' },
    !isDetailOpen && toastNode,
    React.createElement(HospitalDetailModal, {
      hospital: isDetailOpen ? SAMPLE_HOSPITAL : null,
      onCopyAddress: noop,
      onShareHospital: noop,
      onClose: noop,
      toast: isDetailOpen ? toastNode : null,
    })
  );

  return renderToStaticMarkup(tree);
}

function countLiveRegions(html) {
  return [...html.matchAll(/role="status"[^>]*aria-live="polite"/g)].length;
}

describe('Single Toast reuse across page and HospitalDetailModal', () => {
  it('removes legacy toastElement and switches a single Toast host in App.tsx', () => {
    const appSource = readFileSync(APP_TSX_PATH, 'utf8');

    assert.equal(
      appSource.includes('toastElement'),
      false,
      'App.tsx must not define or reference legacy toastElement'
    );

    const toastUsages = [...appSource.matchAll(/<Toast\b/g)].length;
    assert.equal(toastUsages, 1, 'App.tsx should instantiate <Toast> once');

    assert.match(
      appSource,
      /\{!isDetailOpen\s*&&\s*toastNode\}/,
      'App.tsx should render toastNode in .app-shell only when !isDetailOpen'
    );
    assert.match(
      appSource,
      /toast=\{isDetailOpen\s*\?\s*toastNode\s*:\s*null\}/,
      'App.tsx should pass toastNode to HospitalDetailModal when isDetailOpen'
    );

    const closeDetailMatch = appSource.match(
      /const handleCloseDetail = useCallback\(\(\) => \{([\s\S]*?)\},\s*\[([^\]]*)\]\);/
    );
    assert.ok(closeDetailMatch, 'handleCloseDetail should be defined in App.tsx');
    assert.ok(
      closeDetailMatch[1].includes('dismissToast()'),
      'handleCloseDetail must call dismissToast() before/when closing modal'
    );
    assert.ok(
      closeDetailMatch[2].includes('dismissToast'),
      'handleCloseDetail dependency array must include dismissToast'
    );
  });

  it('mounts exactly one live region outside <dialog> when modal is closed and inside <dialog> when modal is open', () => {
    const closedHtml = renderAppShellWithModal({
      isDetailOpen: false,
      message: null,
    });
    assert.equal(countLiveRegions(closedHtml), 1);
    assert.equal(closedHtml.includes('<dialog'), false);

    const openEmptyHtml = renderAppShellWithModal({
      isDetailOpen: true,
      message: null,
    });
    assert.equal(countLiveRegions(openEmptyHtml), 1);

    const dialogMatch = openEmptyHtml.match(/<dialog\b[\s\S]*<\/dialog>/);
    assert.ok(dialogMatch, 'HospitalDetailModal should render a <dialog>');
    const outsideDialogHtml = openEmptyHtml.replace(dialogMatch[0], '');
    assert.equal(
      countLiveRegions(dialogMatch[0]),
      1,
      'Expected one persistent role="status" aria-live="polite" region inside <dialog>'
    );
    assert.equal(
      countLiveRegions(outsideDialogHtml),
      0,
      'Expected zero toast live regions outside <dialog> while modal is open'
    );
  });

  it('renders Copy Address and Share Hospital modal toasts inside <dialog> with close button and no duplicate outside <dialog>', () => {
    for (const message of ['도로명 주소를 복사했습니다.', '병원 공유 링크를 복사했습니다.']) {
      const html = renderAppShellWithModal({
        isDetailOpen: true,
        message,
        toastKey: 2,
      });

      assert.equal(countLiveRegions(html), 1, `Expected single live region for "${message}"`);

      const dialogMatch = html.match(/<dialog\b[\s\S]*<\/dialog>/);
      assert.ok(dialogMatch, 'Expected <dialog> in rendered HTML');
      const dialogHtml = dialogMatch[0];
      const outsideHtml = html.replace(dialogHtml, '');

      assert.equal(countLiveRegions(dialogHtml), 1);
      assert.equal(countLiveRegions(outsideHtml), 0);
      assert.ok(dialogHtml.includes(message), `Expected modal toast text "${message}" inside <dialog>`);
      assert.ok(
        dialogHtml.includes('class="glass-toast-close"') &&
          dialogHtml.includes('aria-label="알림 닫기"'),
        'Modal toast must expose the accessible close button inside <dialog>'
      );
    }
  });

  it('wires close, hover/focus pause-resume, and Escape handlers on the modal Toast', () => {
    let dismissCount = 0;
    let pauseCount = 0;
    let resumeCount = 0;
    let stopPropagationCount = 0;

    const toastTree = captureRenderedTree(Toast, {
      message: '도로명 주소를 복사했습니다.',
      action: null,
      toastKey: 1,
      onAction: () => {},
      onDismiss: () => {
        dismissCount += 1;
      },
      onPause: () => {
        pauseCount += 1;
      },
      onResume: () => {
        resumeCount += 1;
      },
    });

    assert.equal(toastTree.props.role, 'status');
    assert.equal(toastTree.props['aria-live'], 'polite');
    assert.equal(toastTree.props['aria-atomic'], 'true');

    const toastCards = findElements(
      toastTree,
      (el) =>
        typeof el.props?.className === 'string' &&
        el.props.className.split(/\s+/).includes('glass-toast')
    );
    assert.equal(toastCards.length, 1);
    const toastCard = toastCards[0];

    // Hover pause/resume
    toastCard.props.onMouseEnter();
    assert.equal(pauseCount, 1);
    toastCard.props.onMouseLeave();
    assert.equal(resumeCount, 1);

    // Focus pause/resume
    toastCard.props.onFocus();
    assert.equal(pauseCount, 2);
    toastCard.props.onBlur({
      currentTarget: { contains: () => false },
      relatedTarget: null,
    });
    assert.equal(resumeCount, 2);

    // Escape key dismisses toast and stops propagation
    toastCard.props.onKeyDown({
      key: 'Escape',
      stopPropagation: () => {
        stopPropagationCount += 1;
      },
    });
    assert.equal(stopPropagationCount, 1);
    assert.equal(dismissCount, 1);

    // Close button dismisses toast
    const closeButtons = findElements(
      toastTree,
      (el) => el.type === 'button' && el.props?.['aria-label'] === '알림 닫기'
    );
    assert.equal(closeButtons.length, 1);
    closeButtons[0].props.onClick();
    assert.equal(dismissCount, 2);
  });

  it('wires HospitalDetailModal Copy Address, Share Hospital, and dialog Escape/cancel handlers', () => {
    const copiedAddresses = [];
    const sharedHospitals = [];
    let closeCount = 0;
    let cancelPrevented = false;

    const modalTree = captureRenderedTree(HospitalDetailModal, {
      hospital: SAMPLE_HOSPITAL,
      onCopyAddress: (addr) => copiedAddresses.push(addr),
      onShareHospital: (hosp) => sharedHospitals.push(hosp),
      onClose: () => {
        closeCount += 1;
      },
      toast: React.createElement('div', { 'data-testid': 'modal-toast-slot' }),
    });

    assert.equal(modalTree.type, 'dialog');

    const copyBtn = findElements(
      modalTree,
      (el) => el.type === 'button' && el.props?.className?.includes('modal-copy-btn')
    )[0];
    assert.ok(copyBtn, 'Expected Copy Address button inside HospitalDetailModal');
    copyBtn.props.onClick();
    assert.deepEqual(copiedAddresses, [SAMPLE_HOSPITAL.address]);

    const shareBtn = findElements(
      modalTree,
      (el) => el.type === 'button' && el.props?.['aria-label'] === '병원 링크 공유'
    )[0];
    assert.ok(shareBtn, 'Expected Share Hospital button inside HospitalDetailModal');
    shareBtn.props.onClick();
    assert.equal(sharedHospitals.length, 1);
    assert.equal(sharedHospitals[0].id, SAMPLE_HOSPITAL.id);

    // Dialog cancel (Escape) prevents native close and calls onClose (which calls dismissToast)
    modalTree.props.onCancel({
      preventDefault: () => {
        cancelPrevented = true;
      },
    });
    assert.equal(cancelPrevented, true);
    assert.equal(closeCount, 1);
  });
});
