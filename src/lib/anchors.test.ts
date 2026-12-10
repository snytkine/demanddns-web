import { describe, expect, it } from 'vitest';
import { anchorsFor, slugify } from './anchors';

describe('slugify', () => {
  it.each([
    ['Enable HTTPS', 'enable-https'],
    ['DoH or DoT?', 'doh-or-dot'],
    ['Keeping resolved names longer (Cache+)', 'keeping-resolved-names-longer-cache'],
    ['  Café  Señor ', 'cafe-senor'],
    ['!!!', ''],
  ])('turns "%s" into "%s"', (heading, slug) => {
    expect(slugify(heading)).toBe(slug);
  });
});

describe('anchorsFor', () => {
  it('numbers a heading that occurs again, and names a heading without letters "section"', () => {
    expect(anchorsFor(['Limits', 'Notes', 'Limits', 'limits!', '?'])).toEqual([
      'limits',
      'notes',
      'limits-2',
      'limits-3',
      'section',
    ]);
  });
});
