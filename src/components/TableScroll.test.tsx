import { act, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { fakeResizeObserver, setWidths } from '../test/resize';
import { TableScroll } from './TableScroll';

function renderTable(): HTMLElement {
  render(
    <TableScroll>
      <table>
        <tbody>
          <tr>
            <td>cell</td>
          </tr>
        </tbody>
      </table>
    </TableScroll>,
  );
  const box = screen.getByRole('table').parentElement;
  if (!box) throw new Error('no box');
  return box;
}

describe('TableScroll', () => {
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
});
