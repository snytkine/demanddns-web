import { useSyncExternalStore } from 'react';

const never = (): (() => void) => () => undefined;

/**
 * False in the static HTML and while React takes it over, true from then on. The first render in the
 * browser must equal the static HTML, so what only the browser knows is shown once this is true.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
}
