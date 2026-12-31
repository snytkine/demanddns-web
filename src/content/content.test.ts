import { describe, expect, it } from 'vitest';
import { docTopics } from '../config/documentation';
import { findPage } from '../config/pages';
import { SCREENSHOT_PREFIX, findScreenshot, screenshotNames } from '../config/screenshots';
import appPrivacy from './app-privacy.md?raw';
import features from './features.md?raw';
import homePreview from './home-preview.md?raw';
import home from './home.md?raw';
import supportContact from './support-contact.md?raw';
import support from './support.md?raw';

const pages: Readonly<Record<string, string>> = {
  'app-privacy': appPrivacy,
  features,
  'home-preview': homePreview,
  support,
  'support-contact': supportContact,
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

  it('describes the Export window with everything that can be exported', () => {
    const descriptions = Object.values(pages).flatMap((text) =>
      [...text.matchAll(/!\[([^\]]*)\]\(screenshot:export_zones\)/g)].map((match) => match[1] ?? ''),
    );

    expect(descriptions).toHaveLength(2);
    for (const description of descriptions) {
      expect(description).toMatch(/^The Export window.+zones.+settings.+Allow Lists/i);
    }
  });

  it('describes the window to add an upstream server with every server type it offers', () => {
    const descriptions = Object.values(pages).flatMap((text) =>
      [...text.matchAll(/!\[([^\]]*)\]\(screenshot:upstream_dns_server_configuration\)/g)].map(
        (match) => match[1] ?? '',
      ),
    );

    expect(descriptions).toHaveLength(2);
    for (const description of descriptions) {
      expect(description).toMatch(/standard DNS, DNS over HTTPS, DNS over TLS or DNS over QUIC/i);
    }
  });

  it('describes the Upstream DNS page with its servers and the lookup strategy', () => {
    const descriptions = Object.values(pages).flatMap((text) =>
      [...text.matchAll(/!\[([^\]]*)\]\(screenshot:upstream_dns_servers\)/g)].map((match) => match[1] ?? ''),
    );

    expect(descriptions).toHaveLength(2);
    for (const description of descriptions) {
      expect(description).toMatch(/list of servers.+Test button.+lookup strategy/);
    }
  });

  it('describes the settings of a new upstream server as the picture shows them', () => {
    const descriptions = Object.values(pages).flatMap((text) =>
      [...text.matchAll(/!\[([^\]]*)\]\(screenshot:adding_custom_upstream_server\)/g)].map((match) => match[1] ?? ''),
    );

    expect(descriptions).toHaveLength(2);
    for (const description of descriptions) {
      expect(description).toMatch(/address it connects to, the timeout and Retry on failure/);
    }
  });

  it('shows the settings of the rebinding protection where it is explained', () => {
    const section = features.split(/^## /m).find((part) => part.startsWith('Protection against DNS rebinding\n')) ?? '';
    const topic = docTopics.find((entry) => entry.id === 'rebinding')?.content ?? '';

    expect(referenced(section)).toEqual(['dnssec_and_rebinding_protection']);
    expect(referenced(topic)).toEqual(['dnssec_and_rebinding_protection']);
  });

  it('says that PRO takes the URL of any encrypted server, with a picture after those of the listed providers', () => {
    const section = features.split(/^## /m).find((part) => part.startsWith('Encrypted upstream DNS\n')) ?? '';

    expect(section).toMatch(/In PRO choose \*\*Custom server\*\* and enter the URL of any DoH server/);
    expect(referenced(section)).toEqual([
      'upstream_dns_server_configuration',
      'adding_custom_upstream_server',
      'custom_upstream_server_url',
    ]);
  });

  it('names every supported record type wherever the types are listed', () => {
    const zones = docTopics.find((topic) => topic.id === 'zones');

    for (const text of [features, zones?.content, zones?.description]) {
      expect(text).toMatch(/A, AAAA, CNAME, MX, TXT, NS, SRV, PTR, CAA (and|or) HTTPS/);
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

  it('presents IPv6 right after accessibility, with a link to its documentation topic', () => {
    const titles = [...features.matchAll(/^## (.+)$/gm)].map((match) => match[1]);
    const section = features.split(/^## /m).find((part) => part.startsWith('Full support for IPv6\n')) ?? '';

    expect(titles[titles.indexOf('Accessible by Design') + 1]).toBe('Full support for IPv6');
    expect(section).toMatch(/listens for requests on their IPv6 addresses/);
    expect(section).toMatch(/AAAA records.+even on a computer that has only IPv4/);
    expect(section).toContain('(/documentation/ipv6)');
  });

  it('presents international domain names right after local names', () => {
    const titles = [...features.matchAll(/^## (.+)$/gm)].map((match) => match[1]);
    const title = 'Support for international domain names';
    const section = features.split(/^## /m).find((part) => part.startsWith(`${title}\n`)) ?? '';

    expect(titles[titles.indexOf('Local names for local devices') + 1]).toBe(title);
    expect(section).toContain('_Free and PRO_');
    for (const text of ['bücher.example', 'zones and records', 'upstream server', 'recursively', 'logs']) {
      expect(section).toContain(text);
    }
    expect(section).toContain('(/documentation/zones)');
  });

  it('presents Local mode right after using it from any device', () => {
    const titles = [...features.matchAll(/^## (.+)$/gm)].map((match) => match[1]);
    const index = titles.indexOf('Local mode');

    expect(titles[index - 1]).toBe('Use it from any device');
    expect(features).toMatch(
      /## Local mode\n\n_Free and PRO_\n\nIn Local mode the DNS server answers only this computer\./,
    );
  });

  it('shows the Allow Lists below the text about them, and the block lists before it', () => {
    const section = features.split(/^## /m).find((part) => part.startsWith('DNS block lists\n')) ?? '';
    const text = section.indexOf('**Allow List**');

    expect(referenced(section)).toEqual(['block_lists', 'adding_blocklist', 'allow_lists']);
    expect(section.indexOf('screenshot:adding_blocklist')).toBeLessThan(text);
    expect(section.indexOf('screenshot:allow_lists')).toBeGreaterThan(text);
    expect(section).toMatch(/up to ten Allow Lists with 1,000 domains each/);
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

    expect(hero).toMatch(/^[^.]+\. Downloads available for macOS, Windows and Linux\. /);
  });
});
