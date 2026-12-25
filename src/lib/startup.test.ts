import { describe, expect, it } from 'vitest';
import { hasStaticPage, movedTopic } from './startup';

function address(url: string): URL {
  return new URL(url, 'https://demanddns.com');
}

describe('movedTopic', () => {
  it('gives the page of a topic for its old address', () => {
    expect(movedTopic(address('/documentation#blocklists'), '/')).toBe('/documentation/blocklists');
    expect(movedTopic(address('/documentation/#zones'), '/')).toBe('/documentation/zones');
    expect(movedTopic(address('/web/documentation#zones'), '/web/')).toBe('/web/documentation/zones');
  });

  it('leaves every other address alone', () => {
    for (const url of [
      '/documentation',
      '/documentation#no-such-topic',
      '/documentation/zones#blocklists',
      '/features#zones',
      '/',
    ]) {
      expect(movedTopic(address(url), '/'), url).toBeUndefined();
    }
  });
});

describe('hasStaticPage', () => {
  const root = (page?: string): HTMLElement => {
    const element = document.createElement('div');
    if (page !== undefined) element.dataset.page = page;
    return element;
  };

  it('is true for the page of the address, whatever else the address has', () => {
    expect(hasStaticPage(root('/'), address('/'), '/')).toBe(true);
    expect(hasStaticPage(root('/features'), address('/features?utm_source=x#y'), '/')).toBe(true);
    expect(hasStaticPage(root('/features'), address('/web/features'), '/web/')).toBe(true);
  });

  it('is false for another page, the 404 page, a search and without static HTML', () => {
    expect(hasStaticPage(root('/'), address('/features'), '/')).toBe(false);
    expect(hasStaticPage(root('404'), address('/features/'), '/')).toBe(false);
    expect(hasStaticPage(root('/documentation'), address('/documentation?q=zone'), '/')).toBe(false);
    expect(hasStaticPage(root(), address('/'), '/')).toBe(false);
  });
});
