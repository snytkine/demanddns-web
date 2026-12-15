import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const css = readFileSync(resolve(import.meta.dirname, 'global.css'), 'utf8');
const sheet = new CSSStyleSheet();
sheet.replaceSync(css);

/** What the top-level rule with this exact selector sets the property to; `undefined` when there is no such rule. */
function declared(selector: string, property: string): string | undefined {
  const rule = [...sheet.cssRules].find(
    (candidate): candidate is CSSStyleRule => candidate instanceof CSSStyleRule && candidate.selectorText === selector,
  );
  return rule?.style.getPropertyValue(property);
}

// jsdom does no layout, so these check the rules that keep a page as narrow as a phone's screen.
describe('global.css on phones', () => {
  it('breaks inline code, such as a long URL, that does not fit on a line', () => {
    expect(declared('.panel code', 'overflow-wrap')).toBe('anywhere');
  });

  it('keeps the code in a table whole, because the table scrolls sideways instead', () => {
    expect(declared('.table-scroll', 'overflow-x')).toBe('auto');
    expect(declared('.panel table code', 'overflow-wrap')).toBe('normal');
  });

  it('keeps a code block on its lines; it scrolls sideways instead', () => {
    expect(declared('.panel pre', 'overflow-x')).toBe('auto');
  });

  it('breaks the URLs and names that a search result quotes', () => {
    expect(declared('.docs__excerpt', 'overflow-wrap')).toBe('anywhere');
  });
});
