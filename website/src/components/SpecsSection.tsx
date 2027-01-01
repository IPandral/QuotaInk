import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Download,
  ExternalLink,
  FileCode2,
  Search,
  Tag,
  X,
} from 'lucide-react';
import { useRelease } from '../context/ReleaseContext';
import {
  ARCHITECTURE_NODES,
  PROTOCOL_BUDGET_METRICS,
  REFERENCE_ITEMS,
  REPO_BLOB_BASE,
  TIMING_METRICS,
  type ArchitectureNode,
  type ReferenceItem,
} from '../data/quotaink';
import { formatReleaseDate } from '../lib/release';

type SpecsTab = 'architecture' | 'budgets' | 'reference';

interface SvgNodePos {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  accent: string;
}

const NODE_LAYOUT: SvgNodePos[] = [
  { id: 'collectors', x: 24, y: 48, w: 224, h: 78, accent: '#38bdf8' },
  { id: 'tray-renderer', x: 24, y: 164, w: 224, h: 86, accent: '#eceae1' },
  { id: 'watchdog', x: 24, y: 288, w: 224, h: 74, accent: '#f59e0b' },
  { id: 'lan-bridge', x: 312, y: 164, w: 212, h: 86, accent: '#34d399' },
  { id: 'pico-firmware', x: 588, y: 84, w: 228, h: 92, accent: '#eceae1' },
  { id: 'epaper-hardware', x: 588, y: 228, w: 228, h: 92, accent: '#34d399' },
];

const LAYER_LABELS: Record<ArchitectureNode['layer'], string> = {
  windows: 'Windows Host',
  network: 'LAN (:48296)',
  pico: 'Pico 2 W',
  hardware: 'Panel & Case',
};

