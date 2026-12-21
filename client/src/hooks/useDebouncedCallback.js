import { useCallback, useEffect, useRef } from 'react';

/**
 * Returns a function that waits until it has not been called for `delayMs`
 * and then runs `callback` with the latest arguments.
 *
 * @example const search = useDebouncedCallback((text) => setFilters({ search: text }), 400);
 */
export function useDebouncedCallback(callback, delayMs) {
  const callbackRef = useRef(callback);
  const timerRef = useRef(null);

  // Always call the newest callback, without restarting the timer when it changes.
  useEffect(() => {
    callbackRef.current = callback;
  });

  // Cancel a pending call when the component goes away.
  useEffect(() => () => clearTimeout(timerRef.current), []);

  return useCallback(
    (...args) => {
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => callbackRef.current(...args), delayMs);
    },
    [delayMs],
  );
}
