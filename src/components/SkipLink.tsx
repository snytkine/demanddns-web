import type { MouseEvent } from 'react';
import { moveFocusTo } from '../lib/focus';

interface SkipLinkProps {
  /** The id of the element that holds the content of the page. */
  readonly target: string;
}

/**
 * "Skip to content": the first stop of Tab, seen only while it has the focus. It lets keyboard and
 * screen-reader users pass the header and its navigation (WCAG 2.4.1).
 */
export function SkipLink({ target }: SkipLinkProps) {
  // Following "#main" would change the address, and the Documentation page reads the part after the #
  // as its topic; so the focus is moved here instead.
  const skip = (event: MouseEvent<HTMLAnchorElement>) => {
    const content = document.getElementById(target);
    if (!content) return;
    event.preventDefault();
    moveFocusTo(content);
    content.scrollIntoView({ block: 'start' });
  };

  return (
    <a className="skip-link" href={`#${target}`} onClick={skip}>
      Skip to content
    </a>
  );
}
