import { useMemo } from 'react';
import { docSearch, type DocHit } from '../lib/docSearch';

/** The documentation sections that `query` finds, best first; none for an empty query. */
export function useDocSearch(query: string): readonly DocHit[] {
  return useMemo(() => docSearch().search(query), [query]);
}
