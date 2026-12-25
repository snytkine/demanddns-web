import { ExternalLink } from '../components/ExternalLink';
import { Markdown } from '../components/Markdown';
import { Separator } from '../components/Separator';
import { ALL_RELEASES_URL } from '../config/site';
import intro from '../content/release-notes.md?raw';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useHydrated } from '../hooks/useHydrated';
import { useReleaseNotes } from '../hooks/useReleaseNotes';
import { formatReleaseDate } from '../lib/releaseNotes';

/**
 * Release notes page: the notes of the newest published releases, newest first. They are in the static
 * HTML; without them, and when GitHub cannot be reached, the page points to the releases page.
 */
export function ReleaseNotesPage() {
  useDocumentTitle('Release notes');
  const { loading, releases } = useReleaseNotes();
  // Without JavaScript nothing is loading; the page then only links to the releases on GitHub.
  const hydrated = useHydrated();
  return (
    <article className="glass panel prose">
      <Markdown content={intro} />
      {loading && hydrated && (
        <p className="download-note" role="status">
          Loading the release notes…
        </p>
      )}
      {!loading && !releases && (
        <p className="download-note" role="status">
          Could not load the release notes. You can read them on the{' '}
          <ExternalLink href={ALL_RELEASES_URL}>releases page</ExternalLink>.
        </p>
      )}
      {releases?.length === 0 && <p className="download-note">No version has been released yet.</p>}
      {releases?.map((release) => (
        <section key={release.version} className="release" aria-labelledby={`release-${release.version}`}>
          <h2 id={`release-${release.version}`}>Version {release.version}</h2>
          <p className="release__meta">
            {release.publishedAt && (
              <>
                {formatReleaseDate(release.publishedAt)}
                <Separator />
              </>
            )}
            <ExternalLink href={release.url}>View on GitHub</ExternalLink>
          </p>
          {release.body.trim() ? (
            <Markdown content={release.body} />
          ) : (
            <p>No release notes were written for this version.</p>
          )}
        </section>
      ))}
      <p className="release-more">
        <ExternalLink href={ALL_RELEASES_URL}>Older releases</ExternalLink>
      </p>
    </article>
  );
}
