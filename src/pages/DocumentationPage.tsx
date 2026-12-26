import { useEffect, useRef } from 'react';
import { createSearchParams, Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { DocOverview } from '../components/DocOverview';
import { DocSearchForm } from '../components/DocSearchForm';
import { DocSearchResults } from '../components/DocSearchResults';
import { Markdown } from '../components/Markdown';
import { DOCS_PATH, docSearchConfig, docTopics, resultsHeading, topicPath } from '../config/documentation';
import { manual, manualUrl } from '../config/manual';
import intro from '../content/documentation.md?raw';
import { useDocSearch } from '../hooks/useDocSearch';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { moveFocusTo } from '../lib/focus';
import { NotFoundPage } from './NotFoundPage';

/** The section a search result asked to open, which it passes in the history state. */
function sectionFrom(state: unknown): string | undefined {
  if (typeof state !== 'object' || state === null || !('section' in state)) return undefined;
  return typeof state.section === 'string' ? state.section : undefined;
}

/**
 * The documentation: a search, a list of topics and the topic that is chosen. Every topic has its own
 * address, `/documentation/blocklists`. `/documentation` shows what each topic is about, or the results
 * of a search, `/documentation?q=enable+https`.
 */
export function DocumentationPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { topic: id } = useParams();
  const topic = docTopics.find((candidate) => candidate.id === id);
  const missing = id !== undefined && !topic;
  const words = new URLSearchParams(location.search).get(docSearchConfig.queryParam) ?? '';
  const query = id === undefined ? words.trim() : '';
  const searching = query !== '';
  const hits = useDocSearch(query);
  const section = sectionFrom(location.state);
  const article = useRef<HTMLElement>(null);
  const shown = useRef(topic?.id);
  const name = searching ? resultsHeading(query) : topic?.title;
  useDocumentTitle(missing ? 'Page not found' : name ? `${name} — Documentation` : 'Documentation');

  // Choosing another topic brings its text into view, which on a phone is below the list, and moves the
  // focus to its heading, so a screen reader reads the new topic and Tab goes on from there. A search
  // result does the same with its section, also when that topic is already shown.
  useEffect(() => {
    if (searching) {
      // Ending a search keeps the focus in the search field.
      shown.current = undefined;
      return;
    }
    if (!article.current) return;
    const heading = section
      ? Array.from(article.current.querySelectorAll<HTMLElement>('[id]')).find((element) => element.id === section)
      : undefined;
    if (section === undefined && shown.current === topic?.id) return;
    shown.current = topic?.id;
    const target = heading ?? article.current.querySelector<HTMLElement>('h2') ?? article.current;
    target.scrollIntoView({ block: 'start' });
    moveFocusTo(target);
  }, [topic?.id, section, searching, location.key]);

  if (missing) return <NotFoundPage />;

  return (
    <article className="glass panel prose docs">
      <Markdown content={intro} />
      <p>
        {/* A file, not a page of the site, so the browser opens it and not the router. */}
        <a href={manualUrl} type="application/pdf">
          {manual.linkText}
        </a>
      </p>
      <DocSearchForm
        query={query}
        onSearch={(input) => {
          const search = createSearchParams({ [docSearchConfig.queryParam]: input }).toString();
          void navigate({ pathname: DOCS_PATH, search });
        }}
        onClear={() => {
          if (searching) void navigate(DOCS_PATH);
        }}
      />
      <div className="docs__layout">
        <nav className="docs__nav" aria-label="Documentation topics">
          <ul>
            {docTopics.map((candidate) => (
              <li key={candidate.id}>
                <Link
                  to={topicPath(candidate.id)}
                  className="docs__topic"
                  aria-current={candidate.id === topic?.id ? 'page' : undefined}
                >
                  {candidate.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        {searching ? (
          <DocSearchResults query={query} hits={hits} />
        ) : (
          <section
            className="docs__article"
            ref={article}
            key={topic?.id ?? ''}
            aria-label={topic?.title ?? docSearchConfig.overviewHeading}
          >
            {topic ? <Markdown content={topic.content} /> : <DocOverview />}
          </section>
        )}
      </div>
    </article>
  );
}
