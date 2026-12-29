import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PlatformIcon } from './PlatformIcon';

describe('PlatformIcon', () => {
  it.each(['mac', 'windows', 'linux', 'linux-arm'] as const)(
    'draws the %s logo, hidden from screen readers',
    (platform) => {
      const { container } = render(<PlatformIcon platform={platform} />);
      const svg = container.querySelector('svg');

      expect(svg).toHaveAttribute('aria-hidden', 'true');
      expect(svg).toHaveAttribute('data-platform', platform);
      expect(svg?.querySelector('path')?.getAttribute('d')).toMatch(/^M/);
    },
  );

  it('draws a different logo for each platform', () => {
    const mac = render(<PlatformIcon platform="mac" />)
      .container.querySelector('path')
      ?.getAttribute('d');
    const windows = render(<PlatformIcon platform="windows" />)
      .container.querySelector('path')
      ?.getAttribute('d');

    expect(mac).not.toBe(windows);
  });
});
