import { act } from '@testing-library/react';
import { StrictMode } from 'react';
import { hydrateRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { PHONE_QUERY } from './config/site';
import { pages, render } from './entry-server';
import { stubMatchMedia } from './test/setup';

vi.mock('./components/NetworkScene', () => ({
  default: () => <div data-testid="scene" />,
}));

let root: Root | undefined;
afterEach(() => {
  act(() => root?.unmount());
  root = undefined;
  document.body.innerHTML = '';
  vi.unstubAllGlobals();
});

/** Opens a static page as a browser does, and gives what React had to repair while it took the page over. */
async function hydrate(path: string): Promise<{ box: HTMLElement; problems: unknown[] }> {
  const box = document.createElement('div');
  box.innerHTML = render(path);
  document.body.append(box);
  const problems: unknown[] = [];
  await act(async () => {
    root = hydrateRoot(
      box,
      <StrictMode>
        <MemoryRouter initialEntries={[path]}>
          <App />
        </MemoryRouter>
      </StrictMode>,
      { onRecoverableError: (error) => problems.push(error) },
    );
    await Promise.resolve();
  });
  return { box, problems };
}

describe('the static HTML', () => {
  it.each(pages.map((page) => page.path))('has the text of %s, and React takes it over unchanged', async (path) => {
    const text = render(path).replace(/<[^>]+>/g, ' ');
    expect(render(path)).toMatch(/<h1[^>]*>[^<]+/);
    expect(text).not.toContain('Page not found');

    const { problems } = await hydrate(path);

    expect(problems).toEqual([]);
  });

  it('is taken over by a visitor with a dark theme, a phone and Windows, who then sees the page made for them', async () => {
    document.documentElement.dataset.theme = 'dark';
    stubMatchMedia((query) => query === PHONE_QUERY);
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (Windows NT 10.0; Win64; x64)');

    const { box, problems } = await hydrate('/download');

    expect(problems).toEqual([]);
    expect(box.querySelector('[role="switch"]')).toHaveAttribute('aria-checked', 'true');
    expect([...box.querySelectorAll('.nav__item')].map((item) => item.textContent)).toContain('Docs');
    expect(box.querySelector('.download-card')).toHaveClass('download-card--windows');
  });

  it('has the place of the animation, which only starts in the browser', async () => {
    expect(render('/')).toContain('scene--loading');

    const { box } = await hydrate('/');

    expect(box.querySelector('[data-testid="scene"]')).not.toBeNull();
  });

  it('links to the releases instead of waiting for release notes that need JavaScript', () => {
    expect(render('/release-notes')).toContain('Older releases');
    expect(render('/release-notes')).not.toContain('Loading the release notes');
  });

  it('has a page for addresses that do not exist', () => {
    expect(render('/404')).toContain('Page not found');
  });
});
