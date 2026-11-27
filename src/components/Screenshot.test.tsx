import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { findScreenshot } from '../config/screenshots';
import { Screenshot } from './Screenshot';

describe('Screenshot', () => {
  it('shows the small picture with its description under it', () => {
    const { container } = render(<Screenshot name="dashboard" alt="The Dashboard" />);

    const image = container.querySelector('img');
    expect(image).toHaveAttribute('src', findScreenshot('dashboard')?.small);
    expect(image).toHaveAttribute('loading', 'lazy');
    expect(screen.getByText('The Dashboard')).toHaveClass('screenshot__caption');
    expect(screen.getByRole('button', { name: 'Enlarge the screenshot: The Dashboard' })).toBeInTheDocument();
  });

  it('opens the full-size picture in a modal when it is clicked', async () => {
    render(<Screenshot name="dashboard" alt="The Dashboard" />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /Enlarge/ }));

    const dialog = screen.getByRole('dialog', { name: 'The Dashboard' });
    expect(dialog.querySelector('img')).toHaveAttribute('src', findScreenshot('dashboard')?.full);
  });

  it('closes the modal and gives the focus back to the small picture', async () => {
    render(<Screenshot name="logs" alt="Logs" />);
    const opener = screen.getByRole('button', { name: /Enlarge/ });
    await userEvent.click(opener);

    await userEvent.keyboard('{Escape}');

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(opener).toHaveFocus();
  });

  it('opens from the keyboard', async () => {
    render(<Screenshot name="logs" alt="Logs" />);
    await userEvent.tab();

    await userEvent.keyboard('{Enter}');

    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('shows only the description for a screenshot that does not exist', () => {
    const { container } = render(<Screenshot name="nothing" alt="Not there" />);

    expect(container).toHaveTextContent('Not there');
    expect(container.querySelector('img')).toBeNull();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
