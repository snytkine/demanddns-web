import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { App } from './App';

vi.mock('./components/NetworkScene', () => ({
  default: () => <div data-testid="scene" />,
}));

function renderApp(path = '/', basename?: string) {
  return render(
    <MemoryRouter initialEntries={[path]} basename={basename}>
      <App />
    </MemoryRouter>,
  );
}

describe('App', () => {
  it('shows the home page with header, background and footer', async () => {
    const { container } = renderApp();
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toHaveTextContent('Demand DNS');
    expect(container.querySelector('.background')).not.toBeNull();
    expect(await screen.findByTestId('scene')).toBeInTheDocument();
  });

  it.each([
    ['/features', 'Features'],
    ['/documentation', 'Documentation'],
    ['/tutorials', 'Tutorials'],
    ['/download', 'Download'],
    ['/support', 'Support'],
    ['/release-notes', 'Release notes'],
    ['/privacy', 'Privacy'],
    ['/app-license', 'App license'],
    ['/app-privacy', 'App privacy'],
  ])('shows the %s page', (path, title) => {
    renderApp(path);
    expect(within(screen.getByRole('main')).getByRole('heading', { level: 1, name: title })).toBeInTheDocument();
  });

  it.each([
    ['/', 'Demand DNS — DNS server for macOS, Windows and Linux'],
    ['/features', 'Features — Demand DNS'],
    ['/tutorials', 'Tutorials — Demand DNS'],
    ['/download', 'Download — Demand DNS'],
    ['/support', 'Support — Demand DNS'],
    ['/release-notes', 'Release notes — Demand DNS'],
    ['/app-license', 'App license — Demand DNS'],
    ['/app-privacy', 'App privacy — Demand DNS'],
    ['/no-such-page', 'Page not found — Demand DNS'],
  ])('names the browser tab after the page %s', (path, title) => {
    renderApp(path);
    expect(document.title).toBe(title);
  });

  it('starts with "Skip to content", which moves the focus to the page', async () => {
    renderApp('/features');

    await userEvent.tab();
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');

    expect(screen.getByRole('main')).toHaveFocus();
  });

  it('opens a topic of the documentation from its address', () => {
    renderApp('/documentation/blocklists');
    expect(
      within(screen.getByRole('main')).getByRole('heading', { level: 2, name: 'Block lists' }),
    ).toBeInTheDocument();
  });

  it('changes the topic of the documentation when another topic is chosen in the list', async () => {
    renderApp('/documentation');
    const main = within(screen.getByRole('main'));
    expect(main.getByRole('heading', { level: 2, name: 'All topics' })).toBeInTheDocument();
    const list = within(main.getByRole('navigation', { name: 'Documentation topics' }));

    await userEvent.click(list.getByRole('link', { name: 'Block lists' }));

    expect(main.getByRole('heading', { level: 2, name: 'Block lists' })).toBeInTheDocument();
    expect(main.queryByRole('heading', { level: 2, name: 'All topics' })).not.toBeInTheDocument();
    expect(list.getByRole('link', { name: 'Block lists' })).toHaveAttribute('aria-current', 'page');
  });

  it('opens the start of the documentation from the menu', async () => {
    const { container } = renderApp('/');
    const nav = screen.getByRole('navigation', { name: 'Main' });
    await userEvent.click(within(nav).getByRole('link', { name: 'Documentation' }));
    fireEvent.animationEnd(container.querySelector('.page')!);

    expect(within(screen.getByRole('main')).getByRole('heading', { level: 2, name: 'All topics' })).toBeVisible();
  });

  it('opens a deep link served under a repository path, as on GitHub Pages', () => {
    renderApp('/demanddns-web/features', '/demanddns-web/');
    expect(within(screen.getByRole('main')).getByRole('heading', { level: 1, name: 'Features' })).toBeInTheDocument();
    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(within(nav).getByRole('link', { name: 'Download' })).toHaveAttribute('href', '/demanddns-web/download');
  });

  it('shows the placeholder text on the Tutorials page', () => {
    renderApp('/tutorials');
    expect(within(screen.getByRole('main')).getByText('Tutorials coming soon')).toBeInTheDocument();
  });

  it.each(['/nope', '/documentation/nope'])('shows a not-found page for the unknown address %s', (path) => {
    renderApp(path);
    expect(document.title).toBe('Page not found — Demand DNS');
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'home page' })).toHaveAttribute('href', '/');
  });

  it('navigates between pages through the menu', async () => {
    const { container } = renderApp('/features');
    const nav = screen.getByRole('navigation', { name: 'Main' });
    await userEvent.click(within(nav).getByRole('link', { name: 'Documentation' }));
    fireEvent.animationEnd(container.querySelector('.page')!);
    expect(within(screen.getByRole('main')).getByRole('heading', { level: 1, name: 'Documentation' })).toBeVisible();
  });

  it('switches between light and dark mode', async () => {
    renderApp('/features');
    const toggle = screen.getByRole('switch', { name: 'Dark mode' });
    expect(document.documentElement.dataset.theme).toBe('light');
    await userEvent.click(toggle);
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(toggle).toHaveAttribute('aria-checked', 'true');
  });
});
