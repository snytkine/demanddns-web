import notFound from '../content/not-found.md?raw';
import { MarkdownPage } from './MarkdownPage';

export function NotFoundPage() {
  return <MarkdownPage title="Page not found" content={notFound} />;
}
