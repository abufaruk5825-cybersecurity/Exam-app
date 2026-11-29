import { useEffect, useRef, useState } from 'react';

/**
 * Returns seconds remaining in the exam.
 * @param startedAt  - Date when attempt started (from server)
 * @param durationMins - Exam duration in minutes
 * @param onExpire   - Called when time reaches 0
 */
export const useExamTimer = (
  startedAt: Date | null,
  durationMins: number,
  onExpire?: () => void,
): number => {
  const calcRemaining = () => {
    if (!startedAt || !durationMins) return durationMins * 60;
    const endMs = startedAt.getTime() + durationMins * 60 * 1000;
    return Math.max(0, Math.floor((endMs - Date.now()) / 1000));
  };

  const [secondsLeft, setSecondsLeft] = useState(calcRemaining);
  const expiredRef = useRef(false);
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;

  useEffect(() => {
    if (!startedAt) return;
    expiredRef.current = false;

    const tick = setInterval(() => {
      const remaining = calcRemaining();
      setSecondsLeft(remaining);
      if (remaining <= 0 && !expiredRef.current) {
        expiredRef.current = true;
        clearInterval(tick);
        onExpireRef.current?.();
      }
    }, 1000);

    return () => clearInterval(tick);
  }, [startedAt, durationMins]);

  return secondsLeft;
};
