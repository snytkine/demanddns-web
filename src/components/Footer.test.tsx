import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Footer } from './Footer';

afterEach(() => {
  vi.useRealTimers();
});

function renderIn(year: number) {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(year, 5, 15));
  render(
    <MemoryRouter>
      <Footer />
    </MemoryRouter>,
  );
  return screen.getByRole('contentinfo');
}

describe('Footer', () => {
  it('shows only the start year in 2026', () => {
    expect(renderIn(2026)).toHaveTextContent(/^Copyright © 2026 Demand DNS · Privacy$/);
  });

  it('shows a range from 2026 to the current year afterwards', () => {
    expect(renderIn(2029)).toHaveTextContent(/^Copyright © 2026 - 2029 Demand DNS · Privacy$/);
  });

  it('links to the privacy notice', () => {
    const footer = renderIn(2026);
    expect(within(footer).getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy');
  });
});
