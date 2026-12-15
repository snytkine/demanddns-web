import { Markdown } from '../components/Markdown';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

interface MarkdownPageProps {
  /** The name of the page in the title of the browser tab. */
  readonly title: string;
  readonly content: string;
}

export function MarkdownPage({ title, content }: MarkdownPageProps) {
  useDocumentTitle(title);
  return (
    <article className="glass panel prose">
      <Markdown content={content} />
    </article>
  );
}
