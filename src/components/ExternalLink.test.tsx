import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ExternalLink } from './ExternalLink';

describe('ExternalLink', () => {
  it('opens in a new tab, says so to screen readers, and does not pass the page on', () => {
    render(<ExternalLink href="https://example.com/">Example</ExternalLink>);

    const link = screen.getByRole('link', { name: 'Example, opens in a new tab' });
    expect(link).toHaveAttribute('href', 'https://example.com/');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noreferrer noopener');
    expect(screen.getByText(', opens in a new tab')).toHaveClass('visually-hidden');
  });
});
