import { Link } from 'react-router-dom';
import { docSearchConfig, resultCount, resultsHeading, topicPath } from '../config/documentation';
import type { DocHit } from '../lib/docSearch';

interface DocSearchResultsProps {
  readonly query: string;
  readonly hits: readonly DocHit[];
}

/**
 * What a search found: a link to each section, with an excerpt in which the words are marked. A
 * link opens the topic and passes the section in the history state, so the page can scroll to it.
 */
export function DocSearchResults({ query, hits }: DocSearchResultsProps) {
  return (
    <section className="docs__article docs__results" aria-label={docSearchConfig.resultsLabel}>
      <h2>{resultsHeading(query)}</h2>
      <p role="status" className={hits.length > 0 ? 'docs__results-count' : undefined}>
        {hits.length === 0 ? docSearchConfig.noResults : resultCount(hits.length)}
      </p>
      {hits.length > 0 && (
        <ol className="docs__results-list">
          {hits.map((hit) => (
            <li key={`${hit.topicId}#${hit.anchor}`} className="docs__result">
              <Link to={topicPath(hit.topicId)} state={{ section: hit.anchor }} className="docs__result-link">
                {hit.topicTitle}
                {hit.heading && ` › ${hit.heading}`}
              </Link>
              <p className="docs__excerpt">
                {hit.excerpt.map((part, index) =>
                  part.found ? <mark key={index}>{part.text}</mark> : <span key={index}>{part.text}</span>,
                )}
              </p>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
