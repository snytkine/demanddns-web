import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useDocSearch } from './useDocSearch';

describe('useDocSearch', () => {
  it('finds the sections of the documentation for a search, and none for no search', () => {
    const { result, rerender } = renderHook(({ query }) => useDocSearch(query), { initialProps: { query: '' } });
    expect(result.current).toEqual([]);

    rerender({ query: 'block list' });

    expect(result.current.length).toBeGreaterThan(0);
    expect(result.current.map((hit) => hit.topicId)).toContain('blocklists');
  });
});
