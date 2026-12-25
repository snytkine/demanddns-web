import { describe, expect, it } from 'vitest';
import { docTopics } from '../config/documentation';
import { findPage } from '../config/pages';
import { SCREENSHOT_PREFIX, findScreenshot, screenshotNames } from '../config/screenshots';
import appPrivacy from './app-privacy.md?raw';
import features from './features.md?raw';
import homePreview from './home-preview.md?raw';
import home from './home.md?raw';

const pages: Readonly<Record<string, string>> = {
  'app-privacy': appPrivacy,
  features,
  'home-preview': homePreview,
  ...Object.fromEntries(docTopics.map((topic) => [`documentation/${topic.id}`, topic.content])),
};

/** The names of the screenshots a text refers to. */
function referenced(text: string): string[] {
  return [...text.matchAll(/!\[[^\]]*\]\(screenshot:([^)\s]+)\)/g)].map((match) => match[1] ?? '');
}

describe('the content of the pages', () => {
  it('only refers to screenshots that exist', () => {
    for (const [page, text] of Object.entries(pages)) {
      for (const name of referenced(text)) {
        expect(findScreenshot(name), `${page}: ${SCREENSHOT_PREFIX}${name}`).toBeDefined();
      }
    }
  });

  it('has no control characters, which a mistyped backslash in a Windows path leaves behind', () => {
    for (const [page, text] of Object.entries(pages)) {
      // Tabs and line breaks are fine; the other control characters never belong in text.
      // eslint-disable-next-line no-control-regex -- finding control characters is the point of this test
      expect(text, page).not.toMatch(/[\x00-\x08\x0b\x0c\x0e-\x1f]/);
    }
  });

  it('only links to pages of the site that exist', () => {
    for (const [page, text] of Object.entries(pages)) {
      for (const [, address = ''] of text.matchAll(/\]\((\/[^)\s]*)\)/g)) {
        expect(findPage(address), `${page}: ${address}`).toBeDefined();
      }
    }
  });

  it('describes every picture it shows', () => {
    for (const [page, text] of Object.entries(pages)) {
      expect(text, page).not.toMatch(/!\[\]\(screenshot:/);
    }
  });

  it('uses every screenshot on the Features page', () => {
    expect(new Set(referenced(features))).toEqual(new Set(screenshotNames()));
  });

  it('uses every screenshot in the documentation', () => {
    const used = new Set(docTopics.flatMap((topic) => referenced(topic.content)));

    expect(used).toEqual(new Set(screenshotNames()));
  });

  it('shows the Dashboard on the home page', () => {
    expect(referenced(homePreview)).toEqual(['dashboard']);
  });

  it('says for every feature which version has it', () => {
    const headings = features.split(/^## /m).slice(1);

    expect(headings.length).toBeGreaterThan(10);
    for (const section of headings) {
      const title = section.split('\n')[0] ?? '';
      if (title === 'Locally hosted') continue;
      expect(section, title).toMatch(/^[^\n]+\n\n_(Free|PRO)[^_]*_/);
    }
  });

  it('presents accessibility right after graphical administration, with a link to its documentation topic', () => {
    const titles = [...features.matchAll(/^## (.+)$/gm)].map((match) => match[1]);
    const section = features.split(/^## /m).find((part) => part.startsWith('Accessible by Design\n')) ?? '';
    const topic = /\]\(\/documentation\/([^)]+)\)/.exec(section)?.[1];

    expect(titles.slice(0, 2)).toEqual(['Graphical administration', 'Accessible by Design']);
    expect(section).toMatch(/keyboard shortcuts/i);
    expect(section).toMatch(/screen readers/i);
    expect(docTopics.map((doc) => doc.id)).toContain(topic);
  });

  it('presents Local mode right after using it from any device', () => {
    const titles = [...features.matchAll(/^## (.+)$/gm)].map((match) => match[1]);
    const index = titles.indexOf('Local mode');

    expect(titles[index - 1]).toBe('Use it from any device');
    expect(features).toMatch(
      /## Local mode\n\n_Free and PRO_\n\nIn Local mode the DNS server answers only this computer\./,
    );
  });

  it('describes every feature as in the downloadable version, not the next one', () => {
    expect(features).toMatch(/## DNS block lists\n\n_PRO_\n/);
    expect(features).toMatch(/Add the domain to an \*\*Allow List\*\*, and the block lists ignore it/);
    expect(features).toContain('(/documentation/allow-lists)');
    expect(features).toMatch(/## Updates\n\n_Free and PRO_\n/);
    expect(features).not.toMatch(/next version/i);
  });

  it('says on the home page which systems there are downloads for, right after the first sentence', () => {
    const hero = home.split('\n').find((line) => line.startsWith('Demand DNS is')) ?? '';

    expect(hero).toMatch(/^[^.]+\. Downloads available for macOS and Windows\. /);
  });
});
