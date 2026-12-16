import { afterEach, describe, expect, it, vi } from 'vitest';
import { GA_SCRIPT_URL } from '../config/analytics';
import { analyticsStarted, initAnalytics, resetAnalytics, trackPageView } from './analytics';

afterEach(() => {
  vi.unstubAllEnvs();
});

function scripts(): HTMLScriptElement[] {
  return Array.from(document.head.querySelectorAll<HTMLScriptElement>(`script[src^="${GA_SCRIPT_URL}"]`));
}

/** The commands queued for gtag.js, as plain arrays. */
function queued(): unknown[][] {
  return (window.dataLayer ?? []).map((entry) => Array.from(entry as ArrayLike<unknown>));
}

describe('initAnalytics', () => {
  it('loads gtag.js once for the measurement ID', () => {
    initAnalytics('G-AB12CD34');
    initAnalytics('G-OTHER');

    expect(scripts()).toHaveLength(1);
    expect(scripts()[0]?.src).toBe(`${GA_SCRIPT_URL}?id=G-AB12CD34`);
    expect(scripts()[0]?.async).toBe(true);
    expect(analyticsStarted()).toBe(true);
  });

  it('queues the setup with the automatic page view turned off', () => {
    initAnalytics('G-AB12CD34');

    expect(queued()).toEqual([
      ['js', expect.any(Date)],
      ['config', 'G-AB12CD34', { send_page_view: false }],
    ]);
  });

  it('queues the arguments object, the only form gtag.js reads', () => {
    initAnalytics('G-AB12CD34');
    expect(Object.prototype.toString.call(window.dataLayer?.[0])).toBe('[object Arguments]');
  });

  it('keeps commands queued before it, as gtag.js does', () => {
    window.dataLayer = ['earlier'];
    initAnalytics('G-AB12CD34');
    expect(window.dataLayer[0]).toBe('earlier');
    expect(window.dataLayer).toHaveLength(3);
  });
});

describe('trackPageView', () => {
  it('sends the page path, the full address and the title', () => {
    initAnalytics('G-AB12CD34');
    trackPageView('/features', 'Features — Demand DNS');

    expect(queued().at(-1)).toEqual([
      'event',
      'page_view',
      {
        page_location: `${window.location.origin}/features`,
        page_path: '/features',
        page_title: 'Features — Demand DNS',
      },
    ]);
  });

  it('puts the base path of a project site in front of the page', () => {
    vi.stubEnv('BASE_URL', '/demanddns-web/');
    initAnalytics('G-AB12CD34');
    trackPageView('/download', 'Download — Demand DNS');

    expect(queued().at(-1)?.[2]).toMatchObject({
      page_location: `${window.location.origin}/demanddns-web/download`,
      page_path: '/demanddns-web/download',
    });
  });

  it('does nothing before analytics is started', () => {
    trackPageView('/features', 'Features');
    expect(window.dataLayer).toBeUndefined();
    expect(window.gtag).toBeUndefined();
  });

  it('does nothing when gtag is gone', () => {
    initAnalytics('G-AB12CD34');
    delete window.gtag;
    trackPageView('/features', 'Features');
    expect(queued()).toHaveLength(2);
  });
});

describe('resetAnalytics', () => {
  it('removes the script and the globals', () => {
    initAnalytics('G-AB12CD34');
    resetAnalytics();

    expect(scripts()).toHaveLength(0);
    expect(window.gtag).toBeUndefined();
    expect(window.dataLayer).toBeUndefined();
    expect(analyticsStarted()).toBe(false);
  });
});
