import { useCallback, useEffect, useSyncExternalStore } from 'react';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'demanddns-theme';

const listeners = new Set<() => void>();

function subscribe(changed: () => void): () => void {
  listeners.add(changed);
  return () => {
    listeners.delete(changed);
  };
}

/** The theme lives in the document: index.html sets it before first paint from storage or the system setting. */
function currentTheme(): Theme {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
  for (const changed of listeners) changed();
}

export function useTheme(): { theme: Theme; toggleTheme: () => void } {
  // The static HTML is made for the light theme; React follows with the real one right after it took over.
  const theme = useSyncExternalStore(subscribe, currentTheme, () => 'light' as const);

  useEffect(() => {
    if (!document.documentElement.dataset.theme) applyTheme(currentTheme());
  }, []);

  const toggleTheme = useCallback(() => {
    const next: Theme = currentTheme() === 'light' ? 'dark' : 'light';
    applyTheme(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage can be unavailable (private mode); the toggle still works for this visit.
    }
  }, []);

  return { theme, toggleTheme };
}
