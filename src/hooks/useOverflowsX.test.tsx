import { act, render, screen } from '@testing-library/react';
import { useRef, type ReactElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fakeResizeObserver, setWidths } from '../test/resize';
import { useOverflowsX } from './useOverflowsX';

function Probe({ child = true }: { readonly child?: boolean }): ReactElement {
  const box = useRef<HTMLDivElement>(null);
  const overflows = useOverflowsX(box);
  return (
    <div ref={box} data-testid="box" data-overflows={String(overflows)}>
      {child ? <span>content</span> : null}
    </div>
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('useOverflowsX', () => {
  it('follows whether the element is wider inside than it shows', () => {
    const { resize, observed } = fakeResizeObserver();
    render(<Probe />);
    const box = screen.getByTestId('box');
    expect(box).toHaveAttribute('data-overflows', 'false');
    // The box and its content are both watched: either can change the answer.
    expect(observed()).toBe(2);

    setWidths(box, 800, 400);
    act(resize);
    expect(box).toHaveAttribute('data-overflows', 'true');

    setWidths(box, 400, 400);
    act(resize);
    expect(box).toHaveAttribute('data-overflows', 'false');
  });

  it('watches an empty element by itself', () => {
    const { observed } = fakeResizeObserver();
    render(<Probe child={false} />);

    expect(observed()).toBe(1);
  });

  it('says no where the browser cannot tell', () => {
    vi.stubGlobal('ResizeObserver', undefined);
    render(<Probe />);

    expect(screen.getByTestId('box')).toHaveAttribute('data-overflows', 'false');
  });

  it('stops watching when it is gone', () => {
    const { resize } = fakeResizeObserver();
    const { unmount } = render(<Probe />);
    unmount();

    expect(() => {
      resize();
    }).not.toThrow();
  });
});
