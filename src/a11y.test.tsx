import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { expectNoA11yViolations } from './test/a11y';

// WebGL does not run here; the scene's own markup is checked in its own test.
vi.mock('./components/NetworkScene', () => ({
  default: () => <div data-testid="scene" />,
}));

/** Every page of the site, and the states of a page that show other markup. */
const PAGES = [
  '/',
  '/features',
  '/documentation',
  '/documentation#blocklists',
  '/documentation?q=zone',
  '/documentation?q=nothing-matches-this',
  '/tutorials',
  '/download',
  '/release-notes',
  '/no-such-page',
] as const;

function renderSite(path: string): void {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

/**
 * The accessibility check of the whole site (WCAG 2.2 AA): axe on every page, in both themes. The
 * deploy workflow runs this file as its own step, so a problem blocks deployment.
 */
describe('accessibility of the site', () => {
  describe.each(['light', 'dark'] as const)('in the %s theme', (theme) => {
    it.each(PAGES)('has no problems on %s', async (path) => {
      // As index.html sets it before the first paint.
      document.documentElement.dataset.theme = theme;
      renderSite(path);
      await screen.findByRole('main');
      expect(document.documentElement.dataset.theme).toBe(theme);

      await expectNoA11yViolations(document.body, { wholeWindow: true });
    });
  });

  it('has no problems with a screenshot opened at full size', async () => {
    renderSite('/features');
    const [enlarge] = await screen.findAllByRole('button', { name: /^Enlarge the screenshot/ });
    if (!enlarge) throw new Error('no screenshot on the Features page');

    await userEvent.click(enlarge);

    await expectNoA11yViolations(screen.getByRole('dialog'));
  });
});
