import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { describe, expect, it, vi } from 'vitest';
import { docTopics } from '../src/config/documentation';
import { manual } from '../src/config/manual';
import { renderManual, sectionIds } from '../src/manual-server';
import { sectionsOf } from '../src/components/ManualDocument';
import {
  makeManual,
  MANUAL_FILE,
  manualDate,
  manualSources,
  printManual,
  updateStagedManual,
  type Git,
} from './manual';
import { sectionPages } from './manualPages';
import { root } from './ssr';

const committed = new Uint8Array(readFileSync(join(root, MANUAL_FILE)));

/** Reads the committed PDF once more; the reader takes the bytes it is given away. */
async function openCommitted() {
  return getDocument({ data: Uint8Array.from(committed), verbosity: 0 }).promise;
}

describe('the committed manual', () => {
  it('has the headings of the documentation (run `npm run docs:pdf` after changing them)', async () => {
    const file = await openCommitted();
    const [cover] = await file.getOutline();
    const [contents, ...topics] = cover?.items as { title: string; items: { title: string }[] }[];

    expect(cover?.title).toBe(manual.title);
    expect(contents?.title).toBe(manual.contentsTitle);
    expect(
      topics.map(({ title, items }) => [title, items.map((item) => item.title)]),
      'The documentation changed: run `npm run docs:pdf` and commit the result.',
    ).toEqual(docTopics.map((topic) => [topic.title, sectionsOf(topic).map((section) => section.title)]));
  });

  it('starts every topic on a page of its own, which the contents name', async () => {
    const file = await openCommitted();
    const pages = await sectionPages(committed, sectionIds);
    const starts = docTopics.map((topic) => pages.get(topic.id) ?? 0);

    expect(new Set(starts).size).toBe(docTopics.length);
    expect(starts).toEqual([...starts].sort((one, other) => one - other));
    let contents = '';
    for (let number = 2; number < (starts[0] ?? 0); number += 1) {
      const { items } = await (await file.getPage(number)).getTextContent();
      contents += items.map((item) => ('str' in item ? item.str : '')).join('');
    }
    const squeeze = (text: string) => text.replace(/\s+/g, '');
    for (const topic of docTopics) {
      expect(squeeze(contents)).toContain(squeeze(`${topic.title}${String(pages.get(topic.id))}`));
    }
  });
});

describe('sectionPages', () => {
  it('says which section the PDF does not have', async () => {
    await expect(sectionPages(committed, ['nowhere'])).rejects.toThrow('no place for the section "nowhere"');
  });
});

describe('printManual', () => {
  it('prints again with the page numbers it found, until they are right', async () => {
    const print = vi.fn<(html: string) => Promise<Uint8Array>>().mockResolvedValue(committed);

    const pdf = await printManual({ renderManual, sectionIds }, print, 'May 4, 2030');

    expect(pdf).toBe(committed);
    expect(print).toHaveBeenCalledTimes(2);
    const start = String((await sectionPages(committed, ['zones'])).get('zones'));
    const entry = (html = '') =>
      new DOMParser().parseFromString(html, 'text/html').querySelector('.contents a[href="#zones"]')?.textContent;
    expect(entry(print.mock.calls[0]?.[0])).toBe('Zones and records');
    expect(entry(print.mock.calls[1]?.[0])).toBe(`Zones and records${start}`);
    expect(print.mock.calls[1]?.[0]).toContain('May 4, 2030');
  });
});

describe('makeManual', () => {
  it('writes the PDF of the real site, with its pictures at hand, and closes the browser', async () => {
    const folder = mkdtempSync(join(tmpdir(), 'manual-'));
    const file = join(folder, 'manual.pdf');
    const close = vi.fn(() => Promise.resolve());
    const picture = vi.fn<(bytes: number) => void>();
    try {
      const bytes = await makeManual(
        file,
        (site) =>
          Promise.resolve({
            print: (html) => {
              const source = /<img src="([^"]*dashboard[^"]*)"/.exec(html)?.[1] ?? '';
              picture(readFileSync(join(site, source)).length);
              return Promise.resolve(committed);
            },
            close,
          }),
        new Date(2030, 4, 4),
      );

      expect(bytes).toBe(committed.byteLength);
      expect(readFileSync(file).equals(committed)).toBe(true);
      expect(picture.mock.calls[0]?.[0]).toBeGreaterThan(10_000);
      expect(close).toHaveBeenCalledTimes(1);
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  }, 60_000);
});

describe('manualDate', () => {
  it('is written out', () => {
    expect(manualDate(new Date(2030, 4, 4))).toBe('May 4, 2030');
  });
});

describe('the pre-commit hook', () => {
  const topic = 'src/content/documentation/03-zones.md';

  /** Git with these files staged, changed but not staged, and new. */
  function git(staged: string[], changed: string[] = [], added: string[] = []) {
    return vi.fn<Git>((...args) => {
      if (args[0] === 'ls-files') return added;
      if (args[0] === 'diff') return args.includes('--cached') ? staged : changed;
      return [];
    });
  }

  it('knows what the manual is made from', () => {
    expect(manualSources([topic, 'src/assets/screenshots/logs.png', 'build/manual.ts', 'src/App.tsx'])).toEqual([
      topic,
      'src/assets/screenshots/logs.png',
      'build/manual.ts',
    ]);
  });

  it('makes the manual and adds it to a commit that changes the documentation', async () => {
    const make = vi.fn(() => Promise.resolve());
    const run = git([topic], ['src/App.tsx']);

    expect(await updateStagedManual(make, run)).toBe(true);
    expect(make).toHaveBeenCalledTimes(1);
    expect(run).toHaveBeenLastCalledWith('add', '--', 'public/demanddns-manual.pdf');
  });

  it('leaves the manual alone in every other commit', async () => {
    const make = vi.fn(() => Promise.resolve());

    expect(await updateStagedManual(make, git(['src/App.tsx'], [topic]))).toBe(false);
    expect(make).not.toHaveBeenCalled();
  });

  it.each([
    ['changed', [topic], []],
    ['new', [], [topic]],
  ])('stops when a %s file of the documentation is not in the commit', async (_, changed, added) => {
    const make = vi.fn(() => Promise.resolve());

    await expect(updateStagedManual(make, git(['build/manual.ts'], changed, added))).rejects.toThrow(topic);
    expect(make).not.toHaveBeenCalled();
  });
});
