import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { RELEASES_DOWNLOAD_PREFIX, RELEASES_PAGE_URL } from '../config/site';
import { DownloadButtons } from './DownloadButtons';

/** Makes the release lookup succeed with the given assets. */
function stubRelease(assets: { name: string; size: number }[]) {
  const body = {
    tag_name: 'v1.0.1',
    assets: assets.map((a) => ({ ...a, browser_download_url: `${RELEASES_DOWNLOAD_PREFIX}v1.0.1/${a.name}` })),
  };
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: () => Promise.resolve(body) }));
}

describe('DownloadButtons', () => {
  it('links to the installers of the latest release with version, size and checksum', async () => {
    stubRelease([
      { name: 'DemandDNS_1.0.1_universal.dmg', size: 20 * 1024 * 1024 },
      { name: 'DemandDNS_1.0.1_universal.dmg.sha256', size: 90 },
      { name: 'DemandDNS_1.0.1_x64-setup.exe', size: 5 * 1024 * 1024 },
      { name: 'DemandDNS_1.0.1_amd64.deb', size: 15 * 1024 * 1024 },
      { name: 'DemandDNS_1.0.1_arm64.deb', size: 14 * 1024 * 1024 },
    ]);
    render(<DownloadButtons />);
    expect(screen.getByRole('link', { name: 'Download for macOS' })).toHaveAttribute('href', RELEASES_PAGE_URL);
    await vi.waitFor(() =>
      expect(screen.getByRole('link', { name: 'Download for macOS' })).toHaveAttribute(
        'href',
        `${RELEASES_DOWNLOAD_PREFIX}v1.0.1/DemandDNS_1.0.1_universal.dmg`,
      ),
    );
    expect(screen.getByRole('link', { name: 'Download for Windows' })).toHaveAttribute(
      'href',
      `${RELEASES_DOWNLOAD_PREFIX}v1.0.1/DemandDNS_1.0.1_x64-setup.exe`,
    );
    for (const [name, file] of [
      ['Download for Linux (Intel and AMD)', 'DemandDNS_1.0.1_amd64.deb'],
      ['Download for Linux (ARM)', 'DemandDNS_1.0.1_arm64.deb'],
    ] as const) {
      expect(screen.getByRole('link', { name })).toHaveAttribute('href', `${RELEASES_DOWNLOAD_PREFIX}v1.0.1/${file}`);
    }
    // The requirement and the version describe each button; the dots between them are not read.
    expect(screen.getByRole('link', { name: 'Download for Windows' })).toHaveAccessibleDescription(
      /^Windows 10 or later, 64-bit Version 1\.0\.1, 5\.0 MB/,
    );
    expect(screen.getByRole('link', { name: 'Download for macOS' })).toHaveAccessibleDescription(
      /^macOS, Apple Silicon and Intel Version 1\.0\.1, 20\.0 MB/,
    );
    expect(screen.getAllByRole('link', { name: 'SHA-256' })).toHaveLength(1);
  });

  it('keeps the releases page link for a platform that has no installer yet', async () => {
    stubRelease([{ name: 'DemandDNS_1.0.1_x64-setup.exe', size: 1024 }]);
    render(<DownloadButtons />);
    await screen.findByText(/Version 1\.0\.1/);
    const mac = screen.getByRole('link', { name: 'Download for macOS' });
    expect(mac).toHaveAttribute('href', RELEASES_PAGE_URL);
    expect(mac).toHaveAccessibleDescription('macOS, Apple Silicon and Intel');
  });

  it('falls back to the releases page and explains it when the lookup fails', async () => {
    render(<DownloadButtons showStatus />);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(await screen.findByRole('status')).toHaveTextContent(/Could not check for the latest version/);
    expect(screen.getByRole('link', { name: 'Download for Windows' })).toHaveAttribute('href', RELEASES_PAGE_URL);
  });

  it('stays quiet about a failed lookup unless asked to show it', async () => {
    render(<DownloadButtons />);
    await vi.waitFor(() => {
      expect(fetch).toHaveBeenCalled();
    });
    await Promise.resolve();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});

describe('DownloadButtons platform order', () => {
  it.each([
    ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 'Download for macOS'],
    ['Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 'Download for Windows'],
    ['Mozilla/5.0 (X11; Linux x86_64) Firefox/120.0', 'Download for Linux (Intel and AMD)'],
    ['Mozilla/5.0 (X11; Linux aarch64) Firefox/120.0', 'Download for Linux (ARM)'],
  ])('lists the visitor’s own platform first (%s)', (userAgent, first) => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent);
    render(<DownloadButtons />);
    const links = screen.getAllByRole('link');
    expect(links[0]).toHaveAccessibleName(first);
  });
});

describe('DownloadButtons look', () => {
  it('shows every button in the same blue, with the logo of its platform', () => {
    render(<DownloadButtons />);

    for (const [name, platform] of [
      ['Download for macOS', 'mac'],
      ['Download for Windows', 'windows'],
      ['Download for Linux (Intel and AMD)', 'linux'],
      ['Download for Linux (ARM)', 'linux-arm'],
    ] as const) {
      const link = screen.getByRole('link', { name });
      expect(link).toHaveClass('button--primary');
      expect(link.querySelector('svg')).toHaveAttribute('data-platform', platform);
    }
  });
});
