import type { Browser, Route } from 'playwright';
import { describe, expect, it, vi } from 'vitest';
import { openPrinter, shrinkPictures } from './printer';

/** A browser with one page, which remembers how it was used. */
function fakeBrowser() {
  let handle: (route: Route) => Promise<void> = () => Promise.resolve();
  const page = {
    route: vi.fn((_: string, handler: typeof handle) => {
      handle = handler;
      return Promise.resolve();
    }),
    goto: vi.fn(() => Promise.resolve()),
    evaluate: vi.fn(() => Promise.resolve()),
    pdf: vi.fn(() => Promise.resolve(new Uint8Array([1, 2]))),
    close: vi.fn(() => Promise.resolve()),
  };
  const browser = { newPage: () => Promise.resolve(page), close: vi.fn(() => Promise.resolve()) };
  const ask = async (url: string) => {
    const fulfill = vi.fn(() => Promise.resolve());
    await handle({ request: () => ({ url: () => url }), fulfill } as unknown as Route);
    return fulfill;
  };
  return { browser: browser as unknown as Browser, page, ask };
}

describe('openPrinter', () => {
  it('prints with bookmarks and tags, and gives the page its text and pictures without a server', async () => {
    const { browser, page, ask } = fakeBrowser();
    const printer = await openPrinter('site', () => Promise.resolve(browser));

    expect(await printer.print('<p>Hello</p>')).toEqual(new Uint8Array([1, 2]));

    expect(page.pdf).toHaveBeenCalledWith(expect.objectContaining({ outline: true, tagged: true }));
    expect(await ask('http://manual.invalid/')).toHaveBeenCalledWith({
      contentType: 'text/html',
      body: '<p>Hello</p>',
    });
    expect(await ask('http://manual.invalid/assets/logs.png')).toHaveBeenCalledWith({
      path: expect.stringMatching(/^site[\\/]assets[\\/]logs\.png$/) as string,
    });
    expect(page.close).toHaveBeenCalledTimes(1);
    await printer.close();
    expect(browser.close).toHaveBeenCalledTimes(1);
  });

  it('closes the page when it cannot be printed', async () => {
    const { browser, page } = fakeBrowser();
    page.pdf.mockRejectedValue(new Error('no paper'));
    const printer = await openPrinter('site', () => Promise.resolve(browser));

    await expect(printer.print('')).rejects.toThrow('no paper');
    expect(page.close).toHaveBeenCalledTimes(1);
  });
});

describe('shrinkPictures', () => {
  function addPicture(width: number, height: number): HTMLImageElement {
    const image = document.createElement('img');
    Object.defineProperties(image, {
      naturalWidth: { value: width },
      naturalHeight: { value: height },
      decode: { value: () => Promise.resolve() },
    });
    document.body.replaceChildren(image);
    return image;
  }

  it('makes a large picture smaller and leaves a small one its size', async () => {
    const sizes: number[][] = [];
    const context = { fillRect: vi.fn(), drawImage: vi.fn() };
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as never);
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockImplementation(function (this: HTMLCanvasElement) {
      sizes.push([this.width, this.height]);
      return 'data:image/jpeg;base64,AA==';
    });

    const image = addPicture(2800, 1400);
    await shrinkPictures(1400);
    addPicture(700, 500);
    await shrinkPictures(1400);

    expect(image.src).toBe('data:image/jpeg;base64,AA==');
    expect(sizes).toEqual([
      [1400, 700],
      [700, 500],
    ]);
  });

  it('fails when the browser cannot draw', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    addPicture(10, 10);

    await expect(shrinkPictures(1400)).rejects.toThrow('cannot draw');
  });
});
