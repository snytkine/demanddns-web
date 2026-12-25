import { describe, expect, it } from 'vitest';
import license from '../content/app-license.txt?raw';
import { licenseMarkdown } from './licenseMarkdown';
import { parseMarkdown, plainText } from './markdownText';

describe('licenseMarkdown', () => {
  it('turns the title and the numbered sections into headings', () => {
    expect(licenseMarkdown('THE LICENSE\n\nVersion 1.0\n\n1. FREE VERSION\n\nIt is free.\n')).toBe(
      '# App license\n\n**THE LICENSE**\n\nVersion 1.0\n\n## 1. FREE VERSION\n\nIt is free.',
    );
  });

  it('keeps lists, and lines that follow each other', () => {
    expect(licenseMarkdown('T\r\n\r\nYou may not:\r\n\r\n- a;\r\n- b.\r\n\r\nWeb: x\r\nMail: y')).toBe(
      '# App license\n\n**T**\n\nYou may not:\n\n- a;\n- b.\n\nWeb: x  \nMail: y',
    );
  });

  it('shows every word of the license of the app', () => {
    // Without spaces: the helper leaves out the break between two lines that follow each other.
    const joined = (text: string) => text.replace(/\s+/g, '');
    const shown = plainText(parseMarkdown(licenseMarkdown(license)));

    expect(joined(shown)).toBe(joined(`App license ${license.replace(/^- /gm, '')}`));
  });

  it('has a heading for each section, numbered without a gap', () => {
    const sections = [...licenseMarkdown(license).matchAll(/^## (\d+)\./gm)].map((match) => Number(match[1]));

    expect(sections.length).toBeGreaterThan(0);
    expect(sections).toEqual(sections.map((_, index) => index + 1));
  });
});
