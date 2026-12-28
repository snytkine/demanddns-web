import { DOWNLOADS } from '../config/site';
import { useHydrated } from '../hooks/useHydrated';
import { useLatestRelease } from '../hooks/useLatestRelease';
import { detectPlatform, downloadRank } from '../lib/platform';
import { formatSize } from '../lib/release';
import { PlatformIcon } from './PlatformIcon';
import { Separator } from './Separator';

interface DownloadButtonsProps {
  /** Show a note under the buttons when the latest version could not be looked up. */
  readonly showStatus?: boolean;
}

/**
 * Download buttons for each supported platform, all in the same blue. The visitor's platform, when
 * detected, is listed first.
 *
 * Each button links straight to the installer of the latest release, with its version, file size and a
 * link to the SHA-256 checksum. The static HTML has them already. A platform without an installer, or
 * a page that knows no release, links to the releases page.
 */
export function DownloadButtons({ showStatus = false }: DownloadButtonsProps) {
  // Until React took over the static HTML, index.html and the style sheet put the visitor's platform first.
  const hydrated = useHydrated();
  const detected = hydrated ? detectPlatform(navigator.userAgent) : null;
  const { loading, release } = useLatestRelease();
  const ordered = [...DOWNLOADS].sort(
    (a, b) => downloadRank(a.platform, detected) - downloadRank(b.platform, detected),
  );
  return (
    <>
      <ul className="download-list">
        {ordered.map((option) => {
          const asset = release?.assets[option.platform];
          // The requirement, and the version once it is known, describe the button to screen readers.
          const requirementId = `download-${option.platform}-requirement`;
          const versionId = `download-${option.platform}-version`;
          const shown = release && asset;
          return (
            <li key={option.platform} className={`download-card download-card--${option.platform}`}>
              <a
                className="button button--primary download-card__button"
                href={asset?.url ?? option.url}
                rel="noreferrer"
                aria-describedby={shown ? `${requirementId} ${versionId}` : requirementId}
              >
                <PlatformIcon platform={option.platform} />
                {option.label}
              </a>
              <span id={requirementId} className="download-card__req">
                {option.requirement}
              </span>
              {shown && (
                <span id={versionId} className="download-card__req">
                  Version {release.version}
                  <Separator />
                  {formatSize(asset.size)}
                  {asset.checksumUrl && (
                    <>
                      <Separator />
                      <a href={asset.checksumUrl} rel="noreferrer">
                        SHA-256
                      </a>
                    </>
                  )}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      {showStatus && !loading && !release && (
        <p className="download-note" role="status">
          Could not check for the latest version. The buttons open the releases page, where you can pick the file for
          your computer.
        </p>
      )}
    </>
  );
}
