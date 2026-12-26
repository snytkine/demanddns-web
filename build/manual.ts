/**
 * Makes the PDF manual, `public/demanddns-manual.pdf`, from the documentation:
 *
 *   npm run docs:pdf                 makes it
 *   node build/manual.ts --staged    makes it and adds it to the commit, when the commit changes what is in it
 *
 * It needs the browser of Playwright: `npx playwright install chromium`, once on every computer.
 */
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type * as ManualServer from '../src/manual-server.tsx';
import { sectionPages } from './manualPages.ts';
import { openPrinter, type Printer } from './printer.ts';
import { root, withSiteBuild } from './ssr.ts';

export const MANUAL_FILE = 'public/demanddns-manual.pdf';

/** Everything the manual is made from; a change of one of these makes the committed file out of date. */
const SOURCES: readonly string[] = [
  'src/content/documentation/',
  'src/assets/screenshots/',
  'src/components/ManualDocument.tsx',
  'src/config/documentation.ts',
  'src/config/manual.ts',
  'src/config/screenshots.ts',
  'src/config/site.ts',
  'src/lib/anchors.ts',
  'src/lib/markdownText.ts',
  'src/manual-server.tsx',
  'src/styles/manual.css',
  'build/manual.ts',
  'build/manualPages.ts',
  'build/printer.ts',
];

/** The files among `files` the manual is made from. */
export function manualSources(files: readonly string[]): readonly string[] {
  return files.filter((file) =>
    SOURCES.some((source) => (source.endsWith('/') ? file.startsWith(source) : file === source)),
  );
}

export function manualDate(now: Date): string {
  return now.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

/** Prints until the page numbers in the contents are those of the file, which takes two rounds. */
const MAX_ROUNDS = 4;

function samePages(first: ReadonlyMap<string, number>, second: ReadonlyMap<string, number>): boolean {
  return first.size === second.size && [...first].every(([id, page]) => second.get(id) === page);
}

type Site = Pick<typeof ManualServer, 'renderManual' | 'sectionIds'>;

/** The manual as a PDF. The first print has no page numbers in its contents; it only tells what they are. */
export async function printManual(
  { renderManual, sectionIds }: Site,
  print: Printer['print'],
  date: string,
): Promise<Uint8Array> {
  let pages: ReadonlyMap<string, number> = new Map();
  for (let round = 0; round < MAX_ROUNDS; round += 1) {
    const pdf = await print(renderManual(pages, date));
    const found = await sectionPages(pdf, sectionIds);
    if (samePages(pages, found)) return pdf;
    pages = found;
  }
  throw new Error('The page numbers of the contents keep changing.');
}

/** Makes the manual with the browser and gives its size in bytes. */
export async function makeManual(
  file: string,
  open: typeof openPrinter = openPrinter,
  now = new Date(),
): Promise<number> {
  return withSiteBuild('manual-server', async (site, folder) => {
    const printer = await open(folder);
    try {
      const pdf = await printManual(site as Site, printer.print, manualDate(now));
      writeFileSync(file, pdf);
      return pdf.byteLength;
    } finally {
      await printer.close();
    }
  });
}

/** Runs git and gives the file names it lists. */
export type Git = (...args: string[]) => readonly string[];

const runGit: Git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean);

/**
 * For the pre-commit hook: makes the manual when the commit changes its sources, and adds it to the commit.
 * Gives whether it did.
 */
export async function updateStagedManual(make: () => Promise<unknown>, git: Git = runGit): Promise<boolean> {
  if (manualSources(git('diff', '--cached', '--name-only', '--no-renames', '-z')).length === 0) return false;
  // The manual is made from the files on disk. Text that is not in the commit must not get into it.
  const left = manualSources([
    ...git('diff', '--name-only', '-z'),
    ...git('ls-files', '--others', '--exclude-standard', '-z'),
  ]);
  if (left.length > 0) {
    throw new Error(
      `The PDF manual would have changes that are not in this commit. Stage or stash these files too:\n${left.join('\n')}`,
    );
  }
  await make();
  git('add', '--', MANUAL_FILE);
  return true;
}

if (import.meta.main) {
  const file = join(root, MANUAL_FILE);
  const make = async () => {
    const bytes = await makeManual(file);
    process.stdout.write(`Wrote ${MANUAL_FILE}, ${(bytes / 1_000_000).toFixed(1)} MB.\n`);
  };
  try {
    if (!process.argv.includes('--staged')) await make();
    else if (!(await updateStagedManual(make))) process.stdout.write('The PDF manual does not change.\n');
  } catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
  }
}
