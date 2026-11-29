import { useEffect, useRef } from 'react';
import { examSessionsService } from '../services/examinations.service';

/**
 * Anti-cheat monitor: logs tab switches, copy/paste attempts to the server.
 * @param attemptId - Current exam attempt ID (null = disabled)
 * @param active    - Whether monitoring is on
 */
export const useAntiCheat = (attemptId: string | null, active: boolean) => {
  const tabCount = useRef(0);

  useEffect(() => {
    if (!active || !attemptId) return;

    const onVisibility = () => {
      if (document.hidden) {
        tabCount.current += 1;
        examSessionsService.logAntiCheat(attemptId, {
          type: 'TAB_SWITCH',
          metadata: { count: tabCount.current },
        }).catch(() => {});
      }
    };

    const onCopy = (e: ClipboardEvent) => {
      e.preventDefault();
      examSessionsService.logAntiCheat(attemptId, { type: 'COPY_ATTEMPT' }).catch(() => {});
    };

    const onPaste = (e: ClipboardEvent) => {
      e.preventDefault();
      examSessionsService.logAntiCheat(attemptId, { type: 'PASTE_ATTEMPT' }).catch(() => {});
    };

    const onContext = (e: MouseEvent) => e.preventDefault();

    document.addEventListener('visibilitychange', onVisibility);
    document.addEventListener('copy', onCopy);
    document.addEventListener('paste', onPaste);
    document.addEventListener('contextmenu', onContext);

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      document.removeEventListener('copy', onCopy);
      document.removeEventListener('paste', onPaste);
      document.removeEventListener('contextmenu', onContext);
    };
  }, [attemptId, active]);
};
