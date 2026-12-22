import { useState, useCallback, useRef, useEffect } from 'react';

export interface ToastAction {
  label: string;
  onAction: () => void;
}

export interface ShowToastOptions {
  action?: ToastAction;
  durationMs?: number;
}

export function useToast(durationMs = 2400) {
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastAction, setToastAction] = useState<ToastAction | null>(null);
  const [toastKey, setToastKey] = useState<number>(0);
  const timerRef = useRef<number | null>(null);
  const remainingMsRef = useRef<number>(0);
  const startedAtRef = useRef<number | null>(null);
  const isPausedRef = useRef<boolean>(false);
  const hasActionRef = useRef<boolean>(false);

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
    hasActionRef.current = false;
    setToastMessage(null);
    setToastAction(null);
  }, [clearTimer]);

  const scheduleDismiss = useCallback(
    (delayMs: number) => {
      clearTimer();
      startedAtRef.current = Date.now();
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        startedAtRef.current = null;
        remainingMsRef.current = 0;
        isPausedRef.current = false;
        hasActionRef.current = false;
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
      hasActionRef.current = action !== null;
      isPausedRef.current = false;
      setToastMessage(msg);
      setToastAction(action);
      setToastKey((prev) => prev + 1);

      if (action) {
        remainingMsRef.current = 0;
        return;
      }

      const nextDuration = options?.durationMs ?? durationMs;
      remainingMsRef.current = nextDuration;
      scheduleDismiss(nextDuration);
    },
    [clearTimer, durationMs, scheduleDismiss]
  );

  const pauseToast = useCallback(() => {
    if (hasActionRef.current || isPausedRef.current || timerRef.current === null) {
      return;
    }
    const elapsed = startedAtRef.current !== null ? Date.now() - startedAtRef.current : 0;
    remainingMsRef.current = Math.max(0, remainingMsRef.current - elapsed);
    clearTimer();
    isPausedRef.current = true;
  }, [clearTimer]);

  const resumeToast = useCallback(() => {
    if (hasActionRef.current || !isPausedRef.current) {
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
