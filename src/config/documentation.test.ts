import { describe, expect, it } from 'vitest';
import { buildTopics, docTopics, topicId, topicTitle } from './documentation';

describe('topicId', () => {
  it('is the file name without its order number and extension', () => {
    expect(topicId('../content/documentation/06-blocklists.md')).toBe('blocklists');
    expect(topicId('12-remote.md')).toBe('remote');
    expect(topicId('plain.md')).toBe('plain');
  });
});

describe('topicTitle', () => {
  it('is the first level 2 heading', () => {
    expect(topicTitle('## Zones and records\n\ntext\n\n### Sub', 'zones')).toBe('Zones and records');
  });

  it('falls back to the id when there is no heading', () => {
    expect(topicTitle('text only', 'zones')).toBe('zones');
  });
});

describe('buildTopics', () => {
  it('lists the topics in the order of the file names', () => {
    const topics = buildTopics({
      '/d/10-last.md': '## Last',
      '/d/02-second.md': '## Second',
      '/d/01-first.md': '## First',
    });

    expect(topics.map((topic) => [topic.id, topic.title, topic.file])).toEqual([
      ['first', 'First', '01-first.md'],
      ['second', 'Second', '02-second.md'],
      ['last', 'Last', '10-last.md'],
    ]);
  });
});

