import { describe, expect, it } from 'vitest';
import { moveFocusTo } from './focus';

describe('moveFocusTo', () => {
  it('makes a heading focusable from code only, and focuses it', () => {
    const heading = document.createElement('h1');
    document.body.append(heading);

    moveFocusTo(heading);

    expect(heading).toHaveAttribute('tabindex', '-1');
    expect(heading).toHaveFocus();
    heading.remove();
  });

  it('keeps the tab order of an element that already has one', () => {
    const button = document.createElement('button');
    button.tabIndex = 0;
    document.body.append(button);

    moveFocusTo(button);

    expect(button).toHaveAttribute('tabindex', '0');
    expect(button).toHaveFocus();
    button.remove();
  });
});
