import { useState, useEffect } from 'react';

/**
 * Custom hook to debounce a value
 * @param {any} value - The input value to debounce
 * @param {number} delay - Delay in milliseconds (default: 450ms)
 * @returns {any} debouncedValue
 */
export function useDebounce(value, delay = 450) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}
