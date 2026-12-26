import ReactMarkdown, { defaultUrlTransform, type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { DOCS_PATH, type DocTopic } from '../config/documentation';
import { manual } from '../config/manual';
import { findScreenshot, SCREENSHOT_PREFIX } from '../config/screenshots';
import { canonicalUrl, SITE_URL } from '../config/site';
import { headingAnchors, parseMarkdown, plainText, remarkHeadingIds } from '../lib/markdownText';

export interface ManualSection {
  /** The id of its heading in the manual, unique among all topics. */
  readonly id: string;
  readonly title: string;
}

/** The id of a section in the manual: topics may use the same heading, such as "How it works". */
function sectionId(topicId: string, anchor: string): string {
  return `${topicId}--${anchor}`;
}

/** The level 3 headings of a topic, which the contents list below it. */
export function sectionsOf(topic: DocTopic): readonly ManualSection[] {
  return [...headingAnchors(parseMarkdown(topic.content))]
    .filter(([heading]) => heading.depth === 3)
    .map(([heading, anchor]) => ({ id: sectionId(topic.id, anchor), title: plainText(heading) }));
}

/** Where a link of the documentation leads from the manual: another topic is in it, other pages are on the site. */
export function manualHref(href: string): string {
  if (!href.startsWith('/')) return href;
  const [path = '', anchor] = href.split('#');
  if (!path.startsWith(`${DOCS_PATH}/`)) return canonicalUrl(href);
  const topic = path.slice(DOCS_PATH.length + 1);
  return `#${anchor === undefined ? topic : sectionId(topic, anchor)}`;
}

function componentsFor(topicId: string): Components {
  return {
    // The title of the topic; its contents entry and links from other topics lead here.
    h2: ({ children }) => <h2 id={topicId}>{children}</h2>,
    h3: ({ children, id = '' }) => <h3 id={sectionId(topicId, id)}>{children}</h3>,
    a: ({ children, href = '' }) => <a href={manualHref(href)}>{children}</a>,
    // Inline elements, as the picture stands inside a paragraph.
    img({ src, alt = '' }) {
      if (typeof src !== 'string' || !src.startsWith(SCREENSHOT_PREFIX)) return null;
      const files = findScreenshot(src.slice(SCREENSHOT_PREFIX.length));
      return (
        <span className="picture">
          {/* The caption below says what it shows. */}
          {files && <img src={files.full} alt="" />}
          <span className="picture__caption">{alt}</span>
        </span>
      );
    },
  };
}

function transformUrl(url: string): string {
  return url.startsWith(SCREENSHOT_PREFIX) ? url : defaultUrlTransform(url);
}

interface EntryProps {
  readonly section: ManualSection;
  /** Unknown until the manual was printed once. */
  readonly page: number | undefined;
}

function Entry({ section, page }: EntryProps) {
  return (
    <a className="contents__entry" href={`#${section.id}`}>
      <span className="contents__title">{section.title}</span>
      <span className="contents__page">{page ?? ''}</span>
    </a>
  );
}

interface ManualDocumentProps {
  readonly topics: readonly DocTopic[];
  /** The page every section starts on, by its id. */
  readonly pages: ReadonlyMap<string, number>;
  /** The day the manual was made, as readers see it. */
  readonly date: string;
}

/** The manual as it is printed: a cover, the contents and every topic of the documentation on a new page. */
export function ManualDocument({ topics, pages, date }: ManualDocumentProps) {
  return (
    <>
      <header className="cover">
        <h1>{manual.title}</h1>
        <p className="cover__subtitle">{manual.subtitle}</p>
        <p className="cover__date">{date}</p>
        <p>
          <a href={SITE_URL}>{SITE_URL.replace('https://', '')}</a>
        </p>
      </header>
      <nav className="contents" aria-labelledby="contents">
        <h2 id="contents">{manual.contentsTitle}</h2>
        <ul>
          {topics.map((topic) => (
            <li key={topic.id}>
              <Entry section={topic} page={pages.get(topic.id)} />
              <ul>
                {sectionsOf(topic).map((section) => (
                  <li key={section.id}>
                    <Entry section={section} page={pages.get(section.id)} />
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </nav>
      <main>
        {topics.map((topic) => (
          <article key={topic.id}>
            <ReactMarkdown
              remarkPlugins={[remarkGfm, remarkHeadingIds]}
              components={componentsFor(topic.id)}
              urlTransform={transformUrl}
            >
              {topic.content}
            </ReactMarkdown>
          </article>
        ))}
      </main>
    </>
  );
}
