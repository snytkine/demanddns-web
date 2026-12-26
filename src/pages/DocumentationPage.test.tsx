import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { docTopics } from '../config/documentation';
import { DocumentationPage } from './DocumentationPage';

function Where() {
  const { pathname, search, hash } = useLocation();
  const navigate = useNavigate();
  return (
    <>
      <output data-testid="where">{pathname + search + hash}</output>
      <button
        type="button"
        onClick={() => {
          void navigate(-1);
        }}
      >
        Back
      </button>
    </>
  );
}

function renderDocs(path = '/documentation') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/documentation/:topic?" element={<DocumentationPage />} />
      </Routes>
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
    expect(links).toHaveLength(24);
    expect(links.map((link) => link.getAttribute('href'))).toContain('/documentation/blocklists');
  });

  it('starts with what every topic is about, and a link to it', () => {
    renderDocs();

    const overview = within(screen.getByRole('region', { name: 'All topics' }));
    expect(overview.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual(
      docTopics.map((topic) => `/documentation/${topic.id}`),
    );
    for (const topic of docTopics) expect(overview.getByText(topic.description)).toBeInTheDocument();
    expect(within(topicList()).queryByRole('link', { current: 'page' })).not.toBeInTheDocument();
    expect(document.title).toBe('Documentation — Demand DNS');
  });

  it('shows the topic named in the address', () => {
    renderDocs('/documentation/blocklists');

    expect(screen.getByRole('heading', { level: 2, name: 'Block lists' })).toBeInTheDocument();
    expect(screen.getByText(/the first list that contains the name decides/)).toBeInTheDocument();
    expect(within(topicList()).getByRole('link', { name: 'Block lists' })).toHaveAttribute('aria-current', 'page');
    expect(within(topicList()).getByRole('link', { name: 'Getting started' })).not.toHaveAttribute('aria-current');
  });

  it('says that the page does not exist for a topic that does not', () => {
    renderDocs('/documentation/nothing');

    expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument();
    expect(document.title).toBe('Page not found — Demand DNS');
  });

  it('changes the topic and the address when a topic is chosen', async () => {
    renderDocs();

    await userEvent.click(within(topicList()).getByRole('link', { name: 'Zones and records' }));

    expect(screen.getByRole('heading', { level: 2, name: 'Zones and records' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 2, name: 'All topics' })).not.toBeInTheDocument();
    expect(screen.getByTestId('where')).toHaveTextContent('/documentation/zones');
  });

  it('brings the chosen topic into view, but not when the page opens', async () => {
    renderDocs();
    expect(Element.prototype.scrollIntoView).not.toHaveBeenCalled();

    await userEvent.click(within(topicList()).getByRole('link', { name: 'Export and import' }));

    expect(Element.prototype.scrollIntoView).toHaveBeenCalledTimes(1);
  });

  it('moves the focus to the heading of the chosen topic, but not when the page opens', async () => {
    renderDocs();
    const link = within(topicList()).getByRole('link', { name: 'Export and import' });
    expect(document.body).toHaveFocus();

    await userEvent.click(link);

    expect(screen.getByRole('heading', { level: 2, name: 'Export and import' })).toHaveFocus();
  });

  it('names the browser tab after the topic, or the search', async () => {
    renderDocs('/documentation/zones');
    expect(document.title).toBe('Zones and records — Documentation — Demand DNS');

    await userEvent.type(screen.getByRole('searchbox'), 'zones{Enter}');

    expect(document.title).toMatch(/zones.* — Documentation — Demand DNS$/);
  });

  it('shows the text of the app: sections, tables and commands', () => {
    renderDocs('/documentation/secure');

    expect(screen.getByRole('heading', { level: 3, name: 'Popular public resolvers' })).toBeInTheDocument();
    const table = screen.getByRole('table');
    expect(within(table).getByText('https://dns.google/dns-query')).toBeInTheDocument();
    expect(within(table).getAllByRole('row')).toHaveLength(5);
  });

  it('shows the commands as code', () => {
    renderDocs('/documentation/certificates');

    expect(screen.getByText(/sudo security add-trusted-cert/)).toBeInTheDocument();
    expect(screen.getByText(/certutil -addstore -f Root/)).toBeInTheDocument();
  });

  it('shows the free and PRO table', () => {
    renderDocs('/documentation/tiers');

    const table = screen.getByRole('table');
    expect(within(table).getByRole('columnheader', { name: 'PRO' })).toBeInTheDocument();
    expect(within(table).getByRole('cell', { name: 'Up to 4 lists' })).toBeInTheDocument();
  });

  it.each(docTopics.map((topic) => [topic.title, topic.id] as const))(
    'shows the topic %s as text, with no emphasis marks left in it',
    (title, id) => {
      const { container } = renderDocs(`/documentation/${id}`);

      expect(screen.getByRole('heading', { level: 2, name: title })).toBeInTheDocument();
      const text = container.querySelector('.docs__article')?.textContent ?? '';
      expect(text.length).toBeGreaterThan(200);
      expect(text).not.toContain('**');
      expect(text).not.toMatch(/\\[*_`]/);
    },
  );

  it('has screenshots in the topics they belong to, which open at full size', async () => {
    renderDocs('/documentation/start');

    expect(screen.getAllByRole('button', { name: /Enlarge the screenshot/ })).toHaveLength(2);
    await userEvent.click(screen.getByRole('button', { name: /Enlarge the screenshot: The Dashboard shows/ }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('has a button next to the title that downloads the PDF manual', () => {
    renderDocs();

    const link = screen.getByRole('link', { name: 'Download Documentation in PDF format' });
    expect(link).toHaveAttribute('href', '/demanddns-manual.pdf');
    expect(link).toHaveAttribute('download');
    expect(link.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(link.parentElement).toContainElement(screen.getByRole('heading', { name: 'Documentation', level: 1 }));
  });

  describe('search', () => {
    function searchField() {
      return screen.getByRole('searchbox', { name: 'Search documentation' });
    }

    function results() {
      return screen.getByRole('region', { name: 'Search results' });
    }

    it('has a search under the title, and mentions it in the introduction', () => {
      renderDocs();

      expect(screen.getByRole('search', { name: 'Search documentation' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Search documentation' })).toBeInTheDocument();
      expect(screen.getByText(/To find something, type one or more words/)).toBeInTheDocument();
    });

    it('shows the results in place of the topic and puts the search in the address', async () => {
      renderDocs('/documentation/zones');

      await userEvent.type(searchField(), 'enable https{Enter}');

      expect(screen.getByTestId('where')).toHaveTextContent('/documentation?q=enable+https');
      expect(screen.queryByRole('region', { name: 'Zones and records' })).not.toBeInTheDocument();
      const first = within(results()).getAllByRole('link')[0];
      expect(first).toHaveTextContent('Remote administration › Enable HTTPS');
      expect(within(topicList()).queryByRole('link', { current: 'page' })).not.toBeInTheDocument();
    });

    it('shows the search named in the address when the page opens', () => {
      renderDocs('/documentation?q=cert');

      expect(searchField()).toHaveValue('cert');
      const marked = [...results().querySelectorAll('mark')].map((mark) => mark.textContent.toLowerCase());
      expect(marked).toContain('certificate');
    });

    it('says when nothing is found', async () => {
      renderDocs();

      await userEvent.type(searchField(), 'xylophone{Enter}');

      expect(within(results()).getByRole('status')).toHaveTextContent('No results found');
    });

    it('opens a result at its section, and Back returns to the search', async () => {
      const scroll = vi.spyOn(Element.prototype, 'scrollIntoView');
      renderDocs('/documentation?q=enable+https');

      await userEvent.click(within(results()).getByRole('link', { name: 'Remote administration › Enable HTTPS' }));

      expect(screen.getByTestId('where')).toHaveTextContent(/^\/documentation\/remote$/);
      const heading = screen.getByRole('heading', { level: 3, name: 'Enable HTTPS' });
      expect(heading).toHaveAttribute('id', 'enable-https');
      expect(scroll.mock.contexts.at(-1)).toBe(heading);
      expect(heading).toHaveFocus();

      await userEvent.click(screen.getByRole('button', { name: 'Back' }));

      expect(screen.getByTestId('where')).toHaveTextContent('/documentation?q=enable+https');
      expect(searchField()).toHaveValue('enable https');
      expect(results()).toBeInTheDocument();
    });

    it('opens a result in the introduction of a topic at the top of the topic', async () => {
      const scroll = vi.spyOn(Element.prototype, 'scrollIntoView');
      renderDocs('/documentation?q=getting+started');

      await userEvent.click(within(results()).getByRole('link', { name: 'Getting started' }));

      const heading = screen.getByRole('heading', { level: 2, name: 'Getting started' });
      expect(scroll.mock.contexts.at(-1)).toBe(heading);
      expect(heading).toHaveFocus();
    });

    it('goes back to the topics when the field is cleared or Escape is pressed', async () => {
      renderDocs('/documentation?q=zones');

      await userEvent.clear(searchField());
      expect(screen.getByTestId('where')).toHaveTextContent(/^\/documentation$/);
      expect(screen.getByRole('region', { name: 'All topics' })).toBeInTheDocument();
      expect(searchField()).toHaveFocus();

      await userEvent.type(searchField(), 'zones{Enter}');
      expect(results()).toBeInTheDocument();
      await userEvent.type(searchField(), '{Escape}');
      expect(screen.queryByRole('region', { name: 'Search results' })).not.toBeInTheDocument();
      expect(searchField()).toHaveValue('');
    });
  });
});
