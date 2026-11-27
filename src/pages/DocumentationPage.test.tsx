import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { docTopics } from '../config/documentation';
import { DocumentationPage } from './DocumentationPage';

function Where() {
  const { pathname, hash } = useLocation();
  return <output data-testid="where">{pathname + hash}</output>;
}

function renderDocs(path = '/documentation') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <DocumentationPage />
      <Where />
    </MemoryRouter>,
  );
}

function topicList() {
  return screen.getByRole('navigation', { name: 'Documentation topics' });
}

describe('DocumentationPage', () => {
  it('has the heading and a list with every topic of the app', () => {
    renderDocs();

    expect(screen.getByRole('heading', { level: 1, name: 'Documentation' })).toBeInTheDocument();
    const links = within(topicList()).getAllByRole('link');
    expect(links.map((link) => link.textContent)).toEqual(docTopics.map((topic) => topic.title));
    expect(links).toHaveLength(13);
    expect(links.map((link) => link.getAttribute('href'))).toContain('/documentation#blocklists');
  });

  it('shows the first topic when none is chosen', () => {
    renderDocs();

    expect(screen.getByRole('region', { name: 'Getting started' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Getting started' })).toBeInTheDocument();
    expect(within(topicList()).getByRole('link', { name: 'Getting started' })).toHaveAttribute('aria-current', 'page');
  });

  it('shows the topic named in the address', () => {
    renderDocs('/documentation#blocklists');

    expect(screen.getByRole('heading', { level: 2, name: 'Block lists' })).toBeInTheDocument();
    expect(screen.getByText(/the first list that contains the name decides/)).toBeInTheDocument();
    expect(within(topicList()).getByRole('link', { name: 'Block lists' })).toHaveAttribute('aria-current', 'page');
    expect(within(topicList()).getByRole('link', { name: 'Getting started' })).not.toHaveAttribute('aria-current');
  });

  it('shows the first topic for an address that names no topic', () => {
    renderDocs('/documentation#nothing');

    expect(screen.getByRole('heading', { level: 2, name: 'Getting started' })).toBeInTheDocument();
  });

  it('changes the topic and the address when a topic is chosen', async () => {
    renderDocs();

    await userEvent.click(within(topicList()).getByRole('link', { name: 'Zones and records' }));

    expect(screen.getByRole('heading', { level: 2, name: 'Zones and records' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 2, name: 'Getting started' })).not.toBeInTheDocument();
    expect(screen.getByTestId('where')).toHaveTextContent('/documentation#zones');
  });

  it('brings the chosen topic into view, but not when the page opens', async () => {
    renderDocs();
    expect(Element.prototype.scrollIntoView).not.toHaveBeenCalled();

    await userEvent.click(within(topicList()).getByRole('link', { name: 'Export and import' }));

    expect(Element.prototype.scrollIntoView).toHaveBeenCalledTimes(1);
  });

  it('shows the text of the app: sections, tables and commands', () => {
    renderDocs('/documentation#secure');

    expect(screen.getByRole('heading', { level: 3, name: 'Popular public resolvers' })).toBeInTheDocument();
    const table = screen.getByRole('table');
    expect(within(table).getByText('https://dns.google/dns-query')).toBeInTheDocument();
    expect(within(table).getAllByRole('row')).toHaveLength(5);
  });

  it('shows the commands as code', () => {
    renderDocs('/documentation#remote');

    expect(screen.getByText(/sudo security add-trusted-cert/)).toBeInTheDocument();
    expect(screen.getByText(/certutil -addstore -f Root/)).toBeInTheDocument();
  });

  it('shows the free and PRO table', () => {
    renderDocs('/documentation#tiers');

    const table = screen.getByRole('table');
    expect(within(table).getByRole('columnheader', { name: 'PRO' })).toBeInTheDocument();
    expect(within(table).getByRole('cell', { name: 'Up to 4 lists' })).toBeInTheDocument();
  });

  it.each(docTopics.map((topic) => [topic.title, topic.id] as const))(
    'shows the topic %s as text, with no emphasis marks left in it',
    (title, id) => {
      const { container } = renderDocs(`/documentation#${id}`);

      expect(screen.getByRole('heading', { level: 2, name: title })).toBeInTheDocument();
      const text = container.querySelector('.docs__article')?.textContent ?? '';
      expect(text.length).toBeGreaterThan(200);
      expect(text).not.toContain('**');
      expect(text).not.toMatch(/\\[*_`]/);
    },
  );

  it('has screenshots in the topics they belong to, which open at full size', async () => {
    renderDocs('/documentation#start');

    expect(screen.getAllByRole('button', { name: /Enlarge the screenshot/ })).toHaveLength(2);
    await userEvent.click(screen.getByRole('button', { name: /Enlarge the screenshot: The Dashboard shows/ }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});
