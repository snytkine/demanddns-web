import { useEffect, useRef } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { DocSearchForm } from '../components/DocSearchForm';
import { DocSearchResults } from '../components/DocSearchResults';
import { Markdown } from '../components/Markdown';
import { docSearchConfig, docTopics, resultsHeading } from '../config/documentation';
import intro from '../content/documentation.md?raw';
import { useDocSearch } from '../hooks/useDocSearch';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { moveFocusTo } from '../lib/focus';

/** The section a search result asked to open, which it passes in the history state. */
function sectionFrom(state: unknown): string | undefined {
  if (typeof state !== 'object' || state === null || !('section' in state)) return undefined;
  return typeof state.section === 'string' ? state.section : undefined;
}

/**
 * The documentation: a search, a list of topics and the topic that is chosen. The address says which
 * one, `/documentation#blocklists`, so a topic can be linked to. An unknown or missing topic shows the
 * first. A search is in the address too, `/documentation?q=enable+https`, and shows its results in
 * place of the topic.
 */
export function DocumentationPage() {
  const location = useLocation();
  const { hash, key } = location;
  const [params, setParams] = useSearchParams();
  const query = (params.get(docSearchConfig.queryParam) ?? '').trim();
  const searching = query !== '';
  const hits = useDocSearch(query);
  const topic = docTopics.find((candidate) => `#${candidate.id}` === hash) ?? docTopics[0];
  const section = sectionFrom(location.state);
  const article = useRef<HTMLElement>(null);
  const shown = useRef(topic?.id);
  useDocumentTitle(
    searching ? `${resultsHeading(query)} — Documentation` : topic ? `${topic.title} — Documentation` : 'Documentation',
  );

  // Choosing another topic brings its text into view, which on a phone is below the list, and moves the
  // focus to its heading, so a screen reader reads the new topic and Tab goes on from there. A search
  // result does the same with its section, also when that topic is already shown.
  useEffect(() => {
    if (searching || !article.current) return;
    const heading = section
      ? Array.from(article.current.querySelectorAll<HTMLElement>('[id]')).find(({ id }) => id === section)
      : undefined;
    if (section === undefined && shown.current === topic?.id) return;
    shown.current = topic?.id;
    const target = heading ?? article.current.querySelector<HTMLElement>('h2') ?? article.current;
    target.scrollIntoView({ block: 'start' });
    moveFocusTo(target);
  }, [topic?.id, section, searching, key]);

  return (
    <article className="glass panel prose docs">
      <Markdown content={intro} />
      <DocSearchForm
        query={query}
        onSearch={(words) => {
          setParams({ [docSearchConfig.queryParam]: words });
        }}
        onClear={() => {
          if (searching) setParams({});
        }}
      />
      <div className="docs__layout">
        <nav className="docs__nav" aria-label="Documentation topics">
          <ul>
            {docTopics.map((candidate) => (
              <li key={candidate.id}>
                <Link
                  to={`/documentation#${candidate.id}`}
                  className="docs__topic"
                  aria-current={!searching && candidate.id === topic?.id ? 'page' : undefined}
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
          topic && (
            <section className="docs__article" ref={article} key={topic.id} aria-label={topic.title}>
              <Markdown content={topic.content} />
            </section>
          )
        )}
      </div>
    </article>
  );
}
