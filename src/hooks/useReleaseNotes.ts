import { use, useEffect, useState } from 'react';
import { ReleaseDataContext } from '../lib/releaseData';
import { loadReleaseNotes, type ReleaseNotes } from '../lib/releaseNotes';

/** What {@link useReleaseNotes} reports. */
export interface ReleaseNotesState {
  /** `true` until GitHub has answered (or failed to). */
  readonly loading: boolean;
  /** The newest releases, an empty list when none is published, or `null` while loading or when the lookup failed. */
  readonly releases: readonly ReleaseNotes[] | null;
}

/**
 * The release notes: at first those the static page was made with, then what GitHub answers, so a
 * release that is newer than the page is found too. Without either, components show a note.
 *
 * @returns the loading flag and the releases, if any
 */
export function useReleaseNotes(): ReleaseNotesState {
  const built = use(ReleaseDataContext)?.notes ?? null;
  const [state, setState] = useState<ReleaseNotesState>({ loading: !built, releases: built });

  useEffect(() => {
    let active = true;
    void loadReleaseNotes().then((releases) => {
      if (active) setState((shown) => ({ loading: false, releases: releases ?? shown.releases }));
    });
    return () => {
      active = false;
    };
  }, []);

  return state;
}
