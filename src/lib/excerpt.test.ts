import { describe, expect, it } from 'vitest';
import { excerpt, type ExcerptPart } from './excerpt';

function asText(parts: readonly ExcerptPart[]): string {
  return parts.map((part) => (part.found ? `[${part.text}]` : part.text)).join('');
}

const long = `${'alpha '.repeat(40)}the certificate is here ${'omega '.repeat(40)}`.trim();

describe('excerpt', () => {
  it('marks every whole word found, in any case', () => {
    expect(asText(excerpt('Enable HTTPS, then https again; httpsx is not it.', ['https'], 160))).toBe(
      'Enable [HTTPS], then [https] again; httpsx is not it.',
    );
  });

  it('shows the text around the first word found in a long text, cut at spaces', () => {
    const text = asText(excerpt(long, ['certificate'], 60));

    expect(text).toMatch(/^…alpha .*\[certificate\] is here .*omega…$/);
    expect(text.length).toBeLessThanOrEqual(64);
  });

  it('shows the start of the text when the words are not in it', () => {
    const text = asText(excerpt(long, ['missing'], 30));

    expect(text).toMatch(/^alpha alpha .*…$/);
    expect(text).not.toContain('[');
  });

  it('takes a match near the end without running past it', () => {
    expect(asText(excerpt('one two three four five', ['five'], 12))).toBe('…four [five]');
  });

  it('shows a short text whole, also without words', () => {
    expect(excerpt('Short text.', [], 160)).toEqual([{ text: 'Short text.', found: false }]);
  });

  it('takes characters that mean something in a pattern as plain text', () => {
    expect(asText(excerpt('Use cache+ or (cache) here.', ['cache+', '(', ''], 160))).toBe(
      'Use [cache+] or (cache) here.',
    );
  });
});
