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

  const dismissToast = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setToastMessage(null);
    setToastAction(null);
  }, []);

  const showToast = useCallback(
    (msg: string, options?: ShowToastOptions) => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      setToastMessage(msg);
      setToastAction(options?.action ?? null);
      setToastKey((prev) => prev + 1);
      timerRef.current = window.setTimeout(
        () => {
          setToastMessage(null);
          setToastAction(null);
          timerRef.current = null;
        },
        options?.durationMs ?? durationMs
      );
    },
    [durationMs]
  );

  const handleToastAction = useCallback(() => {
    toastAction?.onAction();
    dismissToast();
  }, [toastAction, dismissToast]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  return {
    toastMessage,
    toastAction,
    toastKey,
    showToast,
    dismissToast,
    handleToastAction,
  };
}
