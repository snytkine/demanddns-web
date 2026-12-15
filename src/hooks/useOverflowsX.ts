import { useEffect, useState, type RefObject } from 'react';

/**
 * Whether the element is wider inside than it shows, so it scrolls sideways. Such an element must
 * be reachable with Tab, so the keyboard can scroll it (WCAG 2.1.1); one that fits needs no Tab stop.
 * Follows changes of size, such as a narrower window or a zoomed browser.
 */
export function useOverflowsX(element: RefObject<HTMLElement | null>): boolean {
  const [overflows, setOverflows] = useState(false);
  useEffect(() => {
    const target = element.current;
    if (!target || typeof ResizeObserver === 'undefined') return undefined;
    const measure = (): void => {
      setOverflows(target.scrollWidth > target.clientWidth);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(target);
    if (target.firstElementChild) observer.observe(target.firstElementChild);
    measure();
    return (): void => {
      observer.disconnect();
    };
  }, [element]);
  return overflows;
}
