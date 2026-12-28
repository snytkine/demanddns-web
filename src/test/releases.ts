import { RELEASES_API_URL, RELEASES_DOWNLOAD_PREFIX, ALL_RELEASES_URL } from '../config/site';

const asset = (version: string, name: string, size: number) => ({
  name,
  size,
  browser_download_url: `${RELEASES_DOWNLOAD_PREFIX}v${version}/${name}`,
});

/** Releases as the GitHub API describes them, newest first, with a draft and a pre-release that never show. */
export const sampleReleases = [
  { tag_name: 'v9.9.0', draft: true, body: 'A secret draft' },
  { tag_name: 'v9.9.0-beta.1', prerelease: true, body: 'A pre-release' },
  {
    tag_name: 'v9.8.7',
    published_at: '2030-02-03T10:00:00Z',
    html_url: `${ALL_RELEASES_URL}/tag/v9.8.7`,
    body: '### Features\n\n- **zones:** a sample feature of the newest version',
    assets: [
      asset('9.8.7', 'DemandDNS_9.8.7_universal.dmg', 25_000_000),
      asset('9.8.7', 'DemandDNS_9.8.7_universal.dmg.sha256', 96),
      asset('9.8.7', 'DemandDNS_9.8.7_x64-setup.exe', 8_000_000),
      asset('9.8.7', 'DemandDNS_9.8.7_x64-setup.exe.sha256', 96),
      asset('9.8.7', 'DemandDNS_9.8.7_amd64.deb', 15_000_000),
      asset('9.8.7', 'DemandDNS_9.8.7_amd64.deb.sha256', 96),
      asset('9.8.7', 'DemandDNS_9.8.7_arm64.deb', 15_000_000),
      asset('9.8.7', 'DemandDNS_9.8.7_arm64.deb.sha256', 96),
    ],
  },
  {
    tag_name: 'v9.8.0',
    published_at: '2030-01-02T10:00:00Z',
    html_url: `${ALL_RELEASES_URL}/tag/v9.8.0`,
    body: 'An older version </script><img src=x onerror=alert(1)>',
    assets: [],
  },
];

/** Stands in for `fetch` with a GitHub that has these releases. */
export function githubWith(releases: typeof sampleReleases): typeof fetch {
  return (input) => {
    const latest = releases.find((release) => !release.draft && !release.prerelease);
    return Promise.resolve(Response.json(input === RELEASES_API_URL ? latest : releases));
  };
}
