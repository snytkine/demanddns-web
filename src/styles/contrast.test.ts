import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Vitest hands CSS imports over empty, so the file is read as it is on disk.
const css = readFileSync(join(import.meta.dirname, 'global.css'), 'utf8');

/** Red, green and blue from 0 to 1, and how opaque the color is. */
interface Color {
  readonly rgb: readonly [number, number, number];
  readonly alpha: number;
}

type Tokens = Readonly<Record<string, Color>>;

/** A color written as `#rrggbb` or `rgba(r, g, b, a)`. */
export function parseColor(value: string): Color | undefined {
  const hex = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(value);
  if (hex) {
    const [, r = '', g = '', b = ''] = hex;
    return { rgb: [parseInt(r, 16) / 255, parseInt(g, 16) / 255, parseInt(b, 16) / 255], alpha: 1 };
  }
  const rgba = /^rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)$/.exec(value);
  if (!rgba) return undefined;
  const [, r = '', g = '', b = '', a = ''] = rgba;
  return { rgb: [Number(r) / 255, Number(g) / 255, Number(b) / 255], alpha: Number(a) };
}

/** The color tokens of the first rule with this selector. */
function tokens(selector: string): Tokens {
  const start = css.indexOf(`${selector} {`);
  const block = css.slice(start, css.indexOf('}', start));
  const entries = [...block.matchAll(/(--[\w-]+):\s*([^;]+);/g)].flatMap(([, name = '', value = '']) => {
    const color = parseColor(value.trim());
    return color ? [[name, color] as const] : [];
  });
  return Object.fromEntries(entries);
}

/** A see-through color laid over an opaque one, as the glass panels are over the page. */
function over(top: Color, below: Color): Color {
  const mix = (channel: 0 | 1 | 2): number => top.rgb[channel] * top.alpha + below.rgb[channel] * (1 - top.alpha);
  return { rgb: [mix(0), mix(1), mix(2)], alpha: 1 };
}

function luminance({ rgb }: Color): number {
  const [r, g, b] = rgb.map((channel) =>
    channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
  ) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** The WCAG contrast ratio of two opaque colors. */
export function contrast(first: Color, second: Color): number {
  const [light = 0, dark = 0] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

function token(theme: Tokens, name: string): Color {
  const color = theme[name];
  if (!color) throw new Error(`no color token ${name}`);
  return color;
}

/**
 * Everything text and controls stand on: the page, whose gradient runs from --bg-top to --bg-bottom,
 * and the glass panels, which are see-through colors over it.
 */
function surfaces(theme: Tokens): readonly Color[] {
  const page = ['--bg', '--bg-top', '--bg-bottom'].map((name) => token(theme, name));
  const glass = ['--glass', '--glass-strong'].map((name) => token(theme, name));
  return [...page, ...page.flatMap((below) => glass.map((top) => over(top, below)))];
}

const LIGHT = tokens(':root');
const DARK = { ...LIGHT, ...tokens(":root[data-theme='dark']") };
// Text needs 4.5:1 (WCAG 1.4.3); edges of controls and the focus ring 3:1 (WCAG 1.4.11).
const TEXT = ['--text', '--muted', '--accent', '--accent-deep'];
const CONTROLS = ['--focus', '--field-border', '--switch-off', '--switch-on'];

describe('contrast of the theme colors', () => {
  it('reads the tokens of both themes, opaque and see-through', () => {
    expect(LIGHT['--bg']).toEqual(parseColor('#f3f7fc'));
    expect(DARK['--bg']).toEqual(parseColor('#0a1220'));
    expect(DARK['--glass']?.alpha).toBe(0.55);
    expect(parseColor('red')).toBeUndefined();
    expect(contrast(token(LIGHT, '--button-text'), { rgb: [0, 0, 0], alpha: 1 })).toBeCloseTo(21);
  });

  describe.each([
    ['light', LIGHT],
    ['dark', DARK],
  ])('in the %s theme', (_, theme) => {
    it.each(TEXT)('%s is readable as text on the page and on every panel', (name) => {
      for (const surface of surfaces(theme)) {
        expect(contrast(token(theme, name), surface), name).toBeGreaterThanOrEqual(4.5);
      }
    });

    it('the chosen documentation topic is readable on its highlight', () => {
      for (const surface of surfaces(theme)) {
        const highlight = over(token(theme, '--accent-soft'), surface);
        expect(contrast(token(theme, '--accent-deep'), highlight)).toBeGreaterThanOrEqual(4.5);
      }
    });

    it.each(CONTROLS)('%s stands out from the page and every panel', (name) => {
      for (const surface of surfaces(theme)) {
        expect(contrast(token(theme, name), surface), name).toBeGreaterThanOrEqual(3);
      }
    });

    it('the knob of the switch stands out from its track, on and off', () => {
      for (const track of ['--switch-on', '--switch-off']) {
        expect(contrast(token(theme, '--switch-knob'), token(theme, track)), track).toBeGreaterThanOrEqual(3);
      }
    });

    it('the text of a primary button is readable on all of its gradient', () => {
      for (const stop of ['--button-top', '--button-bottom']) {
        expect(contrast(token(theme, '--button-text'), token(theme, stop)), stop).toBeGreaterThanOrEqual(4.5);
      }
    });
  });
});
