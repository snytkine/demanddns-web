import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Link, MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { initAnalytics } from '../lib/analytics';
import { PageTransition } from './PageTransition';

function renderTransition() {
  render(
    <MemoryRouter initialEntries={['/one']}>
      <Link to="/two">go</Link>
      <PageTransition>{(location) => <p data-testid="content">{location.pathname}</p>}</PageTransition>
    </MemoryRouter>,
  );
  const content = () => screen.getByTestId('content');
  const page = () => content().parentElement!;
  return { content, page };
}

describe('PageTransition', () => {
  it('shows the current page with the enter animation', () => {
    const { content, page } = renderTransition();
    expect(content()).toHaveTextContent('/one');
    expect(page()).toHaveClass('page--enter');
  });

  it('keeps the old page on screen while it animates out', async () => {
    const { content, page } = renderTransition();
    await userEvent.click(screen.getByRole('link', { name: 'go' }));
    expect(page()).toHaveClass('page--exit');
    expect(content()).toHaveTextContent('/one');
  });

  it('swaps in the new page and scrolls to the top when the exit animation ends', async () => {
    const { content, page } = renderTransition();
    await userEvent.click(screen.getByRole('link', { name: 'go' }));
    fireEvent.animationEnd(page());
    expect(content()).toHaveTextContent('/two');
    expect(page()).toHaveClass('page--enter');
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it('moves the focus to the heading of the new page, but not on the first page', async () => {
    render(
      <MemoryRouter initialEntries={['/one']}>
        <Link to="/two">go</Link>
        <PageTransition>{(location) => <h1>{location.pathname}</h1>}</PageTransition>
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading')).not.toHaveFocus();

    await userEvent.click(screen.getByRole('link', { name: 'go' }));
    fireEvent.animationEnd(screen.getByRole('heading').parentElement!);

    const heading = screen.getByRole('heading', { name: '/two' });
    expect(heading).toHaveFocus();
    expect(heading).toHaveAttribute('tabindex', '-1');
  });

  it('leaves the focus alone when the new page has no heading', async () => {
    const { page } = renderTransition();
    await userEvent.click(screen.getByRole('link', { name: 'go' }));
    fireEvent.animationEnd(page());
    expect(screen.getByRole('link', { name: 'go' })).toHaveFocus();
  });

  it('ignores animations that end inside the page', async () => {
    const { content, page } = renderTransition();
    await userEvent.click(screen.getByRole('link', { name: 'go' }));
    fireEvent.animationEnd(content());
    expect(content()).toHaveTextContent('/one');
    expect(page()).toHaveClass('page--exit');
  });

  it('does nothing when the enter animation ends', () => {
    const { content, page } = renderTransition();
    fireEvent.animationEnd(page());
    expect(content()).toHaveTextContent('/one');
    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  it('shows another documentation topic at once, and counts it as a page view', async () => {
    initAnalytics('G-TEST');
    const gtag = vi.fn();
    window.gtag = gtag;
    render(
      <MemoryRouter initialEntries={['/documentation']}>
        <Link to="/documentation/zones">zones</Link>
        <PageTransition>{(location) => <p data-testid="content">{location.pathname}</p>}</PageTransition>
      </MemoryRouter>,
    );

    await userEvent.click(screen.getByRole('link', { name: 'zones' }));

    expect(screen.getByTestId('content')).toHaveTextContent('/documentation/zones');
    expect(screen.getByTestId('content').parentElement).toHaveClass('page--enter');
    expect(gtag).toHaveBeenLastCalledWith(
      'event',
      'page_view',
      expect.objectContaining({
        page_path: '/documentation/zones',
        page_title: 'Zones and records — Documentation — Demand DNS',
      }),
    );
  });

  it('follows a change of the part after the # at once, without animating the page out', async () => {
    render(
      <MemoryRouter initialEntries={['/one']}>
        <Link to="/one#topic">same page</Link>
        <PageTransition>
          {(location) => <p data-testid="content">{location.pathname + location.hash}</p>}
        </PageTransition>
      </MemoryRouter>,
    );

    await userEvent.click(screen.getByRole('link', { name: 'same page' }));

    expect(screen.getByTestId('content')).toHaveTextContent('/one#topic');
    expect(screen.getByTestId('content').parentElement).toHaveClass('page--enter');
    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  describe('page views', () => {
    function Page({ path }: { readonly path: string }) {
      useDocumentTitle(path === '/one' ? 'One' : 'Two');
      return <p data-testid="content">{path}</p>;
    }

    /** Starts analytics and records the paths and titles of the page views sent. */
    function recordPageViews() {
      initAnalytics('G-TEST');
      const gtag = vi.fn();
      window.gtag = gtag;
      return () =>
        gtag.mock.calls
          .filter(([command]) => command === 'event')
          .map(([, , params]) => {
            const { page_path, page_title } = params as { page_path: string; page_title: string };
            return [page_path, page_title];
          });
    }

    function renderPages() {
      render(
        <MemoryRouter initialEntries={['/one']}>
          <Link to="/two">go</Link>
          <Link to="/one#topic">topic</Link>
          <Link to="/one?q=words">search</Link>
          <PageTransition>{(location) => <Page path={location.pathname} />}</PageTransition>
        </MemoryRouter>,
      );
    }

    it('counts the first page, and the next one only once it is on screen, with its own title', async () => {
      const views = recordPageViews();
      renderPages();
      expect(views()).toEqual([['/one', 'One — Demand DNS']]);

      await userEvent.click(screen.getByRole('link', { name: 'go' }));
      expect(views()).toHaveLength(1);

      fireEvent.animationEnd(screen.getByTestId('content').parentElement!);
      expect(views()).toEqual([
        ['/one', 'One — Demand DNS'],
        ['/two', 'Two — Demand DNS'],
      ]);
    });

    it('does not count a change of the part after the # or of the query', async () => {
      const views = recordPageViews();
      renderPages();
      await userEvent.click(screen.getByRole('link', { name: 'topic' }));
      await userEvent.click(screen.getByRole('link', { name: 'search' }));
      expect(views()).toHaveLength(1);
    });
  });
});
