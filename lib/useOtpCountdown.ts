'use client';

import { useCallback, useEffect, useState } from 'react';

/**
 * Manages resend cooldown state in seconds, initialized from backend timing responses.
 */
export function useOtpCountdown() {
  const [secondsLeft, setSecondsLeft] = useState(0);
  const isActive = secondsLeft > 0;

  useEffect(() => {
    if (!isActive) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [isActive]);

  const startCountdown = useCallback((seconds?: number) => {
    if (typeof seconds === 'number' && seconds > 0) {
      setSecondsLeft(Math.ceil(seconds));
    }
  }, []);

  const resetCountdown = useCallback(() => {
    setSecondsLeft(0);
  }, []);

  return {
    secondsLeft,
    isCoolingDown: isActive,
    startCountdown,
    resetCountdown,
  };
}

