import { describe, expect, it, vi } from 'vitest';
import {
  ALL_RELEASES_URL,
  RELEASES_LATEST_URL,
} from '../data/quotaink';
import {
  fetchLatestRelease,
  formatReleaseDate,
  getBuildTimeRelease,
  GITHUB_LATEST_RELEASE_API,
  isValidRepoReleaseUrl,
  parseGitHubRelease,
  RELEASE_CACHE_TTL_MS,
  stripNewlines,
} from '../lib/release';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

describe('GitHub Release parser & sync', () => {
  it('strips CR/LF newlines and trims whitespace', () => {
    expect(stripNewlines('  v1.2.0\r\n')).toBe('v1.2.0');
    expect(stripNewlines('line1\nline2\r')).toBe('line1line2');
    expect(stripNewlines(undefined)).toBe('');
  });

  it('validates that release URLs belong strictly to IPandral/QuotaInk on github.com', () => {
    expect(
      isValidRepoReleaseUrl('https://github.com/IPandral/QuotaInk/releases/tag/v1.0.0')
    ).toBe(true);
    expect(
      isValidRepoReleaseUrl('https://github.com/ipandral/quotaink/releases/latest')
    ).toBe(true);

    // Reject spoofed hosts, other repos, non-HTTPS, and malformed URLs
    expect(
      isValidRepoReleaseUrl('https://github.com/otheruser/QuotaInk/releases/tag/v1.0.0')
    ).toBe(false);
    expect(
      isValidRepoReleaseUrl('https://github.com.evil.com/IPandral/QuotaInk/releases/latest')
    ).toBe(false);
    expect(
      isValidRepoReleaseUrl('http://github.com/IPandral/QuotaInk/releases/latest')
    ).toBe(false);
    expect(isValidRepoReleaseUrl('javascript:alert(1)')).toBe(false);
    expect(isValidRepoReleaseUrl('')).toBe(false);
  });

  it('reads build-time VITE_RELEASE_* env vars with safe fallback defaults', () => {
    const fallback = getBuildTimeRelease({});
    expect(fallback.version).toBe('main');
    expect(fallback.hasPublishedRelease).toBe(false);
    expect(fallback.downloadUrl).toBe(RELEASES_LATEST_URL);
    expect(fallback.allReleasesUrl).toBe(ALL_RELEASES_URL);
    expect(fallback.source).toBe('fallback');

    const built = getBuildTimeRelease({
      VITE_RELEASE_VERSION: 'v1.4.0\n',
      VITE_RELEASE_NAME: 'QuotaInk v1.4.0\r\n',
      VITE_RELEASE_DATE: '2026-12-20T00:00:00Z',
      VITE_RELEASE_URL: 'https://github.com/IPandral/QuotaInk/releases/tag/v1.4.0',
      VITE_DOWNLOAD_URL: 'https://github.com/IPandral/QuotaInk/releases/latest',
    });
    expect(built.version).toBe('v1.4.0');
    expect(built.name).toBe('QuotaInk v1.4.0');
    expect(built.hasPublishedRelease).toBe(true);
    expect(built.releaseUrl).toBe('https://github.com/IPandral/QuotaInk/releases/tag/v1.4.0');
    expect(built.source).toBe('build-env');

    // Spoofed build env URLs fall back safely
    const spoofed = getBuildTimeRelease({
      VITE_RELEASE_VERSION: 'v1.4.0',
      VITE_RELEASE_URL: 'https://evil.example/payload',
      VITE_DOWNLOAD_URL: 'https://evil.example/download',
    });
    expect(spoofed.releaseUrl).toBe(RELEASES_LATEST_URL);
    expect(spoofed.downloadUrl).toBe(RELEASES_LATEST_URL);
  });

  it('parses valid GitHub API release payloads and rejects drafts or mismatched URLs', () => {
    const parsed = parseGitHubRelease({
      tag_name: 'v2.0.0',
      name: 'QuotaInk 2.0',
      published_at: '2026-12-25T10:00:00Z',
      html_url: 'https://github.com/IPandral/QuotaInk/releases/tag/v2.0.0',
      draft: false,
    });
    expect(parsed).not.toBeNull();
    expect(parsed?.version).toBe('v2.0.0');
    expect(parsed?.name).toBe('QuotaInk 2.0');
    expect(parsed?.downloadUrl).toBe(RELEASES_LATEST_URL);
    expect(parsed?.source).toBe('github-api');

    // Draft rejected
    expect(
      parseGitHubRelease({
        tag_name: 'v2.0.1',
        html_url: 'https://github.com/IPandral/QuotaInk/releases/tag/v2.0.1',
        draft: true,
      })
    ).toBeNull();

    // Wrong repo rejected
    expect(
      parseGitHubRelease({
        tag_name: 'v2.0.1',
        html_url: 'https://github.com/attacker/QuotaInk/releases/tag/v2.0.1',
      })
    ).toBeNull();
  });

  it('caches GitHub API fetches in sessionStorage for 10 minutes and fails silently on 404/errors', async () => {
    const storage = createMemoryStorage();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        tag_name: 'v1.1.0',
        name: 'Release 1.1.0',
        published_at: '2026-12-22T00:00:00Z',
        html_url: 'https://github.com/IPandral/QuotaInk/releases/tag/v1.1.0',
      }),
    });

    const t0 = 1_700_000_000_000;
    const first = await fetchLatestRelease({
      fetchImpl: fetchMock as unknown as typeof fetch,
      storage,
      nowMs: t0,
    });
    expect(first?.version).toBe('v1.1.0');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(GITHUB_LATEST_RELEASE_API, expect.any(Object));

    // Cache hit within 10 minutes
    const second = await fetchLatestRelease({
      fetchImpl: fetchMock as unknown as typeof fetch,
      storage,
      nowMs: t0 + RELEASE_CACHE_TTL_MS - 1_000,
    });
    expect(second?.version).toBe('v1.1.0');
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // Cache expired after 10 minutes
    await fetchLatestRelease({
      fetchImpl: fetchMock as unknown as typeof fetch,
      storage,
      nowMs: t0 + RELEASE_CACHE_TTL_MS + 1_000,
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);

    // 404 fail-silent
    const storage404 = createMemoryStorage();
    const fetch404 = vi.fn().mockResolvedValue({ ok: false, status: 404 });
    const missing = await fetchLatestRelease({
      fetchImpl: fetch404 as unknown as typeof fetch,
      storage: storage404,
      nowMs: t0,
    });
    expect(missing).toBeNull();

    // Network error fail-silent
    const storageErr = createMemoryStorage();
    const fetchErr = vi.fn().mockRejectedValue(new Error('offline'));
    const failed = await fetchLatestRelease({
      fetchImpl: fetchErr as unknown as typeof fetch,
      storage: storageErr,
      nowMs: t0,
    });
    expect(failed).toBeNull();
  });

  it('formats valid ISO release dates and ignores invalid ones', () => {
    expect(formatReleaseDate('2026-12-25T10:00:00Z')).toBe('Dec 25, 2026');
    expect(formatReleaseDate('not-a-date')).toBeNull();
    expect(formatReleaseDate(null)).toBeNull();
  });
});
