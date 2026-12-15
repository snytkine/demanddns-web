import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { SkipLink } from './SkipLink';

describe('SkipLink', () => {
  it('is the first stop of Tab, and moves the focus to the content without changing the address', async () => {
    render(
      <>
        <SkipLink target="content" />
        <a href="/elsewhere">Navigation</a>
        <main id="content">Page</main>
      </>,
    );
    const before = window.location.href;

    await userEvent.tab();
    const link = screen.getByRole('link', { name: 'Skip to content' });
    expect(link).toHaveFocus();
    await userEvent.keyboard('{Enter}');

    expect(screen.getByRole('main')).toHaveFocus();
    expect(screen.getByRole('main').scrollIntoView).toHaveBeenCalled();
    expect(window.location.href).toBe(before);
  });

  it('is an ordinary link when the content is missing', async () => {
    render(<SkipLink target="nowhere" />);

    await userEvent.click(screen.getByRole('link', { name: 'Skip to content' }));

    expect(screen.getByRole('link')).toHaveAttribute('href', '#nowhere');
  });
});
