import { useCallback, useEffect, useRef, useState } from 'react';

export function useCopy(resetMs = 2000) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const scheduleReset = useCallback(
    (ms: number) => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setStatus('idle');
        timerRef.current = null;
      }, ms);
    },
    []
  );

  const copyText = useCallback(
    async (text: string): Promise<boolean> => {
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(text);
          setStatus('copied');
          scheduleReset(resetMs);
          return true;
        }
      } catch {
        // Fallback to execCommand below
      }

      try {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        textarea.style.pointerEvents = 'none';
        document.body.appendChild(textarea);
        textarea.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(textarea);
        if (ok) {
          setStatus('copied');
          scheduleReset(resetMs);
          return true;
        }
      } catch {
        // Both clipboard API and fallback failed
      }

      setStatus('error');
      scheduleReset(3200);
      return false;
    },
    [resetMs, scheduleReset]
  );

  return {
    copied: status === 'copied',
    copyError: status === 'error',
    copyText,
  };
}
