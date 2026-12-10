/** A piece of an excerpt: plain text, or a word the search found. */
export interface ExcerptPart {
  readonly text: string;
  readonly found: boolean;
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\/-]/g, '\\$&');
}

/** Matches any of the words as a whole word, in any case. */
function wordsPattern(words: readonly string[]): RegExp | null {
  const unique = [...new Set(words.filter((word) => word !== ''))].sort((a, b) => b.length - a.length);
  if (unique.length === 0) return null;
  return new RegExp(`(?<![\\p{L}\\p{N}])(?:${unique.map(escapeRegExp).join('|')})(?![\\p{L}\\p{N}])`, 'giu');
}

/** Splits text into plain pieces and the words found in it. */
function highlight(text: string, pattern: RegExp | null): ExcerptPart[] {
  if (!pattern) return [{ text, found: false }];
  const parts: ExcerptPart[] = [];
  let from = 0;
  for (const match of text.matchAll(pattern)) {
    if (match.index > from) parts.push({ text: text.slice(from, match.index), found: false });
    parts.push({ text: match[0], found: true });
    from = match.index + match[0].length;
  }
  if (from < text.length) parts.push({ text: text.slice(from), found: false });
  return parts;
}

/**
 * About `length` characters of `text` around the first of `words` it contains, cut at spaces, with
 * the words marked as found. `…` shows where text was cut off. The result is data for React to
 * render; it is never treated as HTML.
 */
export function excerpt(text: string, words: readonly string[], length: number): ExcerptPart[] {
  const pattern = wordsPattern(words);
  const first = pattern ? text.search(pattern) : -1;
  const at = Math.max(first, 0);
  let start = Math.max(0, at - Math.floor(length / 3));
  let end = Math.min(text.length, start + length);
  start = Math.max(0, end - length);
  if (start > 0) {
    const space = text.indexOf(' ', start);
    if (space !== -1 && space < at) start = space + 1;
  }
  if (end < text.length) {
    const space = text.lastIndexOf(' ', end);
    if (space > at) end = space;
  }
  const window = `${start > 0 ? '…' : ''}${text.slice(start, end)}${end < text.length ? '…' : ''}`;
  return highlight(window, pattern);
}
