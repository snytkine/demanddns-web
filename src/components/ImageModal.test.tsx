import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ImageModal } from './ImageModal';

function open(onClose = vi.fn()) {
  render(<ImageModal src="/full/dashboard.png" alt="The Dashboard" onClose={onClose} />);
  return onClose;
}

describe('ImageModal', () => {
  it('shows the full-size picture in a dialog named after it', () => {
    open();

    const dialog = screen.getByRole('dialog', { name: 'The Dashboard' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByRole('img', { name: 'The Dashboard' })).toHaveAttribute('src', '/full/dashboard.png');
    expect(dialog).toHaveTextContent('The Dashboard');
  });

  it('is shown over the whole page, outside the page content', () => {
    open();

    // The dialog sits on its backdrop, which is a child of <body>.
    expect(screen.getByRole('dialog').parentElement?.parentElement).toBe(document.body);
  });

  it('puts the focus on the close button, and keeps it there when Tab is pressed', async () => {
    open();

    expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus();
  });

  it('closes with the close button', async () => {
    const onClose = open();

    await userEvent.click(screen.getByRole('button', { name: 'Close' }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('closes with Escape, and ignores other keys', async () => {
    const onClose = open();

    await userEvent.keyboard('a');
    expect(onClose).not.toHaveBeenCalled();
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('closes with a click outside the picture, but not with a click on it', async () => {
    const onClose = open();

    await userEvent.click(screen.getByRole('img'));
    expect(onClose).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('dialog'));
    expect(onClose).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('presentation'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('keeps the page behind from scrolling while it is open', () => {
    document.body.style.overflow = 'auto';
    const { unmount } = render(<ImageModal src="/x.png" alt="x" onClose={vi.fn()} />);

    expect(document.body.style.overflow).toBe('hidden');
    unmount();
    expect(document.body.style.overflow).toBe('auto');
    document.body.style.overflow = '';
  });

  it('makes the page behind unreachable while it is open, and gives the focus back when it closes', () => {
    const page = document.createElement('div');
    const opener = document.createElement('button');
    page.append(opener);
    document.body.append(page);
    opener.focus();

    const { unmount } = render(<ImageModal src="/x.png" alt="x" onClose={vi.fn()} />);
    expect(page).toHaveAttribute('inert');
    expect(screen.getByRole('presentation')).not.toHaveAttribute('inert');

    unmount();
    expect(page).not.toHaveAttribute('inert');
    expect(opener).toHaveFocus();
    page.remove();
  });

  it('leaves alone what was inert before it opened', () => {
    const hidden = document.createElement('div');
    hidden.setAttribute('inert', '');
    document.body.append(hidden);

    const { unmount } = render(<ImageModal src="/x.png" alt="x" onClose={vi.fn()} />);
    unmount();

    expect(hidden).toHaveAttribute('inert');
    hidden.remove();
  });

  it('stops listening for Escape once it is gone', async () => {
    const onClose = vi.fn();
    const { unmount } = render(<ImageModal src="/x.png" alt="x" onClose={onClose} />);
    unmount();

    await userEvent.keyboard('{Escape}');

    expect(onClose).not.toHaveBeenCalled();
  });
});
