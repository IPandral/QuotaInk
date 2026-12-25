import { useMemo, useState } from 'react';
import {
  Download,
  ExternalLink,
  Search,
  Tag,
  X,
} from 'lucide-react';
import { useRelease } from '../context/ReleaseContext';
import {
  REFERENCE_ITEMS,
  REPO_BLOB_BASE,
  type ReferenceItem,
} from '../data/quotaink';
import { formatReleaseDate, getSourceZipUrl } from '../lib/release';

type RefTab = 'all' | 'cli' | 'config' | 'protocol' | 'limitations' | 'roadmap';

const ROADMAP_ITEMS = [
  {
    status: 'Pending Verification',
    title: 'Live Subscription Verification for Claude Code & Gemini CLI Hooks',
    detail:
      'Both statusLine and AfterModel collectors are currently verified against sample hook payloads; live subscription/session confirmation is tracked in docs/providers/{claude,gemini}.md.',
  },
  {
    status: 'Pending Physical Test',
    title: 'Normal Enclosure Physical Fit Verification',
    detail:
      'Only the 22.2 mm Slim Snap-Fit build is physically confirmed today; physical print confirmation for the 27.2 mm Normal Snap-Fit shell remains open.',
  },
  {
    status: 'Engineering Backlog',
    title: 'Daylight Saving Automation & Expanded Provider Sources',
    detail:
      'Current firmware uses a static UTC_OFFSET in settings.py; automatic DST rules and additional developer/AI CLI collectors are natural next milestones.',
  },
];

export function ReferenceSection() {
  const { release } = useRelease();
  const [activeTab, setActiveTab] = useState<RefTab>('all');
  const [query, setQuery] = useState('');

  const formattedDate = formatReleaseDate(release.publishedAt);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return REFERENCE_ITEMS.filter((item: ReferenceItem) => {
      if (activeTab !== 'all' && activeTab !== 'roadmap' && item.tab !== activeTab) {
        return false;
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.kind.toLowerCase().includes(q) ||
        item.defaultOrValue.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.sourcePath.toLowerCase().includes(q)
      );
    });
  }, [activeTab, query]);

  return (
    <section id="reference" className="border-b border-obsidian-700/80 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Live GitHub Release Banner */}
        <div className="mb-12 flex flex-col justify-between gap-4 rounded-xl border border-signal-green/40 bg-obsidian-900 p-5 sm:flex-row sm:items-center sm:p-6">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-signal-green">
              <Tag className="h-3.5 w-3.5" />
              <span>
                {release.hasPublishedRelease
                  ? `LATEST GITHUB RELEASE · ${release.version}`
                  : 'LIVE RELEASE SYNC ACTIVE · TRACKING MAIN'}
              </span>
              {formattedDate && (
                <span className="text-epaper-300/80">· {formattedDate}</span>
              )}
            </div>
            <h3 className="mt-1.5 text-xl font-bold text-epaper-50">
              {release.name}
            </h3>
            <p className="mt-1 text-sm text-epaper-300">
              Publishing a GitHub Release automatically rebuilds this site and refreshes version badges via the GitHub Releases API (10-minute session cache).
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <a
              href={release.downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md bg-epaper-100 px-4 py-2 text-xs font-semibold text-obsidian-950 transition hover:bg-epaper-50"
            >
              <Download className="h-3.5 w-3.5" />
              <span>
                {release.hasPublishedRelease
                  ? `Download ${release.version}`
                  : 'Releases / Latest'}
              </span>
            </a>
            <a
              href={release.releaseUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md border border-obsidian-700 bg-obsidian-950 px-3.5 py-2 text-xs font-medium text-epaper-100 transition hover:border-obsidian-600"
            >
              <span>Release Notes</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href={release.allReleasesUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md border border-obsidian-700 bg-obsidian-950 px-3.5 py-2 text-xs font-medium text-epaper-200 transition hover:border-obsidian-600"
            >
              <span>All Releases</span>
            </a>
            {!release.hasPublishedRelease && (
              <a
                href={getSourceZipUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border border-obsidian-700 bg-obsidian-950 px-3.5 py-2 text-xs font-medium text-signal-green transition hover:border-signal-green/60"
              >
                <Download className="h-3.5 w-3.5" />
                <span>main.zip</span>
              </a>
            )}
          </div>
        </div>

        {/* Searchable Reference Heading */}
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-signal-green">
              Searchable Technical Reference
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-epaper-50 sm:text-4xl">
              CLI flags, config variables, protocol &amp; limitations
            </h2>
          </div>

          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-epaper-300/70" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter flags, pins, env vars, limits..."
              aria-label="Search reference documentation"
              className="w-full rounded-lg border border-obsidian-700 bg-obsidian-900 py-2 pl-9 pr-9 font-mono text-xs text-epaper-50 placeholder:text-epaper-300/50 focus:border-signal-green focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-epaper-300 hover:text-epaper-50"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Reference categories">
          {(
            [
              ['all', 'All Reference'],
              ['cli', 'CLI & Scripts'],
              ['config', 'Config & Env'],
              ['protocol', 'LAN & GPIO'],
              ['limitations', 'Limitations'],
              ['roadmap', 'Roadmap'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activeTab === id}
              onClick={() => setActiveTab(id)}
              className={`rounded-md border px-3 py-1.5 font-mono text-xs transition ${
                activeTab === id
                  ? 'border-epaper-100 bg-epaper-100 font-semibold text-obsidian-950'
                  : 'border-obsidian-700 bg-obsidian-900 text-epaper-300 hover:border-obsidian-600 hover:text-epaper-50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Roadmap View vs Reference Table */}
        {activeTab === 'roadmap' ? (
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {ROADMAP_ITEMS.map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-obsidian-700 bg-obsidian-900/90 p-5"
              >
                <span className="inline-block rounded bg-signal-amber/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-signal-amber">
                  {item.status}
                </span>
                <h3 className="mt-3 text-base font-bold text-epaper-50">{item.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-epaper-300">{item.detail}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-6 overflow-hidden rounded-xl border border-obsidian-700 bg-obsidian-900/90">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-obsidian-700 bg-obsidian-850 font-mono text-[11px] uppercase tracking-wider text-epaper-300/80">
                    <th className="px-4 py-3">Symbol / Parameter</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Default / Spec</th>
                    <th className="px-4 py-3">Behavior &amp; Source</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-obsidian-700/70">
                  {filteredItems.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-4 py-8 text-center font-mono text-epaper-300/70"
                      >
                        No reference entries match &quot;{query}&quot;.
                      </td>
                    </tr>
                  ) : (
                    filteredItems.map((item) => (
                      <tr key={item.id} className="align-top hover:bg-obsidian-850/60">
                        <td className="whitespace-nowrap px-4 py-3.5 font-mono font-semibold text-epaper-50">
                          {item.name}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 font-mono text-epaper-300">
                          {item.kind}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-signal-green">
                          {item.defaultOrValue}
                        </td>
                        <td className="px-4 py-3.5 leading-relaxed text-epaper-200">
                          <div>{item.description}</div>
                          <a
                            href={`${REPO_BLOB_BASE}/${item.sourcePath}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 inline-flex items-center gap-1 font-mono text-[11px] text-epaper-300/80 hover:text-signal-green"
                          >
                            <span>{item.sourcePath}</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <div className="border-t border-obsidian-700 bg-obsidian-950 px-4 py-2.5 font-mono text-[11px] text-epaper-300/75">
              Showing {filteredItems.length} of {REFERENCE_ITEMS.length} verified reference entries
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
