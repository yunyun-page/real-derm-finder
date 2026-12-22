import { useEffect, useRef, type FocusEvent, type KeyboardEvent } from 'react';
import type { ToastAction } from '../hooks/useToast';
import { CloseIcon } from './icons';

interface ToastProps {
  message: string | null;
  action: ToastAction | null;
  toastKey: number;
  onAction: () => void;
  onDismiss: () => void;
  onPause: () => void;
  onResume: () => void;
}

export function Toast({
  message,
  action,
  toastKey,
  onAction,
  onDismiss,
  onPause,
  onResume,
}: ToastProps) {
  const isHoveredRef = useRef(false);
  const isFocusedRef = useRef(false);

  useEffect(() => {
    if (!message) {
      isHoveredRef.current = false;
      isFocusedRef.current = false;
      return;
    }

    const handleWindowKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onDismiss();
      }
    };

    window.addEventListener('keydown', handleWindowKeyDown, true);
    return () => window.removeEventListener('keydown', handleWindowKeyDown, true);
  }, [message, onDismiss]);

  const handleMouseEnter = () => {
    isHoveredRef.current = true;
    onPause();
  };

  const handleMouseLeave = () => {
    isHoveredRef.current = false;
    if (!isFocusedRef.current) {
      onResume();
    }
  };

  const handleFocus = () => {
    isFocusedRef.current = true;
    onPause();
  };

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) {
      return;
    }
    isFocusedRef.current = false;
    if (!isHoveredRef.current) {
      onResume();
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      onDismiss();
    }
  };

  return (
    <div
      className="toast-region"
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      {message && (
        <div
          className={`glass-toast${action ? ' is-action' : ''}`}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
        >
          <span className="glass-toast-text">{message}</span>
          {/* 동일 메시지가 연속 호출되어도 라이브 리전이 다시 읽도록 비가시적 텍스트 노드를 토글합니다. */}
          <span className="sr-only">{toastKey % 2 === 1 ? '\u200B' : ''}</span>
          {action && (
            <button type="button" className="glass-toast-action" onClick={onAction}>
              {action.label}
            </button>
          )}
          <button
            type="button"
            className="glass-toast-close"
            onClick={onDismiss}
            aria-label="알림 닫기"
          >
            <CloseIcon size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
