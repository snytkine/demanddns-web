import axe, { type Result, type RunOptions } from 'axe-core';
import { expect } from 'vitest';

interface CheckOptions {
  /**
   * The element is the whole page, with its header, navigation, <main> and footer. Only then is content outside a
   * landmark a problem: a component rendered on its own has none around it.
   */
  readonly wholeWindow?: boolean;
}

/** The axe options for a check. */
export function axeOptions({ wholeWindow = false }: CheckOptions = {}): RunOptions {
  return {
    rules: {
      // jsdom does no layout or painting, so contrast cannot be measured here; `styles/contrast.test.ts` checks the colors.
      'color-contrast': { enabled: false },
      region: { enabled: wholeWindow },
    },
  };
}

/** One paragraph per failing element: the rule, what is wrong and where. */
export function describeViolations(violations: readonly Result[]): string {
  return violations
    .flatMap((violation) =>
      violation.nodes.map(
        (node) => `${violation.id}: ${violation.help}\n  at ${node.target.join(' ')}\n  ${node.html}`,
      ),
    )
    .join('\n\n');
}

/** Fails the test with a readable list when axe finds accessibility problems in the rendered element. */
export async function expectNoA11yViolations(container: Element, options: CheckOptions = {}): Promise<void> {
  const results = await axe.run(container, axeOptions(options));
  if (results.violations.length > 0) {
    expect.fail(`Accessibility problems:\n\n${describeViolations(results.violations)}`);
  }
}
