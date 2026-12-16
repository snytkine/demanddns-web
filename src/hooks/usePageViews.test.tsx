import { render } from '@testing-library/react';
import { StrictMode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { initAnalytics } from '../lib/analytics';
import { usePageViews } from './usePageViews';

function Probe({ path }: { readonly path: string }) {
  usePageViews(path);
  return null;
}

/** Starts analytics and records the page views it sends. */
function recordPageViews() {
  initAnalytics('G-TEST');
  const gtag = vi.fn();
  window.gtag = gtag;
  return () => gtag.mock.calls.filter(([command]) => command === 'event').map(([, , params]) => params as object);
}

describe('usePageViews', () => {
  it('sends a view for the first page and for each new page', () => {
    const views = recordPageViews();
    const { rerender } = render(<Probe path="/" />);
    rerender(<Probe path="/features" />);

    expect(views()).toEqual([
      expect.objectContaining({ page_path: '/', page_title: 'Demand DNS' }),
      expect.objectContaining({ page_path: '/features', page_title: 'Features — Demand DNS' }),
    ]);
  });

  it('does not count the same page twice, also in StrictMode', () => {
    const views = recordPageViews();
    const { rerender } = render(
      <StrictMode>
        <Probe path="/download" />
      </StrictMode>,
    );
    rerender(
      <StrictMode>
        <Probe path="/download" />
      </StrictMode>,
    );

    expect(views()).toHaveLength(1);
  });

  it('reports a page it does not know by the tab title', () => {
    const views = recordPageViews();
    document.title = 'Page not found — Demand DNS';
    render(<Probe path="/nowhere" />);

    expect(views()).toEqual([expect.objectContaining({ page_title: 'Page not found — Demand DNS' })]);
  });

  it('sends nothing when analytics is not started', () => {
    const gtag = vi.fn();
    window.gtag = gtag;
    render(<Probe path="/" />);
    expect(gtag).not.toHaveBeenCalled();
  });
});
