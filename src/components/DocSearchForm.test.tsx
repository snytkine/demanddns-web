import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DocSearchForm } from './DocSearchForm';

function renderForm(query = '') {
  const onSearch = vi.fn();
  const onClear = vi.fn();
  const view = render(<DocSearchForm query={query} onSearch={onSearch} onClear={onClear} />);
  return { ...view, onSearch, onClear, field: screen.getByRole('searchbox', { name: 'Search documentation' }) };
}

describe('DocSearchForm', () => {
  it('is a labelled search with a field and a button', () => {
    renderForm('dns');

    expect(screen.getByRole('search', { name: 'Search documentation' })).toBeInTheDocument();
    expect(screen.getByRole('searchbox', { name: 'Search documentation' })).toHaveValue('dns');
    expect(screen.getByRole('button', { name: 'Search documentation' })).toBeInTheDocument();
  });

  it('searches for the words typed, with Enter or the button', async () => {
    const { onSearch, field } = renderForm();

    await userEvent.type(field, '  enable https {Enter}');
    expect(onSearch).toHaveBeenLastCalledWith('enable https');

    await userEvent.click(screen.getByRole('button', { name: 'Search documentation' }));
    expect(onSearch).toHaveBeenCalledTimes(2);
  });

  it('ends the search when the field is searched empty, cleared or Escape is pressed', async () => {
    const { onSearch, onClear, field } = renderForm('dns');

    await userEvent.clear(field);
    expect(onClear).toHaveBeenCalledTimes(1);

    await userEvent.type(field, '   {Enter}');
    expect(onClear).toHaveBeenCalledTimes(2);

    await userEvent.type(field, 'zones{Escape}');
    expect(onClear).toHaveBeenCalledTimes(3);
    expect(field).toHaveValue('');
    expect(onSearch).not.toHaveBeenCalled();
  });

  it('follows the search in the address when it changes', () => {
    const { rerender, onSearch, onClear } = renderForm('dns');

    rerender(<DocSearchForm query="zones" onSearch={onSearch} onClear={onClear} />);

    expect(screen.getByRole('searchbox')).toHaveValue('zones');
  });
});
