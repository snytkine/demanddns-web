import { GA_SCRIPT_URL } from '../config/analytics';

/** The settings of the `config` command that this site uses. */
interface GtagConfig {
  /** Off: the router sends every page view itself (see `usePageViews`), including the first. */
  readonly send_page_view: boolean;
}

/** The parameters of a `page_view` event. */
export interface PageViewParams {
  readonly page_location: string;
  readonly page_path: string;
  readonly page_title: string;
}

/** The gtag commands this site sends. */
export type GtagArgs = ['js', Date] | ['config', string, GtagConfig] | ['event', 'page_view', PageViewParams];

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: GtagArgs) => void;
  }
}

/** The measurement ID analytics was started with; `undefined` until `initAnalytics` runs. */
let measurementId: string | undefined;

/**
 * Starts Google Analytics: queues the setup commands and loads gtag.js, which sends what is queued once
 * it arrives. Only the first call does anything.
 */
export function initAnalytics(id: string): void {
  if (measurementId !== undefined) return;
  measurementId = id;

  const dataLayer = (window.dataLayer ??= []);
  window.gtag = function gtag() {
    // gtag.js only accepts the `arguments` object of this function, not an array of the arguments.
    // eslint-disable-next-line prefer-rest-params -- see above
    dataLayer.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', id, { send_page_view: false });

  const script = document.createElement('script');
  script.async = true;
  script.src = `${GA_SCRIPT_URL}?id=${encodeURIComponent(id)}`;
  document.head.append(script);
}

/** True once `initAnalytics` has run. */
export function analyticsStarted(): boolean {
  return measurementId !== undefined;
}

/**
 * Reports one page view. `pathname` is the router's path, without the site's base path; only the path is
 * sent, never the part after the # or the query, so documentation topics and search words stay here.
 */
export function trackPageView(pathname: string, title: string): void {
  if (measurementId === undefined || !window.gtag) return;
  const path = `${import.meta.env.BASE_URL.replace(/\/$/, '')}${pathname}`;
  window.gtag('event', 'page_view', {
    page_location: `${window.location.origin}${path}`,
    page_path: path,
    page_title: title,
  });
}

/** Forgets that analytics was started and removes what it added. For tests. */
export function resetAnalytics(): void {
  measurementId = undefined;
  delete window.gtag;
  delete window.dataLayer;
  document.head.querySelectorAll(`script[src^="${GA_SCRIPT_URL}"]`).forEach((script) => {
    script.remove();
  });
}
