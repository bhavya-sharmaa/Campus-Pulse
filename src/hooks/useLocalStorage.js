import { useState, useEffect } from 'react';

// Same as useState, but the value is kept in localStorage.
export default function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // storage full / blocked - app still works, just not persisted
    }
  }, [key, value]);

  return [value, setValue];
}
