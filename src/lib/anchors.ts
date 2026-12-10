/**
 * The address of a section: a slug of its heading, such as `enable-https` for "Enable HTTPS". The
 * rule is the one the app uses (`src/pages/documentation/anchors.ts` in demanddns), so the same
 * heading has the same address on the website and in the app.
 */
export function slugify(heading: string): string {
  return heading
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * The anchors of the headings of one page, in order. A heading that occurs again on the same page
 * gets `-2`, `-3` and so on, so every anchor is unique within its page.
 */
export function anchorsFor(headings: readonly string[]): string[] {
  const seen = new Map<string, number>();
  return headings.map((heading) => {
    const slug = slugify(heading) || 'section';
    const count = (seen.get(slug) ?? 0) + 1;
    seen.set(slug, count);
    return count === 1 ? slug : `${slug}-${String(count)}`;
  });
}
