import type { ReactNode } from 'react';

interface ExternalLinkProps {
  readonly href: string;
  readonly children: ReactNode;
}

/**
 * A link to another site, opened in a new tab. Screen readers also hear ", opens in a new tab", so
 * the new tab does not come as a surprise; the visible text starts the name, as WCAG 2.5.3 asks.
 */
export function ExternalLink({ href, children }: ExternalLinkProps) {
  return (
    <a href={href} target="_blank" rel="noreferrer noopener">
      {children}
      <span className="visually-hidden">, opens in a new tab</span>
    </a>
  );
}
