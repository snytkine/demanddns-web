import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import type { DocHit } from '../lib/docSearch';
import { DocSearchResults } from './DocSearchResults';

const hits: DocHit[] = [
  {
    topicId: 'remote',
    topicTitle: 'Remote administration',
    heading: 'Enable HTTPS',
    anchor: 'enable-https',
    excerpt: [
      { text: 'Turn on ', found: false },
      { text: 'HTTPS', found: true },
      { text: ' <img src=x onerror=alert(1)>', found: false },
    ],
  },
  {
    topicId: 'start',
    topicTitle: 'Getting started',
    heading: '',
    anchor: '',
    excerpt: [{ text: 'Intro', found: false }],
  },
];

function renderResults(found: readonly DocHit[], query = 'https') {
  return render(
    <MemoryRouter>
      <DocSearchResults query={query} hits={found} />
    </MemoryRouter>,
  );
}

describe('DocSearchResults', () => {
  it('lists a link to each section found with its excerpt, the words marked', () => {
    const { container } = renderResults(hits);

    const region = screen.getByRole('region', { name: 'Search results' });
    expect(within(region).getByRole('heading', { level: 2, name: 'Search results for “https”' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('2 sections found');
    const links = within(region).getAllByRole('link');
    expect(links.map((link) => link.textContent)).toEqual(['Remote administration › Enable HTTPS', 'Getting started']);
    expect(links[0]).toHaveAttribute('href', '/documentation#remote');
    expect([...container.querySelectorAll('mark')].map((mark) => mark.textContent)).toEqual(['HTTPS']);
  });

  it('shows the text of an excerpt as text, never as HTML', () => {
    const { container } = renderResults(hits);

    expect(container.querySelector('img')).toBeNull();
    expect(screen.getByText(/<img src=x onerror=alert\(1\)>/)).toBeInTheDocument();
  });

  it('counts a single result', () => {
    renderResults(hits.slice(0, 1));

    expect(screen.getByRole('status')).toHaveTextContent('1 section found');
  });

  it('says so when nothing is found', () => {
    renderResults([], 'nothing');

    expect(screen.getByRole('status')).toHaveTextContent('No results found');
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });
});
