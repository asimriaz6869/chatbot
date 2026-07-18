import { useEffect, useRef, useCallback, useState } from "react";

interface InactivityConfig {
  lockAfterMinutes: number;
  logoutAfterMinutes: number;
  warningBeforeLogoutSeconds: number;
  onLock: () => void;
  onLogout: () => void;
  enabled: boolean;
}

export function useInactivityTimer({
  lockAfterMinutes,
  logoutAfterMinutes,
  warningBeforeLogoutSeconds,
  onLock,
  onLogout,
  enabled,
}: InactivityConfig) {
  const [showWarning, setShowWarning] = useState(false);
  const [countdown, setCountdown] = useState(warningBeforeLogoutSeconds);
  const lastActivityRef = useRef(Date.now());
  const lockTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const warningTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const hasLockedRef = useRef(false);

  const resetActivity = useCallback(() => {
    lastActivityRef.current = Date.now();
    if (showWarning) {
      setShowWarning(false);
      setCountdown(warningBeforeLogoutSeconds);
    }
  }, [showWarning, warningBeforeLogoutSeconds]);

  const keepOnline = useCallback(() => {
    resetActivity();
    setShowWarning(false);
    setCountdown(warningBeforeLogoutSeconds);
    hasLockedRef.current = false;
  }, [resetActivity, warningBeforeLogoutSeconds]);

  const logoutNow = useCallback(() => {
    setShowWarning(false);
    onLogout();
  }, [onLogout]);

  // Track user activity
  useEffect(() => {
    if (!enabled) return;

    const events = ["mousedown", "keydown", "scroll", "touchstart", "mousemove"];
    const handler = () => {
      lastActivityRef.current = Date.now();
    };

    events.forEach(e => window.addEventListener(e, handler, { passive: true }));
    return () => {
      events.forEach(e => window.removeEventListener(e, handler));
    };
  }, [enabled]);

  // Check for lock timeout
  useEffect(() => {
    if (!enabled) return;

    lockTimerRef.current = setInterval(() => {
      const elapsed = (Date.now() - lastActivityRef.current) / 1000 / 60;

      // Lock screen
      if (elapsed >= lockAfterMinutes && !hasLockedRef.current) {
        hasLockedRef.current = true;
        onLock();
      }

      // Show warning before logout
      const warningAt = logoutAfterMinutes - warningBeforeLogoutSeconds / 60;
      if (elapsed >= warningAt && !showWarning && elapsed < logoutAfterMinutes) {
        setShowWarning(true);
        const remaining = Math.ceil((logoutAfterMinutes - elapsed) * 60);
        setCountdown(Math.max(0, remaining));
      }

      // Auto logout
      if (elapsed >= logoutAfterMinutes) {
        onLogout();
      }
    }, 1000);

    return () => {
      if (lockTimerRef.current) clearInterval(lockTimerRef.current);
    };
  }, [enabled, lockAfterMinutes, logoutAfterMinutes, warningBeforeLogoutSeconds, onLock, onLogout, showWarning]);

  // Countdown
  useEffect(() => {
    if (!showWarning) return;

    warningTimerRef.current = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          onLogout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (warningTimerRef.current) clearInterval(warningTimerRef.current);
    };
  }, [showWarning, onLogout]);

  return { showWarning, countdown, keepOnline, logoutNow, resetActivity };
}
