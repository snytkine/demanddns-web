import type { Heading } from 'mdast';
import { describe, expect, it } from 'vitest';
import { headingAnchors, parseMarkdown, plainText } from './markdownText';

describe('plainText', () => {
  it('drops the Markdown and keeps code', () => {
    const tree = parseMarkdown('Some **bold** and `certutil -f` and a [link](/x).\n\n```\nsudo run\n```');

    expect(plainText(tree)).toBe('Some bold and certutil -f and a link. sudo run');
  });

  it('keeps the words of table cells and list items apart', () => {
    const tree = parseMarkdown('| A | B |\n| --- | --- |\n| one | two |\n\n- first\n- second\n\n> quoted');

    expect(plainText(tree)).toBe('A B one two first second quoted');
  });

  it('leaves out pictures', () => {
    expect(plainText(parseMarkdown('Look ![The Dashboard](screenshot:dashboard) here'))).toBe('Look here');
  });
});

describe('headingAnchors', () => {
  it('gives every heading an anchor from its text, nested ones too, numbering repeats', () => {
    const tree = parseMarkdown('## Title\n\n### Enable `HTTPS`\n\n> ### Notes\n\n### Notes');
    const anchors = [...headingAnchors(tree)].map(([heading, anchor]: [Heading, string]) => [heading.depth, anchor]);

    expect(anchors).toEqual([
      [2, 'title'],
      [3, 'enable-https'],
      [3, 'notes'],
      [3, 'notes-2'],
    ]);
  });
});
