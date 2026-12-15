import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { Markdown } from './Markdown';

function renderMarkdown(content: string) {
  return render(
    <MemoryRouter>
      <Markdown content={content} />
    </MemoryRouter>,
  );
}

describe('Markdown', () => {
  it('renders headings and paragraphs', () => {
    renderMarkdown('# Title\n\nSome **bold** text.');
    expect(screen.getByRole('heading', { level: 1, name: 'Title' })).toBeInTheDocument();
    expect(screen.getByText('bold').tagName).toBe('STRONG');
  });

  it('turns links starting with "/" into in-app links', () => {
    renderMarkdown('See [Download](/download).');
    const link = screen.getByRole('link', { name: 'Download' });
    expect(link).toHaveAttribute('href', '/download');
    expect(link).not.toHaveAttribute('target');
  });

  it('opens external links in a new tab safely', () => {
    renderMarkdown('Visit [Example](https://example.com).');
    const link = screen.getByRole('link', { name: 'Example, opens in a new tab' });
    expect(link).toHaveAttribute('href', 'https://example.com');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noreferrer noopener');
  });

  it('wraps tables so they can scroll on narrow screens', () => {
    renderMarkdown('| A | B |\n| --- | --- |\n| 1 | 2 |');
    expect(screen.getByRole('table').parentElement).toHaveClass('table-scroll');
  });

  it('shows a screenshot of the app for an image whose address is "screenshot:<name>"', () => {
    const { container } = renderMarkdown('Look:\n\n![The Dashboard](screenshot:dashboard)');

    expect(container.querySelectorAll('img')).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Enlarge the screenshot: The Dashboard' })).toBeInTheDocument();
    expect(container.querySelector('p .screenshot')).not.toBeNull();
  });

  it('leaves out every other image, so a page never loads a picture from elsewhere', () => {
    const { container } = renderMarkdown('![Tracker](https://example.com/pixel.png)');

    expect(container.querySelector('img')).toBeNull();
    expect(container).not.toHaveTextContent('Tracker');
  });

  it('shows the description of a screenshot that is not there', () => {
    const { container } = renderMarkdown('![Missing picture](screenshot:nothing)');

    expect(container).toHaveTextContent('Missing picture');
    expect(container.querySelector('img')).toBeNull();
  });

  it('shows a screenshot given without a description', () => {
    const { container } = renderMarkdown('![](screenshot:dashboard)');

    expect(container.querySelector('img')).not.toBeNull();
  });

  it('gives every heading an anchor from its text, so a link can open it', () => {
    renderMarkdown('## Remote\n\n### Enable HTTPS\n\n### Notes\n\n### Notes');

    expect(screen.getByRole('heading', { level: 2, name: 'Remote' })).toHaveAttribute('id', 'remote');
    expect(screen.getByRole('heading', { level: 3, name: 'Enable HTTPS' })).toHaveAttribute('id', 'enable-https');
    expect(screen.getAllByRole('heading', { level: 3, name: 'Notes' }).map((heading) => heading.id)).toEqual([
      'notes',
      'notes-2',
    ]);
  });
});
