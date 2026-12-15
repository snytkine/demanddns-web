import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Separator } from './Separator';

describe('Separator', () => {
  it('shows a dot between spaces, which screen readers hear as a comma', () => {
    render(
      <p>
        one
        <Separator />
        two
      </p>,
    );

    expect(screen.getByRole('paragraph')).toHaveTextContent('one, · two');
    expect(screen.getByText('·')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByText(',')).toHaveClass('visually-hidden');
  });
});
