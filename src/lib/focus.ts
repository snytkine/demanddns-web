/**
 * Moves the keyboard focus to an element that is not a control, such as a heading or <main>, so a
 * screen reader reads it and the next Tab starts from there. `tabindex="-1"` makes it focusable from
 * code only: it does not become a stop of Tab. Scrolling is left to the caller.
 */
export function moveFocusTo(element: HTMLElement): void {
  if (!element.hasAttribute('tabindex')) element.setAttribute('tabindex', '-1');
  element.focus({ preventScroll: true });
}
