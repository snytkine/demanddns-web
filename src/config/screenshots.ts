/**
 * The screenshots of the app. Every picture is two files in `src/assets/screenshots`: `<name>.png` is
 * the full-size picture shown in the modal, and `<name>-small.png` is the small one shown in the page.
 * Content refers to a picture by its name, for example `![Dashboard](screenshot:dashboard)`.
 */
export interface ScreenshotFiles {
  readonly small: string;
  readonly full: string;
}

/** The prefix that marks an image address in Markdown as the name of a screenshot. */
export const SCREENSHOT_PREFIX = 'screenshot:';

const SMALL_SUFFIX = '-small';

/** Groups the URLs of the image files by picture name. `paths` maps a file path to the URL it is served at. */
export function groupScreenshots(paths: Readonly<Record<string, string>>): ReadonlyMap<string, ScreenshotFiles> {
  const full = new Map<string, string>();
  const small = new Map<string, string>();
  for (const [path, url] of Object.entries(paths)) {
    const file = path.slice(path.lastIndexOf('/') + 1).replace(/\.png$/, '');
    if (file.endsWith(SMALL_SUFFIX)) small.set(file.slice(0, -SMALL_SUFFIX.length), url);
    else full.set(file, url);
  }
  const pictures = new Map<string, ScreenshotFiles>();
  for (const [name, url] of full) {
    // A picture without a small version is shown at its full size.
    pictures.set(name, { full: url, small: small.get(name) ?? url });
  }
  return pictures;
}

const urls = import.meta.glob<string>('../assets/screenshots/*.png', { eager: true, query: '?url', import: 'default' });

const screenshots = groupScreenshots(urls);

/** The files of a screenshot, or `undefined` when there is none with that name. */
export function findScreenshot(name: string): ScreenshotFiles | undefined {
  return screenshots.get(name);
}

/** The names of all screenshots, in alphabetical order. */
export function screenshotNames(): readonly string[] {
  return [...screenshots.keys()].sort();
}
