import { useSyncExternalStore } from 'react';

/** Whether the CSS media query matches now; follows its changes, such as the window being resized. */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (changed) => {
      const media = window.matchMedia(query);
      media.addEventListener('change', changed);
      return (): void => {
        media.removeEventListener('change', changed);
      };
    },
    () => window.matchMedia(query).matches,
    // The width of the window is not known while the static HTML is made.
    () => false,
  );
}
