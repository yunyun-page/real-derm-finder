import { useState, useCallback, useRef, useEffect } from 'react';

export interface ToastAction {
  label: string;
  onAction: () => void;
}

export interface ShowToastOptions {
  action?: ToastAction;
  durationMs?: number;
}

const DEFAULT_DURATION_MS = 4000;
const ACTION_DURATION_MS = 8000;

export function useToast(durationMs = DEFAULT_DURATION_MS) {
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastAction, setToastAction] = useState<ToastAction | null>(null);
  const [toastKey, setToastKey] = useState<number>(0);
  const timerRef = useRef<number | null>(null);
  const remainingMsRef = useRef<number>(0);
  const startedAtRef = useRef<number | null>(null);
  const isPausedRef = useRef<boolean>(false);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    startedAtRef.current = null;
  }, []);

  const dismissToast = useCallback(() => {
    clearTimer();
    remainingMsRef.current = 0;
    isPausedRef.current = false;
    setToastMessage(null);
    setToastAction(null);
  }, [clearTimer]);

  const scheduleDismiss = useCallback(
    (delayMs: number) => {
      clearTimer();
      isPausedRef.current = false;
      startedAtRef.current = Date.now();
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        startedAtRef.current = null;
        remainingMsRef.current = 0;
        isPausedRef.current = false;
        setToastMessage(null);
        setToastAction(null);
      }, delayMs);
    },
    [clearTimer]
  );

  const showToast = useCallback(
    (msg: string, options?: ShowToastOptions) => {
      clearTimer();
      const action = options?.action ?? null;
      isPausedRef.current = false;
      setToastMessage(msg);
      setToastAction(action);
      setToastKey((prev) => prev + 1);

      // 액션 토스트도 일정 시간 후 자동으로 닫히되, 충분히 긴 시간을 제공하고 hover/focus 중에는 일시정지합니다.
      const nextDuration = options?.durationMs ?? (action ? ACTION_DURATION_MS : durationMs);
      remainingMsRef.current = nextDuration;
      scheduleDismiss(nextDuration);
    },
    [clearTimer, durationMs, scheduleDismiss]
  );

  const pauseToast = useCallback(() => {
    if (isPausedRef.current || timerRef.current === null) {
      return;
    }
    const elapsed = startedAtRef.current !== null ? Date.now() - startedAtRef.current : 0;
    remainingMsRef.current = Math.max(0, remainingMsRef.current - elapsed);
    clearTimer();
    isPausedRef.current = true;
  }, [clearTimer]);

  const resumeToast = useCallback(() => {
    if (!isPausedRef.current) {
      return;
    }
    isPausedRef.current = false;
    if (remainingMsRef.current <= 0) {
      dismissToast();
      return;
    }
    scheduleDismiss(remainingMsRef.current);
  }, [dismissToast, scheduleDismiss]);

  const handleToastAction = useCallback(() => {
    toastAction?.onAction();
    dismissToast();
  }, [toastAction, dismissToast]);

  useEffect(() => {
    return () => {
      clearTimer();
    };
  }, [clearTimer]);

  return {
    toastMessage,
    toastAction,
    toastKey,
    showToast,
    dismissToast,
    pauseToast,
    resumeToast,
    handleToastAction,
  };
}
