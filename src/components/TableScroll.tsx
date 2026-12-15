import { useRef, type ReactNode } from 'react';
import { useOverflowsX } from '../hooks/useOverflowsX';

interface TableScrollProps {
  readonly children: ReactNode;
}

/**
 * Lets a wide table scroll sideways on its own, so the page does not (WCAG 1.4.10). While it
 * scrolls, it is a named Tab stop, so the arrow keys can scroll it (WCAG 2.1.1); a table that fits
 * adds no Tab stop.
 */
export function TableScroll({ children }: TableScrollProps) {
  const box = useRef<HTMLDivElement>(null);
  const scrolls = useOverflowsX(box);
  return (
    <div
      ref={box}
      className="table-scroll"
      {...(scrolls ? { role: 'region', 'aria-label': 'Table, scrolls sideways', tabIndex: 0 } : {})}
    >
      {children}
    </div>
  );
}