export function SpecsSection() {
  const { release } = useRelease();
  const [activeTab, setActiveTab] = useState<SpecsTab>('architecture');
  const [selectedId, setSelectedId] = useState<string>('lan-bridge');
  const [query, setQuery] = useState('');

  const selectedNode =
    ARCHITECTURE_NODES.find((node) => node.id === selectedId) ?? ARCHITECTURE_NODES[0];

  const maxLogBytes = Math.log10(
    Math.max(...PROTOCOL_BUDGET_METRICS.map((m) => m.bytes), 10) + 1
  );
  const maxLogSeconds = Math.log10(
    Math.max(...TIMING_METRICS.map((m) => m.seconds), 10) + 1
  );
  const barPct = (value: number, maxLog: number) =>
    Math.max(10, Math.round((Math.log10(value + 1) / maxLog) * 100));

  const filteredRef = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return REFERENCE_ITEMS;
    return REFERENCE_ITEMS.filter(
      (item: ReferenceItem) =>
        item.name.toLowerCase().includes(q) ||
        item.kind.toLowerCase().includes(q) ||
        item.defaultOrValue.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
    );
  }, [query]);

  const formattedDate = formatReleaseDate(release.publishedAt);

  return (
    <section id="specs" className="scroll-mt-16 border-b border-white/[0.07] py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-signal-green">
              Technical Specs
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-epaper-50 sm:text-4xl">
              Under the hood
            </h2>
          </div>

          <div
            className="inline-flex self-start rounded-full border border-white/10 bg-obsidian-900 p-1 font-mono text-xs"
            role="tablist"
            aria-label="Technical details"
          >
            {(
              [
                ['architecture', 'Signal Flow'],
                ['budgets', 'Budgets & Timings'],
                ['reference', 'CLI & Reference'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={activeTab === id}
                onClick={() => setActiveTab(id)}
                className={`rounded-full px-3.5 py-1.5 transition ${
                  activeTab === id
                    ? 'bg-epaper-100 font-semibold text-obsidian-950'
                    : 'text-epaper-300 hover:text-epaper-50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab 1: Interactive Signal Flow SVG */}
        {activeTab === 'architecture' && (
          <div className="mt-8 grid gap-5 lg:grid-cols-12">
            <div className="overflow-hidden rounded-3xl border border-white/10 bg-obsidian-900/75 p-4 sm:p-5 lg:col-span-8">
              <div className="mb-2 flex items-center justify-between font-mono text-[11px] text-epaper-300/70">
                <span>CLICK ANY NODE TO INSPECT</span>
                <span>UDP/TCP :48296 · SPI 4 MHZ</span>
              </div>
              <div className="overflow-x-auto">
                <svg
                  viewBox="0 0 840 390"
                  className="h-auto w-full min-w-[600px]"
                  role="img"
                  aria-label="QuotaInk end-to-end system architecture diagram"
                >
                  <defs>
                    <marker
                      id="arrow-epaper"
                      viewBox="0 0 10 10"
                      refX="8"
                      refY="5"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto-start-reverse"
                    >
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#c2beb0" />
                    </marker>
                    <marker
                      id="arrow-green"
                      viewBox="0 0 10 10"
                      refX="8"
                      refY="5"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto-start-reverse"
                    >
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#34d399" />
                    </marker>
                  </defs>

                  <rect x="10" y="14" width="254" height="364" rx="12" fill="#0d0f13" stroke="#232833" strokeDasharray="4 4" />
                  <text x="24" y="34" fill="#9ca3af" fontSize="10" fontFamily="JetBrains Mono, monospace" fontWeight="600">
                    WINDOWS HOST
                  </text>

                  <rect x="298" y="128" width="240" height="156" rx="12" fill="#0d0f13" stroke="#232833" strokeDasharray="4 4" />
                  <text x="312" y="148" fill="#34d399" fontSize="10" fontFamily="JetBrains Mono, monospace" fontWeight="600">
                    LAN (2.4 GHZ WI-FI)
                  </text>

                  <rect x="574" y="44" width="256" height="306" rx="12" fill="#0d0f13" stroke="#232833" strokeDasharray="4 4" />
                  <text x="588" y="66" fill="#eceae1" fontSize="10" fontFamily="JetBrains Mono, monospace" fontWeight="600">
                    PICO 2 WH + EPAPER
                  </text>

                  <line x1="136" y1="126" x2="136" y2="160" stroke="#c2beb0" strokeWidth="2" markerEnd="url(#arrow-epaper)" />
                  <line x1="136" y1="288" x2="136" y2="254" stroke="#f59e0b" strokeWidth="1.75" strokeDasharray="3 3" markerEnd="url(#arrow-epaper)" />
                  <line x1="248" y1="207" x2="308" y2="207" stroke="#34d399" strokeWidth="2" markerEnd="url(#arrow-green)" />
                  <path d="M 524 207 C 556 207, 552 130, 584 130" fill="none" stroke="#34d399" strokeWidth="2" markerEnd="url(#arrow-green)" />
                  <line x1="702" y1="176" x2="702" y2="224" stroke="#eceae1" strokeWidth="2" markerEnd="url(#arrow-epaper)" />
                  <text x="256" y="198" fill="#34d399" fontSize="9" fontFamily="JetBrains Mono, monospace">4,745 B</text>
                  <text x="527" y="156" fill="#34d399" fontSize="9" fontFamily="JetBrains Mono, monospace">4,777 B</text>
                  <text x="712" y="204" fill="#eceae1" fontSize="9" fontFamily="JetBrains Mono, monospace">SPI 4 MHz</text>

                  {NODE_LAYOUT.map((pos) => {
                    const node = ARCHITECTURE_NODES.find((n) => n.id === pos.id);
                    if (!node) return null;
                    const active = node.id === selectedId;
                    return (
                      <g
                        key={node.id}
                        role="button"
                        tabIndex={0}
                        aria-pressed={active}
                        aria-label={`Inspect ${node.label}`}
                        onClick={() => setSelectedId(node.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedId(node.id);
                          }
                        }}
                        className="cursor-pointer outline-none"
                      >
                        <rect
                          x={pos.x}
                          y={pos.y}
                          width={pos.w}
                          height={pos.h}
                          rx="9"
                          fill={active ? '#171b22' : '#12151b'}
                          stroke={active ? pos.accent : '#323948'}
                          strokeWidth={active ? 2 : 1.25}
                        />
                        <circle cx={pos.x + 16} cy={pos.y + 24} r="3.5" fill={pos.accent} />
                        <text x={pos.x + 27} y={pos.y + 28} fill="#f7f6f1" fontSize="13" fontFamily="Space Grotesk, sans-serif" fontWeight="700">
                          {node.label}
                        </text>
                        <text x={pos.x + 16} y={pos.y + 50} fill="#c2beb0" fontSize="10.5" fontFamily="JetBrains Mono, monospace">
                          {node.subtitle}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>

            <aside className="flex flex-col justify-between rounded-3xl border border-white/10 bg-obsidian-900/75 p-5 sm:p-6 lg:col-span-4">
              <div>
                <span className="inline-block rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[11px] text-signal-green">
                  {LAYER_LABELS[selectedNode.layer]}
                </span>
                <h3 className="mt-3 text-lg font-bold text-epaper-50">{selectedNode.label}</h3>
                <ul className="mt-4 space-y-2 text-xs leading-relaxed text-epaper-200">
                  {selectedNode.specs.slice(0, 5).map((spec) => (
                    <li key={spec} className="flex gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-signal-green" />
                      <span>{spec}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 flex flex-wrap gap-1.5 border-t border-white/[0.08] pt-4">
                {selectedNode.files.map((file) => (
                  <a
                    key={file.path}
                    href={`${REPO_BLOB_BASE}/${file.path}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-obsidian-950 px-2.5 py-1 font-mono text-[11px] text-epaper-200 transition hover:border-signal-green/50 hover:text-signal-green"
                  >
                    <FileCode2 className="h-3 w-3" />
                    <span>{file.label.split('/').pop()}</span>
                  </a>
                ))}
              </div>
            </aside>
          </div>
        )}

        {/* Tab 2: Compact Byte Budgets & Timings */}
        {activeTab === 'budgets' && (
          <div className="mt-8 space-y-5">
            <div className="grid gap-5 lg:grid-cols-2">
              <div className="rounded-3xl border border-white/10 bg-obsidian-900/75 p-5 sm:p-6">
                <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-epaper-200">
                  Wire &amp; RAM Byte Budgets
                </h3>
                <div className="mt-4 space-y-3">
                  {PROTOCOL_BUDGET_METRICS.map((item) => {
                    const isTradeoff = item.id === 'gray4-buffer';
                    return (
                      <div key={item.id} className="space-y-1">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-medium text-epaper-100">{item.name}</span>
                          <span className="font-mono font-bold text-epaper-50">
                            {item.bytes.toLocaleString()} B
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                          <div
                            className={`h-full rounded-full ${
                              isTradeoff ? 'bg-signal-amber' : 'bg-epaper-100'
                            }`}
                            style={{ width: `${barPct(item.bytes, maxLogBytes)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-3xl border border-white/10 bg-obsidian-900/75 p-5 sm:p-6">
                <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-epaper-200">
                  Timing &amp; Watchdog Cadence
                </h3>
                <div className="mt-4 space-y-3">
                  {TIMING_METRICS.map((item) => (
                    <div key={item.id} className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-epaper-100">{item.name}</span>
                        <span className="font-mono font-bold text-signal-green">
                          {item.displayValue}
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                        <div
                          className="h-full rounded-full bg-signal-green/80"
                          style={{ width: `${barPct(item.seconds, maxLogSeconds)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-signal-amber/30 bg-signal-amber/[0.05] px-5 py-3.5 text-xs text-epaper-200">
              <AlertTriangle className="h-4 w-4 shrink-0 text-signal-amber" />
              <span>
                <strong className="text-epaper-50">Disclosed trade-offs:</strong> Plaintext HMAC LAN (trusted network only) · fixed{' '}
                <code className="font-mono">UTC_OFFSET</code> (manual DST) · upstream driver allocates 9,472 B unused 4-gray RAM.
              </span>
            </div>
          </div>
        )}

        {/* Tab 3: Searchable Reference + Live Release Strip */}
        {activeTab === 'reference' && (
          <div className="mt-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-signal-green/30 bg-obsidian-900/80 px-5 py-3.5">
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                <Tag className="h-3.5 w-3.5 text-signal-green" />
                <span className="font-semibold text-epaper-50">{release.version}</span>
                {formattedDate && <span className="text-epaper-300/75">· {formattedDate}</span>}
              </div>
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                <a
                  href={release.downloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-epaper-100 px-3 py-1 font-semibold text-obsidian-950"
                >
                  <Download className="h-3 w-3" />
                  <span>Download</span>
                </a>
                <a
                  href={release.allReleasesUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-epaper-300 hover:text-epaper-50"
                >
                  <span>All Releases</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>

            <div className="overflow-hidden rounded-3xl border border-white/10 bg-obsidian-900/75">
              <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] px-4 py-3">
                <div className="relative w-full max-w-xs">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-epaper-300/60" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Filter flags, env vars, pins..."
                    aria-label="Filter reference"
                    className="w-full rounded-full border border-white/10 bg-obsidian-950 py-1.5 pl-8 pr-8 font-mono text-xs text-epaper-50 placeholder:text-epaper-300/45 focus:border-signal-green focus:outline-none"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label="Clear filter"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-epaper-300 hover:text-epaper-50"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>
                <span className="font-mono text-[11px] text-epaper-300/70">
                  {filteredRef.length} entries
                </span>
              </div>

              <div className="terminal-scroll max-h-80 overflow-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="sticky top-0 bg-obsidian-900 font-mono text-[11px] text-epaper-300/70">
                    <tr className="border-b border-white/[0.07]">
                      <th className="px-4 py-2.5">Symbol</th>
                      <th className="px-4 py-2.5">Default / Spec</th>
                      <th className="px-4 py-2.5">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05]">
                    {filteredRef.map((item) => (
                      <tr key={item.id} className="align-top hover:bg-white/[0.02]">
                        <td className="whitespace-nowrap px-4 py-2.5 font-mono font-semibold text-epaper-50">
                          {item.name}
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5 font-mono text-signal-green">
                          {item.defaultOrValue}
                        </td>
                        <td className="px-4 py-2.5 text-epaper-300">
                          {item.description}{' '}
                          <a
                            href={`${REPO_BLOB_BASE}/${item.sourcePath}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-mono text-[11px] text-epaper-200 underline decoration-white/20 hover:text-signal-green"
                          >
                            {item.sourcePath}
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
