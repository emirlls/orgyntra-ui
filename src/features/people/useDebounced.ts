import { useEffect, useState } from 'react';

/** The value once it has stood still, so a search does not run at every key. */
export const useDebounced = <T>(value: T, delay = 250) => {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return settled;
};
