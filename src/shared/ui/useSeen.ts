import { useEffect, useRef, useState } from 'react';

/** Whether an element has come into view. What moves waits for that; without the observer nothing waits. */
export function useSeen<T extends Element>() {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(typeof IntersectionObserver === 'undefined');
  useEffect(() => {
    if (seen || !ref.current) return;
    const observer = new IntersectionObserver(([entry]) => entry?.isIntersecting && setSeen(true), { rootMargin: '0px 0px -5% 0px' });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [seen]);
  return { ref, 'data-seen': seen };
}
