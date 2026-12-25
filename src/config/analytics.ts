import { documentTitle } from '../hooks/useDocumentTitle';
import { pages } from './pages';
import { site } from './site';

/** The Google tag (gtag.js); the measurement ID is added as the `id` query parameter. */
export const GA_SCRIPT_URL = 'https://www.googletagmanager.com/gtag/js';

/** A GA4 measurement ID. Anything else is refused, so a mistyped value can never shape the script URL. */
const MEASUREMENT_ID = /^G-[A-Z0-9]+$/;

/** The part of `import.meta.env` that decides whether analytics runs. */
export interface AnalyticsEnv {
  readonly PROD: boolean;
  readonly VITE_GA_MEASUREMENT_ID?: string;
}

/** True when the visitor's browser sends Global Privacy Control, the "do not sell or share" signal. */
export function sendsGlobalPrivacyControl(nav: Navigator): boolean {
  // Not in TypeScript's DOM types yet: only some browsers (and extensions) set it.
  return 'globalPrivacyControl' in nav && nav.globalPrivacyControl === true;
}

/**
 * The measurement ID to load Google Analytics with, or `undefined` when it must not load: outside a
 * production build (the dev server and the tests), when the deploy set no valid ID, or when the visitor
 * asks not to be tracked with Global Privacy Control.
 */
export function analyticsMeasurementId(env: AnalyticsEnv, nav: Navigator): string | undefined {
  const id = env.VITE_GA_MEASUREMENT_ID?.trim() ?? '';
  if (!env.PROD || !MEASUREMENT_ID.test(id) || sendsGlobalPrivacyControl(nav)) return undefined;
  return id;
}

/**
 * The page names analytics reports, by path. The tab title of some pages changes with what they show
 * (the documentation names its topic), but every view of one page belongs under one name.
 */
const PAGE_NAMES: ReadonlyMap<string, string | undefined> = new Map(pages.map((page) => [page.path, page.title]));

/** The title analytics reports for a page: its fixed name, or the tab title for a path it does not know. */
export function analyticsPageTitle(pathname: string, tabTitle: string): string {
  if (!PAGE_NAMES.has(pathname)) return tabTitle;
  const page = PAGE_NAMES.get(pathname);
  // The home page keeps its short name, so its numbers stay under one name in the reports.
  return page ? documentTitle(page) : site.name;
}
