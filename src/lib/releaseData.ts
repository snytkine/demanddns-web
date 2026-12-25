import { createContext } from 'react';
import { fetchLatestRelease, type LatestRelease } from './release';
import { fetchReleaseNotes, type ReleaseNotes } from './releaseNotes';

/** What GitHub said about the releases when the static pages were made. */
export interface ReleaseData {
  readonly latest: LatestRelease;
  readonly notes: readonly ReleaseNotes[];
}

/** The id of the element that holds the data in the static pages. */
export const RELEASE_DATA_ID = 'release-data';

/**
 * The releases the static pages were made with. The first render in the browser needs the same data as
 * the static HTML; `null` when there is none, as on the development server.
 */
export const ReleaseDataContext = createContext<ReleaseData | null>(null);

/** Asks GitHub for the releases; `null` when it cannot be reached or has no usable release. */
export async function fetchReleaseData(fetchImpl: typeof fetch): Promise<ReleaseData | null> {
  const [latest, notes] = await Promise.all([fetchLatestRelease(fetchImpl), fetchReleaseNotes(fetchImpl)]);
  return latest && notes ? { latest, notes } : null;
}

/** The data as JSON for a `<script>` element. Without `<`, no text of a release can end the element. */
export function serializeReleaseData(data: ReleaseData): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

/** Reads the data back from a static page. The page is made by this site, so its shape is known. */
export function readReleaseData(page: Document): ReleaseData | null {
  const text = page.getElementById(RELEASE_DATA_ID)?.textContent;
  return text ? (JSON.parse(text) as ReleaseData) : null;
}
