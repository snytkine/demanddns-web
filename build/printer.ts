import { join, normalize } from 'node:path';
import { chromium, type Browser } from 'playwright';

export interface Printer {
  /** Prints an HTML page to a PDF. */
  readonly print: (html: string) => Promise<Uint8Array>;
  readonly close: () => Promise<void>;
}

/** The address the page has in the browser. Nothing is asked of the network. */
const ORIGIN = 'http://manual.invalid';

/** Wide enough for the 120 mm a picture has on paper at most, at about 300 dots per inch. */
const PICTURE_WIDTH = 1400;

/**
 * Makes the pictures smaller, and JPEG, which a PDF keeps as it is: as PNG they would make the file several
 * times larger. Runs in the page.
 */
export async function shrinkPictures(width: number): Promise<void> {
  await Promise.all(
    [...document.images].map(async (image) => {
      await image.decode();
      const canvas = document.createElement('canvas');
      const scale = Math.min(1, width / image.naturalWidth);
      canvas.width = Math.round(image.naturalWidth * scale);
      canvas.height = Math.round(image.naturalHeight * scale);
      const context = canvas.getContext('2d');
      if (!context) throw new Error('The browser cannot draw the pictures.');
      // JPEG has no transparency: the corners of a window would be black.
      context.fillStyle = '#fff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.imageSmoothingQuality = 'high';
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      // The picture keeps the size it has on the page now.
      image.src = canvas.toDataURL('image/jpeg', 0.88);
      await image.decode();
    }),
  );
}

async function launch(): Promise<Browser> {
  try {
    return await chromium.launch();
  } catch (error) {
    throw new Error(
      'The browser that makes the PDF manual could not start. Install it with: npx playwright install chromium',
      { cause: error },
    );
  }
}

/** Starts the browser. `folder` has the pictures of the pages it will print. */
export async function openPrinter(folder: string, start: () => Promise<Browser> = launch): Promise<Printer> {
  const browser = await start();
  return {
    async print(html) {
      const page = await browser.newPage();
      try {
        await page.route('**/*', async (route) => {
          const { pathname } = new URL(route.request().url());
          if (pathname === '/') await route.fulfill({ contentType: 'text/html', body: html });
          else await route.fulfill({ path: join(folder, normalize(decodeURIComponent(pathname))) });
        });
        await page.goto(ORIGIN, { waitUntil: 'load' });
        await page.evaluate(shrinkPictures, PICTURE_WIDTH);
        return await page.pdf({ preferCSSPageSize: true, printBackground: true, outline: true, tagged: true });
      } finally {
        await page.close();
      }
    },
    close: () => browser.close(),
  };
}