describe('the documentation of the app', () => {
  it('has the 25 topics of the app in its order', () => {
    expect(docTopics.map((topic) => topic.id)).toEqual([
      'start',
      'accessibility',
      'zones',
      'export',
      'upstream',
      'recursive-lookups',
      'local-names',
      'secure',
      'dnssec',
      'rebinding',
      'blocklists',
      'allow-lists',
      'updates',
      'uninstall',
      'devices',
      'ipv6',
      'local-mode',
      'pause',
      'logs',
      'tiers',
      'linux',
      'trouble',
      'certificates',
      'remote',
      'security',
    ]);
  });

  it('gives every topic a title and a text that starts with it', () => {
    for (const topic of docTopics) {
      expect(topic.title, topic.id).not.toBe(topic.id);
      expect(topic.content.startsWith(`## ${topic.title}\n`), topic.id).toBe(true);
    }
  });

  it('explains Allow Lists: what an entry matches and that the first match ends the search', () => {
    const topic = docTopics.find((entry) => entry.id === 'allow-lists');
    expect(topic?.title).toBe('Allow Lists');
    expect(topic?.content).toContain('`www.sometracker.com` allows that name only');
    expect(topic?.content).toContain('`*.sometracker.com` allows `sometracker.com` and every name below it');
    expect(topic?.content).toContain('**The first match ends the search**');
    expect(docTopics.find((entry) => entry.id === 'blocklists')?.content).not.toContain('no allowlist');
  });

  it('explains why devices should get the IPv6 address, and how to set it in the router', () => {
    const topic = docTopics.find((entry) => entry.id === 'ipv6');
    expect(topic?.title).toBe('IPv6 support');
    expect(topic?.content).toContain("devices can't route around Demand DNS");
    expect(topic?.content).toContain('### Set it in your router');
  });

  it('explains how long an upstream server gets to answer and when it is asked again', () => {
    const topic = docTopics.find((entry) => entry.id === 'upstream');
    expect(topic?.content).toContain('\n### Timeouts and retries\n');
    expect(topic?.content).toContain('500 milliseconds by default and at most 3,000');
    expect(topic?.content).not.toContain('two seconds');
  });

  it('explains what Restart does, which caches it empties and when to use it', () => {
    const topic = docTopics.find((entry) => entry.id === 'pause');
    expect(topic?.title).toBe('Pause and restart');
    for (const heading of ['Pause', 'What Restart does', 'Caches that Restart empties', 'When to use Restart']) {
      expect(topic?.content).toContain(`\n### ${heading}\n`);
    }
    for (const cache of ['DNS cache', 'Recursive lookups', 'DNSSEC', 'Your own data kept in memory']) {
      expect(topic?.content).toContain(`\n- **${cache}**: `);
    }
  });

  it('explains the log viewer: results, columns, filters, pages and refreshing', () => {
    const topic = docTopics.find((entry) => entry.id === 'logs');
    expect(topic?.title).toBe('Log viewer');
    for (const heading of [
      'Results',
      'Source',
      'Client',
      'Server',
      'DNSSEC results',
      'Searching and filtering',
      'Pages and sorting',
      'Refreshing the log',
    ]) {
      expect(topic?.content).toContain(`\n### ${heading}\n`);
    }
    for (const result of ['NOERROR', 'NXDOMAIN', 'SERVFAIL', 'REFUSED', 'FORMERR', 'NOTIMP', 'TIMEOUT']) {
      expect(topic?.content).toContain(`\n- **${result}**: `);
    }
    for (const outcome of ['Secure', 'Unsigned', 'Bogus', 'Indeterminate']) {
      expect(topic?.content).toContain(`\n- **${outcome}**: `);
    }
    expect(topic?.content).toContain('**Live is not exactly real time.**');
  });

  it('explains every lookup strategy, what Parallel reveals and what counts as a failure', () => {
    const topic = docTopics.find((entry) => entry.id === 'upstream');
    expect(topic?.content).toContain('\n### Lookup strategy\n');
    for (const strategy of ['Sequential', 'Parallel', 'Round robin']) {
      expect(topic?.content).toContain(`\n- **${strategy}**`);
    }
    expect(topic?.content).toContain('every provider sees every query');
    expect(topic?.content).toContain('A server **fails** when');
    expect(docTopics.find((entry) => entry.id === 'tiers')?.content).toContain('| Lookup strategy ');
  });

  it('explains that identical queries at the same time share one answer', () => {
    const upstream = docTopics.find((entry) => entry.id === 'upstream');
    expect(upstream?.content).toContain('\n### Identical queries at the same time (Shared)\n');
    const logs = docTopics.find((entry) => entry.id === 'logs');
    for (const source of [
      'Own zone',
      'Upstream',
      'Shared',
      'Recursive',
      'Cache',
      'Cache+',
      'Local',
      'Block list match',
    ]) {
      expect(logs?.content).toContain(`\n- **${source}**`);
    }
  });

  it('explains the rebinding protection, its labels and how to allow a service', () => {
    const topic = docTopics.find((entry) => entry.id === 'rebinding');
    expect(topic?.title).toBe('Rebinding protection');
    for (const heading of [
      'What DNS rebinding is',
      'What is blocked',
      'In the logs and events',
      'Services that need local addresses',
      'Allowing a domain (PRO)',
      'Switching it off for one server',
      'Switching it off completely',
      'What it does not protect against',
    ]) {
      expect(topic?.content).toContain(`\n### ${heading}\n`);
    }
    for (const label of ['REBIND', 'CNAMERISK', 'NULL ADDRESS', 'Rebind risk', 'LOW TTL']) {
      expect(topic?.content).toContain(`\n- **${label}**`);
    }
    expect(topic?.content).toContain('(https://www.paloaltonetworks.com/cyberpedia/what-is-dns-rebinding)');
  });

  it('explains recursive lookups, what they do not protect and every response of a step', () => {
    const topic = docTopics.find((entry) => entry.id === 'recursive-lookups');
    expect(topic?.title).toBe('Recursive lookups');
    for (const heading of [
      'An example',
      'Recursive or upstream servers?',
      'Switching it on',
      'Always forward these domains',
      'If recursive lookup fails, ask the upstream servers',
      'Port 53 blocked or intercepted',
      'The steps of a lookup',
      'How long the steps are kept',
      'When something does not work',
    ]) {
      expect(topic?.content).toContain(`\n### ${heading}\n`);
    }
    for (const response of ['Known already', 'Referral', 'Answer', 'Timed out', 'Not responsible', 'Network changed']) {
      expect(topic?.content).toContain(`\n- **${response}**: `);
    }
    expect(topic?.content).toContain('**not encrypted**');
  });

  it('explains the package for Linux, what it changes and how to remove it', () => {
    const content = (id: string) => docTopics.find((entry) => entry.id === id)?.content ?? '';

    for (const heading of [
      'Which systems it runs on',
      'What the package changes on the computer',
      'Next to the DNS service of the system',
      'Using it as the DNS server of this computer',
    ]) {
      expect(content('linux')).toContain(`\n### ${heading}\n`);
    }
    expect(content('linux')).toContain('sudo apt install ./DemandDNS_<version>_amd64.deb');
    expect(content('linux')).toMatch(/\n- \*\*Tested:\*\* Ubuntu 24\.04/);
    expect(content('linux')).toMatch(/\n- \*\*Not supported:\*\* Fedora/);
    expect(content('uninstall')).toMatch(/\n- \*\*Linux:\*\* .+sudo apt purge demand-dns/);
    expect(content('devices')).toContain('gnome-session-inhibit --list');
  });

  it('explains international names in the topics about zones, exports, encrypted servers and logs', () => {
    const content = (id: string): string => docTopics.find((entry) => entry.id === id)?.content ?? '';

    expect(content('zones')).toContain('`bücher.example (xn--bcher-kva.example)`');
    expect(content('zones')).toContain('rest the pointer on it to see the `xn--` form');
    expect(content('export')).toContain('International names are written in their own script, such as `почта.рф`');
    expect(content('export')).toContain('Version 1.12.0 and older cannot import');
    expect(content('secure')).toContain('The name can be in any language and alphabet, such as `почта.рф`.');
    expect(content('logs')).toContain('`bücher` finds bücher.example, `büch` does not');
  });

  it('says from which version Local mode is available', () => {
    const topic = docTopics.find((entry) => entry.id === 'local-mode');
    expect(topic?.title).toBe('Local mode');
    expect(topic?.content).toContain('\n\n> This feature is available since version 1.7.0\n');
  });

  it('says for every system how to use Local mode on this computer', () => {
    const topic = docTopics.find((entry) => entry.id === 'local-mode');
    const steps = topic?.content.split('### Use it on this computer\n')[1]?.split('\n### ')[0] ?? '';

    for (const system of ['macOS', 'Windows', 'Linux']) {
      expect(steps).toMatch(new RegExp(`\\n- \\*\\*${system}:\\*\\* .+127\\.0\\.0\\.1`));
    }
    expect(topic?.content).toContain('On Windows and Linux the server listens on those two addresses only.');
  });

  it('says from which version the accessibility features are available', () => {
    const topic = docTopics.find((entry) => entry.id === 'accessibility');
    expect(topic?.title).toBe('Accessibility and keyboard shortcuts');
    expect(topic?.content).toContain('\n\n> This feature is available since version 1.6.0\n');
  });

  it('lists the keyboard shortcuts of every system next to each other', () => {
    const content = docTopics.find((entry) => entry.id === 'accessibility')?.content ?? '';
    const rows = content
      .split('\n')
      .filter((line) => line.startsWith('| '))
      .map((line) => line.split('|').map((cell) => cell.trim()));

    expect(rows[0]?.slice(1, -1)).toEqual(['Action', 'macOS', 'Windows', 'Linux']);
    expect(rows.length).toBeGreaterThan(10);
    for (const row of rows.slice(2)) {
      expect(row[2], row[1]).toMatch(/^`[⌃⇧⌘]+\+.`$/);
      expect(row[3], row[1]).toMatch(/^`(Ctrl\+.+|F6)`$/);
      // The app uses the same keys on Linux as on Windows.
      expect(row[4], row[1]).toBe(row[3]);
    }
  });

  it('has no leftovers of the conversion: raw tags or unrendered emphasis', () => {
    for (const topic of docTopics) {
      expect(topic.content, topic.id).not.toMatch(/<\/?(p|li|ul|ol|strong|em|code|h4|table|sup)\b/);
      expect(topic.content, topic.id).not.toContain("{' '}");
      expect(topic.content, topic.id).not.toContain('&apos;');
    }
  });
});
