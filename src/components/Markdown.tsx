import ReactMarkdown, { defaultUrlTransform, type Components } from 'react-markdown';
import { Link } from 'react-router-dom';
import remarkGfm from 'remark-gfm';
import { remarkHeadingIds } from '../lib/markdownText';
import { SCREENSHOT_PREFIX } from '../config/screenshots';
import { ExternalLink } from './ExternalLink';
import { Screenshot } from './Screenshot';
import { TableScroll } from './TableScroll';

const components: Components = {
  // `![What it shows](screenshot:name)` is a picture of the app. Any other image is left out: pages only
  // show pictures that ship with the site.
  img({ src, alt }) {
    if (typeof src !== 'string' || !src.startsWith(SCREENSHOT_PREFIX)) return null;
    return <Screenshot name={src.slice(SCREENSHOT_PREFIX.length)} alt={alt ?? ''} />;
  },
  // Links that start with "/" are pages of this site; everything else is external.
  a({ href, children }) {
    if (href?.startsWith('/')) return <Link to={href}>{children}</Link>;
    return <ExternalLink href={href ?? ''}>{children}</ExternalLink>;
  },
  table({ children }) {
    return (
      <TableScroll>
        <table>{children}</table>
      </TableScroll>
    );
  },
};

// The default transform drops addresses with a scheme it does not know, which includes "screenshot:".
function transformUrl(url: string): string {
  return url.startsWith(SCREENSHOT_PREFIX) ? url : defaultUrlTransform(url);
}

interface MarkdownProps {
  readonly content: string;
}

export function Markdown({ content }: MarkdownProps) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm, remarkHeadingIds]} components={components} urlTransform={transformUrl}>
      {content}
    </ReactMarkdown>
  );
}
