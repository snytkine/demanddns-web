import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { PHONE_QUERY } from './config/site';
import { expectNoA11yViolations } from './test/a11y';
import { stubMatchMedia } from './test/setup';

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
  '/documentation#allow-lists',
  '/documentation?q=zone',
  '/documentation?q=nothing-matches-this',
  '/tutorials',
  '/download',
  '/release-notes',
  '/privacy',
  '/app-license',
  '/app-privacy',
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
 * The accessibility check of the whole site (WCAG 2.2 AA): axe on every page, in both themes, at
 * desktop and phone width. The deploy workflow runs it in its own step (`npm run test:a11y`), so a
 * problem blocks deployment.
 */
const WIDTHS = [
  ['desktop', () => false],
  // Phones get the short tab labels.
  ['phone', (query: string) => query === PHONE_QUERY],
] as const;

describe('accessibility of the site', () => {
  describe.each(
    WIDTHS.flatMap(([width, matches]) => (['light', 'dark'] as const).map((theme) => [width, theme, matches] as const)),
  )('at %s width in the %s theme', (_, theme, matches) => {
    it.each(PAGES)('has no problems on %s', async (path) => {
      stubMatchMedia(matches);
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
