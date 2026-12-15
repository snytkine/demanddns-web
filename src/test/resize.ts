import { vi } from 'vitest';

/** Stands in for the browser's ResizeObserver, which jsdom does not have; `resize` calls the observers. */
export function fakeResizeObserver(): { resize: () => void; observed: () => number } {
  const callbacks = new Set<() => void>();
  let observed = 0;
  vi.stubGlobal(
    'ResizeObserver',
    class {
      private readonly callback: () => void;
      constructor(callback: () => void) {
        this.callback = callback;
        callbacks.add(callback);
      }
      observe(): void {
        observed += 1;
      }
      disconnect(): void {
        callbacks.delete(this.callback);
      }
    },
  );
  return {
    resize: () => {
      callbacks.forEach((callback) => {
        callback();
      });
    },
    observed: () => observed,
  };
}

/** Makes an element as wide inside, and as wide shown, as given. */
export function setWidths(element: HTMLElement, scrollWidth: number, clientWidth: number): void {
  Object.defineProperty(element, 'scrollWidth', { configurable: true, value: scrollWidth });
  Object.defineProperty(element, 'clientWidth', { configurable: true, value: clientWidth });
}
