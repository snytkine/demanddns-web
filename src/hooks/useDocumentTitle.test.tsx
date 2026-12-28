import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { documentTitle } from '../config/site';
import { useDocumentTitle } from './useDocumentTitle';

describe('documentTitle', () => {
  it('puts the page before the site', () => {
    expect(documentTitle('Features')).toBe('Features — Demand DNS');
  });

  it('is the title of the home page without a page', () => {
    expect(documentTitle()).toBe('Demand DNS — DNS server for macOS, Windows and Linux');
    expect(documentTitle('')).toBe('Demand DNS — DNS server for macOS, Windows and Linux');
  });
});

interface PageProps {
  readonly page: string | undefined;
}

const DOWNLOAD: PageProps = { page: 'Download' };

describe('useDocumentTitle', () => {
  it('sets the title of the browser tab, and follows the page', () => {
    const { rerender } = renderHook(
      ({ page }: PageProps) => {
        useDocumentTitle(page);
      },
      { initialProps: DOWNLOAD },
    );
    expect(document.title).toBe('Download — Demand DNS');

    rerender({ page: undefined });
    expect(document.title).toBe('Demand DNS — DNS server for macOS, Windows and Linux');
  });
});
