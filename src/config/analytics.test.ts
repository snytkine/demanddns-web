import { describe, expect, it } from 'vitest';
import { analyticsMeasurementId, analyticsPageTitle, sendsGlobalPrivacyControl } from './analytics';

/** A navigator with or without Global Privacy Control. */
function browser(gpc?: unknown): Navigator {
  return (gpc === undefined ? {} : { globalPrivacyControl: gpc }) as Navigator;
}

describe('sendsGlobalPrivacyControl', () => {
  it('is true only when the browser sets the signal to true', () => {
    expect(sendsGlobalPrivacyControl(browser(true))).toBe(true);
    expect(sendsGlobalPrivacyControl(browser(false))).toBe(false);
    expect(sendsGlobalPrivacyControl(browser('true'))).toBe(false);
    expect(sendsGlobalPrivacyControl(browser())).toBe(false);
  });
});

describe('analyticsMeasurementId', () => {
  it('gives the ID in a production build with a valid ID', () => {
    expect(analyticsMeasurementId({ PROD: true, VITE_GA_MEASUREMENT_ID: 'G-AB12CD34' }, browser())).toBe('G-AB12CD34');
  });

  it('ignores spaces around the ID', () => {
    expect(analyticsMeasurementId({ PROD: true, VITE_GA_MEASUREMENT_ID: ' G-AB12 \n' }, browser())).toBe('G-AB12');
  });

  it('gives nothing outside a production build', () => {
    expect(analyticsMeasurementId({ PROD: false, VITE_GA_MEASUREMENT_ID: 'G-AB12CD34' }, browser())).toBeUndefined();
  });

  it.each([undefined, '', 'UA-12345-1', 'G-', 'g-ab12', 'G-AB12"><script>', '1234567890'])(
    'gives nothing for the ID %j',
    (id) => {
      expect(analyticsMeasurementId({ PROD: true, VITE_GA_MEASUREMENT_ID: id }, browser())).toBeUndefined();
    },
  );

  it('gives nothing when the visitor sends Global Privacy Control', () => {
    expect(analyticsMeasurementId({ PROD: true, VITE_GA_MEASUREMENT_ID: 'G-AB12CD34' }, browser(true))).toBeUndefined();
  });
});

describe('analyticsPageTitle', () => {
  it.each([
    ['/', 'Demand DNS'],
    ['/features', 'Features — Demand DNS'],
    ['/documentation', 'Documentation — Demand DNS'],
    ['/tutorials', 'Tutorials — Demand DNS'],
    ['/download', 'Download — Demand DNS'],
    ['/release-notes', 'Release notes — Demand DNS'],
    ['/privacy', 'Privacy — Demand DNS'],
    ['/app-license', 'App license — Demand DNS'],
    ['/app-privacy', 'App privacy — Demand DNS'],
  ])('names %s by the page, whatever the tab says', (path, title) => {
    expect(analyticsPageTitle(path, 'Blocklists — Documentation — Demand DNS')).toBe(title);
  });

  it('uses the tab title for a path it does not know', () => {
    expect(analyticsPageTitle('/no-such-page', 'Page not found — Demand DNS')).toBe('Page not found — Demand DNS');
  });
});
