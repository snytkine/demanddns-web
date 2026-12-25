import { act } from '@testing-library/react';
import { StrictMode } from 'react';
import { hydrateRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { PHONE_QUERY } from './config/site';
import { fetchReleaseData, pages, render } from './entry-server';
import { ReleaseDataContext, type ReleaseData } from './lib/releaseData';
import { githubWith, sampleReleases } from './test/releases';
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
async function hydrate(
  path: string,
  releases: ReleaseData | null = null,
): Promise<{ box: HTMLElement; problems: unknown[] }> {
  const box = document.createElement('div');
  box.innerHTML = render(path, releases);
  document.body.append(box);
  const problems: unknown[] = [];
  await act(async () => {
    root = hydrateRoot(
      box,
      <StrictMode>
        <MemoryRouter initialEntries={[path]}>
          <ReleaseDataContext value={releases}>
            <App />
          </ReleaseDataContext>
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

  it('shows the releases it was made with, also when GitHub cannot be asked again', async () => {
    const releases = await fetchReleaseData(githubWith(sampleReleases));

    const notes = await hydrate('/release-notes', releases);
    expect(notes.problems).toEqual([]);
    expect(notes.box).toHaveTextContent('a sample feature of the newest version');
    act(() => root?.unmount());

    const download = await hydrate('/download', releases);
    expect(download.problems).toEqual([]);
    expect(download.box).toHaveTextContent('Version 9.8.7');
    expect(download.box).not.toHaveTextContent('Could not check for the latest version');
  });

  it('shows a release that is newer than the static page once GitHub answers', async () => {
    const releases = await fetchReleaseData(githubWith(sampleReleases));
    const newer = { ...sampleReleases[2]!, tag_name: 'v9.9.9' };
    vi.stubGlobal('fetch', githubWith([newer]));

    const { box, problems } = await hydrate('/release-notes', releases);

    expect(problems).toEqual([]);
    await vi.waitFor(() => {
      expect(box).toHaveTextContent('Version 9.9.9');
    });
  });

  it('links to the releases instead of waiting for release notes that need JavaScript', () => {
    expect(render('/release-notes')).toContain('Older releases');
    expect(render('/release-notes')).not.toContain('Loading the release notes');
  });

  it('has a page for addresses that do not exist', () => {
    expect(render('/404')).toContain('Page not found');
  });
});
