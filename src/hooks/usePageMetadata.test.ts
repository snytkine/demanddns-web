import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { findPage } from '../config/pages';
import { usePageMetadata } from './usePageMetadata';

const canonicals = () =>
  [...document.head.querySelectorAll('link[rel="canonical"]')].map((l) => l.getAttribute('href'));
const description = () => document.head.querySelector('meta[name="description"]')?.getAttribute('content');

describe('usePageMetadata', () => {
  beforeEach(() => {
    document.head.innerHTML = '<meta name="description" content="old" />';
  });
  afterEach(() => {
    document.head.innerHTML = '';
  });

  it('follows the visitor from page to page', () => {
    const { rerender } = renderHook(
      ({ path }) => {
        usePageMetadata(path);
      },
      { initialProps: { path: '/features' } },
    );
    expect(canonicals()).toEqual(['https://demanddns.com/features']);
    expect(description()).toBe(findPage('/features')?.description);

    rerender({ path: '/' });
    expect(canonicals()).toEqual(['https://demanddns.com/']);
    expect(description()).toBe(findPage('/')?.description);
  });

  it('gives the address without the slash at the end', () => {
    renderHook(() => {
      usePageMetadata('/features/');
    });

    expect(canonicals()).toEqual(['https://demanddns.com/features']);
  });

  it('gives no canonical address for a page that does not exist', () => {
    const { rerender } = renderHook(
      ({ path }) => {
        usePageMetadata(path);
      },
      { initialProps: { path: '/features' } },
    );

    rerender({ path: '/no-such-page' });

    expect(canonicals()).toEqual([]);
  });
});
