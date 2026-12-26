/** What `build/manual.ts` needs of the site to make the PDF manual. It runs in Node, not in a browser. */
import { renderToStaticMarkup } from 'react-dom/server';
import { ManualDocument, sectionsOf } from './components/ManualDocument';
import { docTopics } from './config/documentation';
import { manual } from './config/manual';
import styles from './styles/manual.css?inline';

/** The ids of every topic and section, in their order: each has an entry in the contents. */
export const sectionIds: readonly string[] = docTopics.flatMap((topic) => [
  topic.id,
  ...sectionsOf(topic).map((section) => section.id),
]);

/** The HTML page the manual is printed from. `pages` has the page of each section, once it is known. */
export function renderManual(pages: ReadonlyMap<string, number>, date: string): string {
  const body = renderToStaticMarkup(<ManualDocument topics={docTopics} pages={pages} date={date} />);
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${manual.title}</title><style>${styles}</style></head><body>${body}</body></html>`;
}
