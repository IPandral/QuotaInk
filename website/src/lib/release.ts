import {
  ALL_RELEASES_URL,
  RELEASES_LATEST_URL,
  REPO_OWNER,
  REPO_NAME,
  REPO_URL,
} from '../data/quotaink';

export interface ReleaseInfo {
  version: string;
  name: string;
  publishedAt: string | null;
  releaseUrl: string;
  downloadUrl: string;
  allReleasesUrl: string;
  hasPublishedRelease: boolean;
  source: 'build-env' | 'github-api' | 'fallback';
}

export interface GitHubReleaseApiResponse {
  tag_name?: unknown;
  name?: unknown;
  published_at?: unknown;
  html_url?: unknown;
  draft?: unknown;
  prerelease?: unknown;
}

const SESSION_CACHE_KEY = 'quotaink_latest_release_v1';
export const RELEASE_CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes
export const GITHUB_LATEST_RELEASE_API = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/releases/latest`;

export function stripNewlines(value: string | undefined): string {
  return (value ?? '').replace(/[\r\n]+/g, '').trim();
}

export function isValidRepoReleaseUrl(url: string): boolean {
  const cleaned = stripNewlines(url);
  if (!cleaned) return false;
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol !== 'https:') return false;
    if (parsed.hostname.toLowerCase() !== 'github.com') return false;
    const expectedPrefix = `/${REPO_OWNER.toLowerCase()}/${REPO_NAME.toLowerCase()}/`;
    return parsed.pathname.toLowerCase().startsWith(expectedPrefix);
  } catch {
    return false;
  }
}

export function getBuildTimeRelease(
  env: Record<string, string | undefined> = import.meta.env as Record<string, string | undefined>
): ReleaseInfo {
  const version = stripNewlines(env.VITE_RELEASE_VERSION);
  const name = stripNewlines(env.VITE_RELEASE_NAME);
  const publishedAt = stripNewlines(env.VITE_RELEASE_DATE) || null;
  const rawReleaseUrl = stripNewlines(env.VITE_RELEASE_URL);
  const rawDownloadUrl = stripNewlines(env.VITE_DOWNLOAD_URL);

  const validReleaseUrl = isValidRepoReleaseUrl(rawReleaseUrl)
    ? rawReleaseUrl
    : RELEASES_LATEST_URL;
  const validDownloadUrl = isValidRepoReleaseUrl(rawDownloadUrl)
    ? rawDownloadUrl
    : RELEASES_LATEST_URL;

  const hasVersion = Boolean(version && version.toLowerCase() !== 'main');

  return {
    version: hasVersion ? version : 'main',
    name: name || (hasVersion ? `QuotaInk ${version}` : 'QuotaInk (main branch)'),
    publishedAt,
    releaseUrl: hasVersion ? validReleaseUrl : ALL_RELEASES_URL,
    downloadUrl: validDownloadUrl,
    allReleasesUrl: ALL_RELEASES_URL,
    hasPublishedRelease: hasVersion,
    source: hasVersion ? 'build-env' : 'fallback',
  };
}

export function parseGitHubRelease(payload: GitHubReleaseApiResponse): ReleaseInfo | null {
  if (!payload || typeof payload !== 'object') return null;
  if (payload.draft === true) return null;

  const tagName = typeof payload.tag_name === 'string' ? stripNewlines(payload.tag_name) : '';
  const htmlUrl = typeof payload.html_url === 'string' ? stripNewlines(payload.html_url) : '';

  if (!tagName || !isValidRepoReleaseUrl(htmlUrl)) {
    return null;
  }

  const releaseName =
    typeof payload.name === 'string' && stripNewlines(payload.name)
      ? stripNewlines(payload.name)
      : `QuotaInk ${tagName}`;
  const publishedAt =
    typeof payload.published_at === 'string' && stripNewlines(payload.published_at)
      ? stripNewlines(payload.published_at)
      : null;

  return {
    version: tagName,
    name: releaseName,
    publishedAt,
    releaseUrl: htmlUrl,
    downloadUrl: RELEASES_LATEST_URL,
    allReleasesUrl: ALL_RELEASES_URL,
    hasPublishedRelease: true,
    source: 'github-api',
  };
}

interface CachedReleasePayload {
  fetchedAt: number;
  release: ReleaseInfo | null;
}

export function readCachedRelease(
  storage: Storage | undefined,
  nowMs: number = Date.now()
): { hit: boolean; release: ReleaseInfo | null } {
  if (!storage) return { hit: false, release: null };
  try {
    const raw = storage.getItem(SESSION_CACHE_KEY);
    if (!raw) return { hit: false, release: null };
    const parsed = JSON.parse(raw) as CachedReleasePayload;
    if (
      typeof parsed?.fetchedAt !== 'number' ||
      nowMs - parsed.fetchedAt > RELEASE_CACHE_TTL_MS
    ) {
      return { hit: false, release: null };
    }
    if (parsed.release && !isValidRepoReleaseUrl(parsed.release.releaseUrl)) {
      return { hit: false, release: null };
    }
    return { hit: true, release: parsed.release ?? null };
  } catch {
    return { hit: false, release: null };
  }
}

export function writeCachedRelease(
  storage: Storage | undefined,
  release: ReleaseInfo | null,
  nowMs: number = Date.now()
): void {
  if (!storage) return;
  try {
    const payload: CachedReleasePayload = { fetchedAt: nowMs, release };
    storage.setItem(SESSION_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export async function fetchLatestRelease(
  options?: {
    fetchImpl?: typeof fetch;
    storage?: Storage;
    nowMs?: number;
  }
): Promise<ReleaseInfo | null> {
  const storage =
    options?.storage ?? (typeof window !== 'undefined' ? window.sessionStorage : undefined);
  const nowMs = options?.nowMs ?? Date.now();
  const cached = readCachedRelease(storage, nowMs);
  if (cached.hit) {
    return cached.release;
  }

  const fetchFn = options?.fetchImpl ?? (typeof fetch !== 'undefined' ? fetch : undefined);
  if (!fetchFn) return null;

  try {
    const response = await fetchFn(GITHUB_LATEST_RELEASE_API, {
      headers: {
        Accept: 'application/vnd.github+json',
      },
    });
    if (!response.ok) {
      // Cache 404/non-OK briefly so we do not hammer GitHub API when no release exists yet
      writeCachedRelease(storage, null, nowMs);
      return null;
    }
    const json = (await response.json()) as GitHubReleaseApiResponse;
    const parsed = parseGitHubRelease(json);
    writeCachedRelease(storage, parsed, nowMs);
    return parsed;
  } catch {
    return null;
  }
}

export function formatReleaseDate(isoDate: string | null): string | null {
  if (!isoDate) return null;
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export function getSourceZipUrl(): string {
  return `${REPO_URL}/archive/refs/heads/main.zip`;
}
