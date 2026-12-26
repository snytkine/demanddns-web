import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { DocTopic } from '../config/documentation';
import { ManualDocument, manualHref, sectionsOf } from './ManualDocument';

function topic(id: string, content: string): DocTopic {
  return { id, title: id.toUpperCase(), content, description: '', file: `${id}.md` };
}

const first = topic(
  'first',
  '## FIRST\n\nSee [the other](/documentation/second).\n\n### How it works\n\n![The Dashboard](screenshot:dashboard)\n\n![Gone](screenshot:none)\n\n![Elsewhere](https://example.com/a.png)',
);
const second = topic('second', '## SECOND\n\n### How it works\n\n| A | B |\n| - | - |\n| 1 | 2 |');

function show(pages: ReadonlyMap<string, number> = new Map()) {
  return render(<ManualDocument topics={[first, second]} pages={pages} date="May 4, 2030" />);
}

describe('ManualDocument', () => {
  it('has a cover with the title, the date and the address of the site', () => {
    show();

    const cover = screen.getByRole('banner');
    expect(within(cover).getByRole('heading', { name: 'Demand DNS Manual', level: 1 })).toBeInTheDocument();
    expect(cover).toHaveTextContent('May 4, 2030');
    expect(within(cover).getByRole('link', { name: 'demanddns.com' })).toHaveAttribute('href', 'https://demanddns.com');
  });

  it('lists every topic and section in the contents, with its page and a link to its heading', () => {
    const { container } = show(
      new Map([
        ['first', 3],
        ['first--how-it-works', 4],
        ['second', 5],
        ['second--how-it-works', 6],
      ]),
    );

    const links = within(screen.getByRole('navigation', { name: 'Contents' })).getAllByRole('link');
    expect(links.map((link) => link.textContent)).toEqual(['FIRST3', 'How it works4', 'SECOND5', 'How it works6']);
    const targets = links.map((link) => container.querySelector(link.getAttribute('href') ?? '')?.textContent);
    expect(targets).toEqual(['FIRST', 'How it works', 'SECOND', 'How it works']);
  });

  it('has no page numbers before they are known', () => {
    show();

    const links = within(screen.getByRole('navigation')).getAllByRole('link');
    expect(links.map((link) => link.textContent)).toEqual(['FIRST', 'How it works', 'SECOND', 'How it works']);
  });

  it('shows the text with its tables, and the pictures of the app with their captions', () => {
    const { container } = show();

    expect(screen.getByRole('link', { name: 'the other' })).toHaveAttribute('href', '#second');
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getByText('The Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Gone')).toBeInTheDocument();
    // Neither a missing picture nor one from another site.
    expect([...container.querySelectorAll('img')].map((image) => image.getAttribute('src'))).toEqual([
      expect.stringContaining('dashboard.png'),
    ]);
  });
});

describe('sectionsOf', () => {
  it('gives sections ids that are unique among the topics', () => {
    expect(sectionsOf(first)).toEqual([{ id: 'first--how-it-works', title: 'How it works' }]);
    expect(sectionsOf(second)).toEqual([{ id: 'second--how-it-works', title: 'How it works' }]);
  });
});

describe('manualHref', () => {
  it.each([
    ['/documentation/zones', '#zones'],
    ['/documentation/zones#adding-a-zone', '#zones--adding-a-zone'],
    ['/documentation', 'https://demanddns.com/documentation'],
    ['/download', 'https://demanddns.com/download'],
    ['https://example.com/x', 'https://example.com/x'],
  ])('leads from %s to %s', (href, target) => {
    expect(manualHref(href)).toBe(target);
  });
});
