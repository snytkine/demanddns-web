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
    expect(renderIn(2026)).toHaveTextContent(/^Copyright © 2026 Demand DNS\s*Privacy/);
  });

  it('shows a range from 2026 to the current year afterwards', () => {
    expect(renderIn(2029)).toHaveTextContent(/^Copyright © 2026 - 2029 Demand DNS\s*Privacy/);
  });

  it('links to the privacy notice, the app license and the app privacy page', () => {
    const links = within(renderIn(2026)).getAllByRole('link');

    expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
      ['Privacy', '/privacy'],
      ['App license', '/app-license'],
      ['App privacy', '/app-privacy'],
    ]);
  });

  it('has a separator before every link, which screen readers skip', () => {
    const separators = renderIn(2026).querySelectorAll('svg');

    expect(separators).toHaveLength(3);
    for (const separator of separators) {
      expect(separator).toHaveAttribute('aria-hidden', 'true');
      expect(separator.nextElementSibling?.tagName).toBe('A');
    }
  });
});
