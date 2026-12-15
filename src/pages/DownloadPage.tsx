import { Link } from 'react-router-dom';
import { DownloadButtons } from '../components/DownloadButtons';
import { ExternalLink } from '../components/ExternalLink';
import { Markdown } from '../components/Markdown';
import { Separator } from '../components/Separator';
import { ALL_RELEASES_URL } from '../config/site';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import intro from '../content/download.md?raw';
import notes from '../content/download-notes.md?raw';

/**
 * Download page: an introduction, a button for each platform that links to the newest installer,
 * links to the release notes and to the older releases, and the notes for installing.
 */
export function DownloadPage() {
  useDocumentTitle('Download');
  return (
    <article className="glass panel prose">
      <Markdown content={intro} />
      <DownloadButtons showStatus />
      <p className="download-more">
        <Link to="/release-notes">Release notes</Link>
        <Separator />
        <ExternalLink href={ALL_RELEASES_URL}>Older releases</ExternalLink>
      </p>
      <Markdown content={notes} />
    </article>
  );
}
