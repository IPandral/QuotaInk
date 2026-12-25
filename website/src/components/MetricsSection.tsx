import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpDown,
  CheckCircle2,
  Download,
  ExternalLink,
  SlidersHorizontal,
} from 'lucide-react';
import {
  ENCLOSURE_VARIANTS,
  PROTOCOL_BUDGET_METRICS,
  REPO_BLOB_BASE,
  REPO_RAW_BASE,
  TIMING_METRICS,
  type ProtocolBudgetMetric,
  type TimingMetric,
} from '../data/quotaink';

type MetricView = 'protocol' | 'timings' | 'enclosures';

export function MetricsSection() {
  const [view, setView] = useState<MetricView>('protocol');
  const [protoCategory, setProtoCategory] = useState<string>('All');
  const [timingSubsystem, setTimingSubsystem] = useState<string>('All');
  const [sortDesc, setSortDesc] = useState<boolean>(true);

  const filteredProtocol = useMemo(() => {
    const items =
      protoCategory === 'All'
        ? PROTOCOL_BUDGET_METRICS
        : PROTOCOL_BUDGET_METRICS.filter((m) => m.category === protoCategory);
    return [...items].sort((a, b) =>
      sortDesc ? b.bytes - a.bytes : a.bytes - b.bytes
    );
  }, [protoCategory, sortDesc]);

  const filteredTimings = useMemo(() => {
    const items =
      timingSubsystem === 'All'
        ? TIMING_METRICS
        : TIMING_METRICS.filter((m) => m.subsystem === timingSubsystem);
    return [...items].sort((a, b) =>
      sortDesc ? b.seconds - a.seconds : a.seconds - b.seconds
    );
  }, [timingSubsystem, sortDesc]);

  const maxLogBytes = Math.log10(
    Math.max(...PROTOCOL_BUDGET_METRICS.map((m) => m.bytes), 10) + 1
  );
  const maxLogSeconds = Math.log10(
    Math.max(...TIMING_METRICS.map((m) => m.seconds), 10) + 1
  );

  const barPct = (value: number, maxLog: number) =>
    Math.max(8, Math.round((Math.log10(value + 1) / maxLog) * 100));

  return (
    <section id="metrics" className="border-b border-obsidian-700/80 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-signal-green">
              Transparent Engineering Budgets &amp; Trade-Offs
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-epaper-50 sm:text-4xl">
              Verified byte budgets, timing constants &amp; enclosure tolerances
            </h2>
            <p className="mt-3 text-base text-epaper-300">
              QuotaInk ships no synthetic marketing benchmarks. Every metric below is extracted directly from firmware constants, protocol frames, and CAD build files—including explicit memory and mechanical trade-offs.
            </p>
          </div>

          <div className="inline-flex flex-wrap rounded-lg border border-obsidian-700 bg-obsidian-900 p-1 font-mono text-xs">
            {(
              [
                ['protocol', 'Byte Budgets'],
                ['timings', 'Timing Cadence'],
                ['enclosures', 'Enclosures'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setView(id)}
                className={`rounded-md px-3 py-1.5 transition ${
                  view === id
                    ? 'bg-epaper-100 font-semibold text-obsidian-950'
                    : 'text-epaper-300 hover:text-epaper-50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Protocol & RAM Byte Budgets View */}
        {view === 'protocol' && (
          <div className="mt-8 rounded-xl border border-obsidian-700 bg-obsidian-900/90 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-obsidian-700 pb-4">
              <div className="flex flex-wrap items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-epaper-300" />
                {(['All', 'Wire Packet', 'RAM Buffer', 'Key & Footer'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setProtoCategory(cat)}
                    className={`rounded border px-2.5 py-1 font-mono text-xs transition ${
                      protoCategory === cat
                        ? 'border-signal-green/70 bg-signal-green/15 text-signal-green'
                        : 'border-obsidian-700 bg-obsidian-950 text-epaper-300 hover:text-epaper-50'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setSortDesc((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded border border-obsidian-700 bg-obsidian-950 px-2.5 py-1 font-mono text-xs text-epaper-200 hover:bg-obsidian-800"
              >
                <ArrowUpDown className="h-3.5 w-3.5" />
                <span>Bytes: {sortDesc ? 'High → Low' : 'Low → High'}</span>
              </button>
            </div>

            <div className="mt-5 space-y-4">
              {filteredProtocol.map((item: ProtocolBudgetMetric) => {
                const isTradeoff = item.id === 'gray4-buffer';
                return (
                  <div
                    key={item.id}
                    className="rounded-lg border border-obsidian-700/80 bg-obsidian-950/80 p-4"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-epaper-50">{item.name}</span>
                        <span className="rounded bg-obsidian-800 px-2 py-0.5 font-mono text-[11px] text-epaper-300">
                          {item.category}
                        </span>
                        <span className="font-mono text-[11px] text-epaper-300/70">
                          {item.direction}
                        </span>
                        {isTradeoff && (
                          <span className="inline-flex items-center gap-1 rounded bg-signal-amber/15 px-2 py-0.5 font-mono text-[11px] text-signal-amber">
                            <AlertTriangle className="h-3 w-3" />
                            Unused RAM Trade-Off
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 font-mono text-sm font-bold text-epaper-50">
                        <span>{item.bytes.toLocaleString()} B</span>
                        <a
                          href={`${REPO_BLOB_BASE}/${item.sourcePath}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-normal text-epaper-300 hover:text-signal-green"
                        >
                          {item.sourcePath}
                        </a>
                      </div>
                    </div>

                    <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-sm bg-obsidian-800">
                      <div
                        className={`h-full transition-all duration-300 ${
                          isTradeoff ? 'bg-signal-amber' : 'bg-epaper-100'
                        }`}
                        style={{ width: `${barPct(item.bytes, maxLogBytes)}%` }}
                      />
                    </div>

                    <p className="mt-2 text-xs text-epaper-300">{item.note}</p>
                  </div>
                );
              })}
            </div>
            <p className="mt-4 font-mono text-[11px] text-epaper-300/70">
              Bar widths use logarithmic scaling so 9 B headers and 9,472 B buffers remain directly comparable.
            </p>
          </div>
        )}

        {/* Timing & Watchdog Cadence View */}
        {view === 'timings' && (
          <div className="mt-8 rounded-xl border border-obsidian-700 bg-obsidian-900/90 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-obsidian-700 pb-4">
              <div className="flex flex-wrap items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-epaper-300" />
                {(
                  ['All', 'LAN & Transfer', 'Display & Poll', 'Watchdog', 'Network Sync'] as const
                ).map((sub) => (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => setTimingSubsystem(sub)}
                    className={`rounded border px-2.5 py-1 font-mono text-xs transition ${
                      timingSubsystem === sub
                        ? 'border-signal-green/70 bg-signal-green/15 text-signal-green'
                        : 'border-obsidian-700 bg-obsidian-950 text-epaper-300 hover:text-epaper-50'
                    }`}
                  >
                    {sub}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setSortDesc((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded border border-obsidian-700 bg-obsidian-950 px-2.5 py-1 font-mono text-xs text-epaper-200 hover:bg-obsidian-800"
              >
                <ArrowUpDown className="h-3.5 w-3.5" />
                <span>Duration: {sortDesc ? 'Longest → Shortest' : 'Shortest → Longest'}</span>
              </button>
            </div>

            <div className="mt-5 grid gap-3 md:grid-cols-2">
              {filteredTimings.map((item: TimingMetric) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-obsidian-700/80 bg-obsidian-950/80 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-semibold text-epaper-50">{item.name}</div>
                      <div className="mt-0.5 font-mono text-[11px] text-epaper-300/75">
                        {item.subsystem} ·{' '}
                        <a
                          href={`${REPO_BLOB_BASE}/${item.sourcePath}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline decoration-obsidian-600 hover:text-signal-green"
                        >
                          {item.sourcePath}
                        </a>
                      </div>
                    </div>
                    <span className="shrink-0 rounded bg-obsidian-800 px-2 py-0.5 font-mono text-xs font-bold text-signal-green">
                      {item.displayValue}
                    </span>
                  </div>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-sm bg-obsidian-800">
                    <div
                      className="h-full bg-signal-green/85 transition-all duration-300"
                      style={{ width: `${barPct(item.seconds, maxLogSeconds)}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-epaper-300">{item.note}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Enclosure Variants Comparison */}
        {view === 'enclosures' && (
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {ENCLOSURE_VARIANTS.map((variant) => (
              <div
                key={variant.id}
                className={`flex flex-col justify-between rounded-xl border p-5 ${
                  variant.recommended
                    ? 'border-signal-green/60 bg-obsidian-900'
                    : 'border-obsidian-700 bg-obsidian-900/85'
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-lg font-bold text-epaper-50">{variant.name}</h3>
                    <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
                      {variant.recommended && (
                        <span className="rounded bg-signal-green/15 px-2 py-0.5 font-semibold text-signal-green">
                          Recommended
                        </span>
                      )}
                      {variant.physicallyVerified ? (
                        <span className="inline-flex items-center gap-1 rounded bg-obsidian-800 px-2 py-0.5 text-epaper-100">
                          <CheckCircle2 className="h-3 w-3 text-signal-green" />
                          Physical Test Confirmed
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded bg-signal-amber/15 px-2 py-0.5 text-signal-amber">
                          <AlertTriangle className="h-3 w-3" />
                          Physical Test Pending
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="mt-1 font-mono text-xs text-epaper-300">{variant.closure}</p>

                  <div className="mt-4 grid grid-cols-3 gap-2 rounded-lg border border-obsidian-700/80 bg-obsidian-950 p-3 font-mono text-xs">
                    <div>
                      <div className="text-[10px] text-epaper-300/70">OVERALL</div>
                      <div className="mt-0.5 font-bold text-epaper-50">
                        {variant.overallDepthMm} mm
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-epaper-300/70">INTERNAL</div>
                      <div className="mt-0.5 font-bold text-epaper-50">
                        {variant.internalDepthMm} mm
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-epaper-300/70">RAIL CLR</div>
                      <div className="mt-0.5 font-bold text-epaper-50">
                        {variant.railClearanceMm} mm
                      </div>
                    </div>
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-epaper-300">
                    {variant.tradeoff}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 border-t border-obsidian-700/80 pt-3.5 font-mono text-xs">
                  <a
                    href={`${REPO_RAW_BASE}/${variant.zipPath}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded bg-epaper-100 px-3 py-1.5 font-semibold text-obsidian-950 transition hover:bg-epaper-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download ZIP</span>
                  </a>
                  <a
                    href={`${REPO_BLOB_BASE}/${variant.guidePath}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded border border-obsidian-700 bg-obsidian-950 px-3 py-1.5 text-epaper-200 transition hover:border-obsidian-600"
                  >
                    <span>Print Guide</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Honest Engineering Trade-offs & Reproducible Verification Disclosure */}
        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-signal-amber/35 bg-obsidian-900/90 p-5">
            <h3 className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-signal-amber">
              <AlertTriangle className="h-4 w-4" />
              Honest Trade-Offs Disclosed in Repo
            </h3>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-epaper-200">
              <li>
                • <strong className="text-epaper-50">Plaintext LAN transport:</strong> Frames are authenticated with HMAC-SHA256 (<code className="font-mono">pair.bin</code>), not TLS-encrypted. Use only on a trusted LAN.
              </li>
              <li>
                • <strong className="text-epaper-50">Driver RAM overhead:</strong> Upstream <code className="font-mono">epd_mono.py</code> allocates a 9,472 B 4-gray buffer unused by <code className="font-mono">main.py</code>.
              </li>
              <li>
                • <strong className="text-epaper-50">Fixed UTC offset &amp; Windows host:</strong> <code className="font-mono">UTC_OFFSET</code> does not auto-adjust for DST; host tooling requires Windows PowerShell 5.1 &amp; .NET Framework 4.x.
              </li>
              <li>
                • <strong className="text-epaper-50">Unverified paths flagged openly:</strong> Only Slim Snap-Fit has a confirmed physical print; Claude Code and Gemini CLI hooks are tested with sample events pending live subscription verification.
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-obsidian-700 bg-obsidian-900/90 p-5">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-epaper-200">
              Reproducible Hardware &amp; Verification Commands
            </h3>
            <p className="mt-2 text-xs text-epaper-300">
              Hardware target: <strong className="text-epaper-100">Raspberry Pi Pico 2 WH (RP2350)</strong> + <strong className="text-epaper-100">Waveshare Pico-ePaper-2.9 (SKU 19408, 296×128 mono)</strong> on 2.4 GHz Wi-Fi with Windows PowerShell 5.1.
            </p>
            <pre className="terminal-scroll mt-3 overflow-x-auto rounded-lg border border-obsidian-700 bg-obsidian-950 p-3 font-mono text-[11px] leading-relaxed text-epaper-100">
              <code>{`# Render local 296x128 preview PNG without sending
powershell.exe -NoProfile -File .\\windows\\Dashboard.ps1 -Provider Codex

# Confirm 7 files + 32-byte pair.bin on Pico flash
py -m mpremote connect COM3 fs ls

# Inspect latest LAN transfer & Pico reply
Get-Content "$env:LOCALAPPDATA\\EinkDisplay\\status.txt"`}</code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
