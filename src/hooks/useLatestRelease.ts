import { use, useEffect, useState } from 'react';
import { loadLatestRelease, type LatestRelease } from '../lib/release';
import { ReleaseDataContext } from '../lib/releaseData';

/** What {@link useLatestRelease} reports. */
export interface LatestReleaseState {
  /** `true` until GitHub has answered (or failed to). */
  readonly loading: boolean;
  /** The latest release, or `null` while loading or when the lookup failed. */
  readonly release: LatestRelease | null;
}

/**
 * The latest release: at first the one the static page was made with, then what GitHub answers, so a
 * release that is newer than the page is found too. Without either, components show the fallback links.
 *
 * @returns the loading flag and the release, if any
 */
export function useLatestRelease(): LatestReleaseState {
  const built = use(ReleaseDataContext)?.latest ?? null;
  const [state, setState] = useState<LatestReleaseState>({ loading: !built, release: built });

  useEffect(() => {
    let active = true;
    void loadLatestRelease().then((release) => {
      if (active) setState((shown) => ({ loading: false, release: release ?? shown.release }));
    });
    return () => {
      active = false;
    };
  }, []);

  return state;
}
