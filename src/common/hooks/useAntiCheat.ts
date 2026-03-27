import { useEffect, useRef } from 'react';
import { logEvent } from '../../api/attempts';

export function useAntiCheat(attemptId?: string | null) {
  const counts = useRef({ tabSwitches: 0, pastes: 0 });

  useEffect(() => {
    if (!attemptId) return;

    const handleBlur = () => {
      counts.current.tabSwitches += 1;
      logEvent(attemptId, `tab blur - ${Date.now()}`);
    };

    const handleFocus = () => {
      logEvent(attemptId, `tab focus - ${Date.now()}`);
    };

    const handlePaste = () => {
      counts.current.pastes += 1;
      logEvent(attemptId, `paste - ${Date.now()}`);
    };

    window.addEventListener('blur', handleBlur);
    window.addEventListener('focus', handleFocus);
    window.addEventListener('paste', handlePaste);

    return () => {
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('paste', handlePaste);
    };
  }, [attemptId]);

  return counts;
}