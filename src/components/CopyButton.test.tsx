import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { COPY_MESSAGE_MS } from '../config/site';
import { CopyButton } from './CopyButton';

const writeText = vi.fn<(text: string) => Promise<void>>();

async function clickCopy(): Promise<void> {
  render(<CopyButton text="hello@example.com" label="Copy email address" />);
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Copy email address' }));
    await Promise.resolve();
  });
}

describe('CopyButton', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    writeText.mockReset().mockResolvedValue();
    vi.stubGlobal('navigator', { clipboard: { writeText } });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('says nothing before it is used', () => {
    render(<CopyButton text="hello@example.com" label="Copy email address" />);
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('copies the text and says so for a moment', async () => {
    await clickCopy();

    expect(writeText).toHaveBeenCalledExactlyOnceWith('hello@example.com');
    expect(screen.getByRole('status')).toHaveTextContent('Copied');

    act(() => {
      vi.advanceTimersByTime(COPY_MESSAGE_MS);
    });
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('says when the browser does not allow copying', async () => {
    writeText.mockRejectedValue(new Error('denied'));
    await clickCopy();
    expect(screen.getByRole('status')).toHaveTextContent('Could not copy');
  });

  it('says when the browser has no clipboard, as without HTTPS', async () => {
    vi.stubGlobal('navigator', {});
    await clickCopy();
    expect(screen.getByRole('status')).toHaveTextContent('Could not copy');
  });
});
