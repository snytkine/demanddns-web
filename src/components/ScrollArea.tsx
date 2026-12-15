import { useRef, type ReactNode } from 'react';
import { useOverflowsX } from '../hooks/useOverflowsX';

interface ScrollAreaProps {
  /** The element that scrolls: a box around a table, or a block of code itself. */
  readonly as: 'div' | 'pre';
  readonly className?: string;
  /** Names it to screen readers while it scrolls, as in "Table, scrolls sideways". */
  readonly label: string;
  readonly children: ReactNode;
}

/**
 * Something wide, such as a table or a long line of code, that scrolls sideways on its own so the
 * page does not (WCAG 1.4.10). While it scrolls, it is a named Tab stop, so the arrow keys can scroll
 * it (WCAG 2.1.1); one that fits adds no Tab stop.
 */
export function ScrollArea({ as, className, label, children }: ScrollAreaProps) {
  const div = useRef<HTMLDivElement>(null);
  const pre = useRef<HTMLPreElement>(null);
  const scrolls = useOverflowsX(as === 'pre' ? pre : div);
  const attributes = {
    className,
    ...(scrolls ? { role: 'region', 'aria-label': label, tabIndex: 0 } : {}),
  };
  return as === 'pre' ? (
    <pre ref={pre} {...attributes}>
      {children}
    </pre>
  ) : (
    <div ref={div} {...attributes}>
      {children}
    </div>
  );
}
