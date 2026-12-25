import { afterEach, describe, expect, it } from 'vitest';
import { githubWith, sampleReleases } from '../test/releases';
import { fetchReleaseData, readReleaseData, RELEASE_DATA_ID, serializeReleaseData } from './releaseData';

afterEach(() => {
  document.body.innerHTML = '';
});

describe('fetchReleaseData', () => {
  it('has the newest release and the notes', async () => {
    const data = await fetchReleaseData(githubWith(sampleReleases));

    expect(data?.latest.version).toBe('9.8.7');
    expect(data?.notes.map((release) => release.version)).toEqual(['9.8.7', '9.8.0']);
  });

  it('is nothing when GitHub cannot be reached', async () => {
    expect(await fetchReleaseData(() => Promise.reject(new Error('offline')))).toBeNull();
  });
});

describe('the data in a static page', () => {
  it('comes back as it was, and its text cannot end the script element', async () => {
    const data = await fetchReleaseData(githubWith(sampleReleases));
    if (!data) throw new Error('no data');
    const json = serializeReleaseData(data);
    document.body.innerHTML = `<script type="application/json" id="${RELEASE_DATA_ID}">${json}</script>`;

    expect(data.notes[1]?.body).toContain('</script>');
    expect(json).not.toContain('<');
    expect(document.querySelector('img')).toBeNull();
    expect(readReleaseData(document)).toEqual(data);
  });

  it('is nothing in a page without data', () => {
    expect(readReleaseData(document)).toBeNull();
  });
});
