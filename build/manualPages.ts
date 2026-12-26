import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';

/** The page number each section starts on, from the places in the PDF its contents link to. */
export async function sectionPages(pdf: Uint8Array, ids: readonly string[]): Promise<ReadonlyMap<string, number>> {
  // A copy: the reader takes the bytes it is given away from their owner.
  const task = getDocument({ data: Uint8Array.from(pdf), verbosity: 0 });
  try {
    const file = await task.promise;
    const pages = new Map<string, number>();
    for (const id of ids) {
      const place: unknown = (await file.getDestination(id))?.[0];
      if (!isPageReference(place)) throw new Error(`The PDF has no place for the section "${id}".`);
      pages.set(id, (await file.getPageIndex(place)) + 1);
    }
    return pages;
  } finally {
    await task.destroy();
  }
}

interface PageReference {
  readonly num: number;
  readonly gen: number;
}

function isPageReference(value: unknown): value is PageReference {
  return typeof value === 'object' && value !== null && 'num' in value && 'gen' in value;
}
