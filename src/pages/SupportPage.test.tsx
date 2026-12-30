import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { SupportPage } from './SupportPage';

function renderPage(): void {
  render(
    <MemoryRouter>
      <SupportPage />
    </MemoryRouter>,
  );
}

describe('SupportPage', () => {
  it('has a block for issues and a block for contact', () => {
    renderPage();
    expect(screen.getByRole('heading', { level: 1, name: 'Support' })).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual([
      'Bug reports and Feature requests',
      'Contact us',
    ]);
    expect(document.title).toBe('Support — Demand DNS');
  });

  it('links to the GitHub issues of the public repository', () => {
    renderPage();
    expect(screen.getByRole('link', { name: /^Open GitHub issues/ })).toHaveAttribute(
      'href',
      'https://github.com/snytkine/demanddns-web/issues',
    );
  });

  it('shows the email address as a link and copies it with the button', async () => {
    const user = userEvent.setup();
    renderPage();
    expect(screen.getByRole('link', { name: 'support@demanddns.com' })).toHaveAttribute(
      'href',
      'mailto:support@demanddns.com',
    );

    await user.click(screen.getByRole('button', { name: 'Copy email address' }));

    expect(await navigator.clipboard.readText()).toBe('support@demanddns.com');
    expect(screen.getByRole('status')).toHaveTextContent('Copied');
  });
});
