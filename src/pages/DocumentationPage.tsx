import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Markdown } from '../components/Markdown';
import { docTopics } from '../config/documentation';
import intro from '../content/documentation.md?raw';

/**
 * The documentation: a list of topics and the topic that is chosen. The address says which one,
 * `/documentation#blocklists`, so a topic can be linked to. An unknown or missing topic shows the first.
 */
export function DocumentationPage() {
  const { hash } = useLocation();
  const topic = docTopics.find((candidate) => `#${candidate.id}` === hash) ?? docTopics[0];
  const article = useRef<HTMLElement>(null);
  const shown = useRef(topic?.id);

  // Choosing another topic brings its text into view, which on a phone is below the list.
  useEffect(() => {
    if (shown.current === topic?.id) return;
    shown.current = topic?.id;
    article.current?.scrollIntoView({ block: 'start' });
  }, [topic?.id]);

  return (
    <article className="glass panel prose docs">
      <Markdown content={intro} />
      <div className="docs__layout">
        <nav className="docs__nav" aria-label="Documentation topics">
          <ul>
            {docTopics.map((candidate) => (
              <li key={candidate.id}>
                <Link
                  to={`/documentation#${candidate.id}`}
                  className="docs__topic"
                  aria-current={candidate.id === topic?.id ? 'page' : undefined}
                >
                  {candidate.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        {topic && (
          <section className="docs__article" ref={article} key={topic.id} aria-label={topic.title}>
            <Markdown content={topic.content} />
          </section>
        )}
      </div>
    </article>
  );
}
