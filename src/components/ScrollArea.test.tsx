import { act, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { fakeResizeObserver, setWidths } from '../test/resize';
import { ScrollArea } from './ScrollArea';

function renderTable(): HTMLElement {
  render(
    <ScrollArea as="div" className="table-scroll" label="Table, scrolls sideways">
      <table>
        <tbody>
          <tr>
            <td>cell</td>
          </tr>
        </tbody>
      </table>
    </ScrollArea>,
  );
  const box = screen.getByRole('table').parentElement;
  if (!box) throw new Error('no box');
  return box;
}

describe('ScrollArea', () => {
  it('adds no Tab stop while the table fits', () => {
    fakeResizeObserver();
    const box = renderTable();
    expect(box).toHaveClass('table-scroll');
    expect(box).not.toHaveAttribute('tabindex');
    expect(screen.queryByRole('region')).not.toBeInTheDocument();
  });

  it('becomes a named Tab stop while the table is wider than the page', () => {
    const { resize } = fakeResizeObserver();
    const box = renderTable();

    setWidths(box, 900, 300);
    act(resize);

    expect(screen.getByRole('region', { name: 'Table, scrolls sideways' })).toHaveAttribute('tabindex', '0');
  });

  it('can be a block of code that scrolls itself', () => {
    const { resize } = fakeResizeObserver();
    render(
      <ScrollArea as="pre" label="Code, scrolls sideways">
        <code>a very long line</code>
      </ScrollArea>,
    );
    const block = screen.getByText('a very long line').parentElement;
    if (!block) throw new Error('no block');
    expect(block.tagName).toBe('PRE');
    expect(block).not.toHaveAttribute('tabindex');

    setWidths(block, 900, 300);
    act(resize);

    expect(screen.getByRole('region', { name: 'Code, scrolls sideways' })).toBe(block);
  });
});
