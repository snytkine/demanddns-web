import { describe, expect, it } from 'vitest';
import { axeOptions, expectNoA11yViolations } from './a11y';

/** A box holding one image, with or without alt text; made by hand, as the lint rules refuse the broken one in JSX. */
function imageIn(alt?: string): HTMLElement {
  const box = document.createElement('div');
  const image = document.createElement('img');
  image.src = '/screenshot.png';
  if (alt !== undefined) image.alt = alt;
  box.append(image);
  document.body.append(box);
  return box;
}

// The check must fail on a real problem, or a passing run in the deploy workflow would prove nothing.
describe('the accessibility check', () => {
  it('fails on a page with a known problem, and says which', async () => {
    const box = imageIn();

    await expect(expectNoA11yViolations(box)).rejects.toThrow(/image-alt/);
    box.remove();
  });

  it('passes a page without problems', async () => {
    const box = imageIn('The Dashboard of the app');

    await expectNoA11yViolations(box);
    box.remove();
  });

  it('asks for landmarks only when checking the whole page', () => {
    expect(axeOptions().rules?.region).toEqual({ enabled: false });
    expect(axeOptions({ wholeWindow: true }).rules?.region).toEqual({ enabled: true });
  });
});
