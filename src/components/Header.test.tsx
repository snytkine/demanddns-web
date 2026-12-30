import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { PHONE_QUERY } from '../config/site';
import { stubMatchMedia } from '../test/setup';
import { describe, expect, it, vi } from 'vitest';
import { Header } from './Header';

function renderHeader(path = '/', onToggleTheme = vi.fn()) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Header theme="light" onToggleTheme={onToggleTheme} />
    </MemoryRouter>,
  );
  return onToggleTheme;
}

describe('Header', () => {
  it('shows the project name linking home', () => {
    renderHeader();
    expect(screen.getByRole('link', { name: 'Demand DNS' })).toHaveAttribute('href', '/');
  });

  it('lists the six navigation items in order, each with an icon', () => {
    renderHeader();
    const links = within(screen.getByRole('navigation', { name: 'Main' })).getAllByRole('link');
    expect(links.map((link) => link.textContent)).toEqual([
      'Home',
      'Features',
      'Documentation',
      'Tutorials',
      'Download',
      'Support',
    ]);
    for (const link of links) expect(link.querySelector('.glass-icon')).not.toBeNull();
  });

  it('shows the short label of long items on phones, and it is then the name of the link', () => {
    stubMatchMedia((query) => query === PHONE_QUERY);
    renderHeader();
    expect(screen.getByRole('link', { name: 'Docs' })).toHaveTextContent(/^Docs$/);
    expect(screen.getByRole('link', { name: 'Home' })).toBeInTheDocument();
    expect(screen.queryByText('Documentation')).not.toBeInTheDocument();
  });

  it('marks only the current page as active', () => {
    renderHeader('/features');
    expect(screen.getByRole('link', { name: 'Features' })).toHaveClass('active');
    expect(screen.getByRole('link', { name: 'Home' })).not.toHaveClass('active');
  });

  it('passes theme toggling through', async () => {
    const onToggleTheme = renderHeader();
    await userEvent.click(screen.getByRole('switch', { name: 'Dark mode' }));
    expect(onToggleTheme).toHaveBeenCalledOnce();
  });
});
