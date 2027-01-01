import { useEffect, useRef, useState } from 'react';
import {
  CloudOff,
  Radio,
  RefreshCw,
  RotateCw,
  ShieldAlert,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { PROVIDERS, type ProviderId } from '../data/quotaink';
import {
  BITMAP_BYTES,
  createInitialSimulatorState,
  executeSimulatorCommand,
  FOOTER_BYTES,
  MAX_PARTIAL_BEFORE_FULL,
  OFFLINE_FALLBACK_SECONDS,
  PAYLOAD_BYTES,
  SIGNED_TCP_BYTES,
  SIMULATOR_PRESETS,
  type CaseProfile,
  type SimulatorState,
} from '../lib/simulator';
import { EinkCanvas } from './EinkCanvas';

export function SimulatorSection() {
  const [state, setState] = useState<SimulatorState>(() => createInitialSimulatorState());
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([
    'Dashboard.ps1 -Provider Codex -Send',
    'discover',
  ]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const logContainerRef = useRef<HTMLDivElement | null>(null);
  const hasInteractedRef = useRef(false);

  // Scroll ONLY inside the terminal container, NEVER scroll the outer page window.
  useEffect(() => {
    if (!hasInteractedRef.current) return;
    const container = logContainerRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [state.logs]);

  const runCommand = (cmd: string) => {
    const trimmed = cmd.trim();
    if (!trimmed) return;
    hasInteractedRef.current = true;
    setState((prev) => executeSimulatorCommand(prev, trimmed));
    setHistory((prev) => [trimmed, ...prev.filter((item) => item !== trimmed)].slice(0, 25));
    setHistoryIndex(-1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    runCommand(input);
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const nextIdx = Math.min(historyIndex + 1, history.length - 1);
      setHistoryIndex(nextIdx);
      setInput(history[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex <= 0) {
        setHistoryIndex(-1);
        setInput('');
      } else {
        const nextIdx = historyIndex - 1;
        setHistoryIndex(nextIdx);
        setInput(history[nextIdx]);
      }
    }
  };

  const selectProvider = (provider: ProviderId) => {
    runCommand(`Dashboard.ps1 -Provider ${provider} -Send`);
  };

  const setCaseProfile = (profile: CaseProfile) => {
    setState((prev) => ({ ...prev, caseProfile: profile }));
  };

  return (
    <section id="simulator" className="border-b border-obsidian-700/80 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-signal-green">
              Interactive Hardware &amp; Protocol Simulator
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-epaper-50 sm:text-4xl">
              Test the 296×128 e-ink panel &amp; LAN pipeline in your browser
            </h2>
            <p className="mt-3 text-base text-epaper-300">
              Switch providers, trigger identical-frame <code className="font-mono text-epaper-100">SKIP</code> and 5:1 anti-ghosting full refreshes, test <code className="font-mono text-epaper-100">offline.py</code> weather fallback, or type PowerShell and protocol commands with keyboard history.
            </p>
          </div>

          {/* Case & Display Quick Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-md border border-obsidian-700 bg-obsidian-900 p-0.5 font-mono text-xs">
              <button
                type="button"
                onClick={() => setCaseProfile('slim')}
                className={`rounded px-2.5 py-1 transition ${
                  state.caseProfile === 'slim'
                    ? 'bg-epaper-100 font-semibold text-obsidian-950'
                    : 'text-epaper-300 hover:text-epaper-50'
                }`}
              >
                Slim (22.2mm)
              </button>
              <button
                type="button"
                onClick={() => setCaseProfile('normal')}
                className={`rounded px-2.5 py-1 transition ${
                  state.caseProfile === 'normal'
                    ? 'bg-epaper-100 font-semibold text-obsidian-950'
                    : 'text-epaper-300 hover:text-epaper-50'
                }`}
              >
                Normal (27.2mm)
              </button>
            </div>
            <button
              type="button"
              onClick={() => runCommand('rotate')}
              className="inline-flex items-center gap-1.5 rounded-md border border-obsidian-700 bg-obsidian-900 px-3 py-1.5 font-mono text-xs text-epaper-200 transition hover:border-obsidian-600 hover:bg-obsidian-800"
            >
              <RotateCw className="h-3.5 w-3.5" />
              <span>Rotate 180°</span>
            </button>
            <button
              type="button"
              onClick={() => runCommand(state.offlineMode ? 'push' : 'offline')}
              className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 font-mono text-xs transition ${
                state.offlineMode
                  ? 'border-signal-amber/60 bg-signal-amber/15 text-signal-amber'
                  : 'border-obsidian-700 bg-obsidian-900 text-epaper-200 hover:bg-obsidian-800'
              }`}
            >
              <CloudOff className="h-3.5 w-3.5" />
              <span>{state.offlineMode ? 'Resume PC' : 'Offline (>90s)'}</span>
            </button>
            <button
              type="button"
              onClick={() => runCommand('push')}
              className="inline-flex items-center gap-1.5 rounded-md bg-epaper-100 px-3 py-1.5 font-mono text-xs font-semibold text-obsidian-950 transition hover:bg-epaper-50"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Push Frame</span>
            </button>
          </div>
        </div>

        {/* Provider Tabs */}
        <div className="mt-8 flex flex-wrap gap-2">
          {PROVIDERS.map((p) => {
            const active = !state.offlineMode && state.provider === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => selectProvider(p.id)}
                className={`rounded-md border px-3 py-1.5 font-mono text-xs transition ${
                  active
                    ? 'border-epaper-100 bg-epaper-100 font-semibold text-obsidian-950'
                    : 'border-obsidian-700 bg-obsidian-900 text-epaper-300 hover:border-obsidian-600 hover:text-epaper-50'
                }`}
              >
                {p.name}
              </button>
            );
          })}
        </div>

        {/* Main Simulator Grid */}
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Left: Physical Display + Live Sliders + CLI Console */}
          <div className="space-y-6 lg:col-span-8">
            <div className="rounded-xl border border-obsidian-700 bg-obsidian-900/70 p-4 sm:p-6">
              <EinkCanvas state={state} />

              {/* Quick Interactive Quota Controls for Codex/Claude */}
              {!state.offlineMode && (state.provider === 'Codex' ||
                state.provider === 'Claude' ||
                state.provider === 'OpenCode') && (
                <div className="mt-5 grid gap-4 border-t border-obsidian-700/80 pt-4 sm:grid-cols-2">
                  <label className="block">
                    <div className="flex justify-between font-mono text-xs text-epaper-300">
                      <span>5-Hour Remaining</span>
                      <span className="text-epaper-50">{state.telemetry.primaryPct}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={state.telemetry.primaryPct}
                      onChange={(e) =>
                        runCommand(
                          `set quota ${e.target.value} ${state.telemetry.secondaryPct}`
                        )
                      }
                      className="mt-1.5 w-full accent-epaper-100"
                    />
                  </label>
                  <label className="block">
                    <div className="flex justify-between font-mono text-xs text-epaper-300">
                      <span>Weekly Remaining</span>
                      <span className="text-epaper-50">{state.telemetry.secondaryPct}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={state.telemetry.secondaryPct}
                      onChange={(e) =>
                        runCommand(
                          `set quota ${state.telemetry.primaryPct} ${e.target.value}`
                        )
                      }
                      className="mt-1.5 w-full accent-epaper-100"
                    />
                  </label>
                </div>
              )}
            </div>

            {/* Interactive CLI & Protocol Console */}
            <div className="overflow-hidden rounded-xl border border-obsidian-700 bg-obsidian-900">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-obsidian-700 bg-obsidian-850 px-4 py-2.5">
                <div className="flex items-center gap-2 font-mono text-xs text-epaper-200">
                  <Terminal className="h-3.5 w-3.5 text-signal-green" />
                  <span>QuotaInk CLI &amp; LAN Wire Console</span>
                </div>
                <span className="font-mono text-[11px] text-epaper-300/75">
                  ↑ / ↓ command history · type &quot;help&quot;
                </span>
              </div>

              {/* One-Click Presets */}
              <div className="flex flex-wrap gap-1.5 border-b border-obsidian-700/80 bg-obsidian-900/80 px-4 py-2.5">
                {SIMULATOR_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    title={preset.description}
                    onClick={() => runCommand(preset.command)}
                    className="rounded border border-obsidian-700 bg-obsidian-850 px-2.5 py-1 font-mono text-[11px] text-epaper-200 transition hover:border-signal-green/60 hover:text-epaper-50"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              {/* Bounded-height Scrollable Log Output */}
              <div
                ref={logContainerRef}
                className="terminal-scroll h-52 overflow-y-auto bg-obsidian-950 px-4 py-3 font-mono text-xs leading-relaxed"
                aria-live="polite"
              >
                {state.logs.length === 0 ? (
                  <div className="text-epaper-300/60">
                    Console cleared. Type &quot;help&quot; or select a preset above.
                  </div>
                ) : (
                  state.logs.map((entry) => {
                    const colorClass =
                      entry.kind === 'command'
                        ? 'text-epaper-50 font-semibold'
                        : entry.kind === 'success'
                          ? 'text-signal-green'
                          : entry.kind === 'warn'
                            ? 'text-signal-amber'
                            : entry.kind === 'error'
                              ? 'text-signal-red'
                              : entry.kind === 'packet'
                                ? 'text-signal-cyan'
                                : 'text-epaper-300';
                    return (
                      <div key={entry.id} className={`mb-1 break-words ${colorClass}`}>
                        {entry.text}
                      </div>
                    );
                  })
                )}
              </div>

              {/* Command Input */}
              <form
                onSubmit={handleSubmit}
                className="flex items-center gap-2 border-t border-obsidian-700 bg-obsidian-900 px-3 py-2.5"
              >
                <span className="font-mono text-xs font-semibold text-signal-green">PS&gt;</span>
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Dashboard.ps1 -Provider Antigravity -Send | discover | watchdog | offline"
                  aria-label="QuotaInk simulator command input"
                  className="w-full bg-transparent font-mono text-xs text-epaper-50 placeholder:text-epaper-300/45 focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded bg-obsidian-800 px-3 py-1 font-mono text-xs font-medium text-epaper-100 transition hover:bg-obsidian-700"
                >
                  Run
                </button>
              </form>
            </div>
          </div>

          {/* Right: Live Hardware & Wire State Inspector */}
          <aside className="rounded-xl border border-obsidian-700 bg-obsidian-900/90 p-5 lg:col-span-4">
            <div className="flex items-center justify-between border-b border-obsidian-700 pb-3">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-epaper-100">
                <Radio className="h-4 w-4 text-signal-green" />
                <span>Live State Inspector</span>
              </div>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold ${
                  !state.hmacValid
                    ? 'bg-signal-red/15 text-signal-red'
                    : state.offlineMode
                      ? 'bg-signal-amber/15 text-signal-amber'
                      : 'bg-signal-green/15 text-signal-green'
                }`}
              >
                {state.hmacValid ? (
                  <ShieldCheck className="h-3 w-3" />
                ) : (
                  <ShieldAlert className="h-3 w-3" />
                )}
                {!state.hmacValid ? 'AUTH ERR' : state.offlineMode ? 'OFFLINE' : 'ONLINE'}
              </span>
            </div>

            <dl className="mt-4 space-y-3.5 font-mono text-xs">
              <div className="flex items-center justify-between border-b border-obsidian-700/60 pb-2.5">
                <dt className="text-epaper-300/80">Active Provider</dt>
                <dd className="font-semibold text-epaper-50">
                  {state.offlineMode ? 'offline.py (Weather)' : state.provider}
                </dd>
              </div>
              <div className="flex items-center justify-between border-b border-obsidian-700/60 pb-2.5">
                <dt className="text-epaper-300/80">Orientation</dt>
                <dd className="text-epaper-100">{state.rotate180 ? '180° (rotate.flag)' : '0° Standard'}</dd>
              </div>
              <div className="flex items-center justify-between border-b border-obsidian-700/60 pb-2.5">
                <dt className="text-epaper-300/80">Pico IPv4 (ip.txt)</dt>
                <dd className="text-epaper-100">{state.picoIp}:48296</dd>
              </div>
              <div className="flex items-center justify-between border-b border-obsidian-700/60 pb-2.5">
                <dt className="text-epaper-300/80">Last Nonce (16 B)</dt>
                <dd className="text-signal-cyan">{state.lastNonceHex}</dd>
              </div>
              <div className="flex items-center justify-between border-b border-obsidian-700/60 pb-2.5">
                <dt className="text-epaper-300/80">Last Pico Reply</dt>
                <dd
                  className={
                    state.lastRefreshKind === 'ERROR'
                      ? 'text-signal-red'
                      : state.lastRefreshKind === 'FULL'
                        ? 'text-signal-amber'
                        : 'text-signal-green'
                  }
                >
                  {state.lastReply}
                </dd>
              </div>
              <div className="border-b border-obsidian-700/60 pb-3">
                <div className="flex items-center justify-between">
                  <dt className="text-epaper-300/80">Partial Refresh Cycle</dt>
                  <dd className="text-epaper-100">
                    {state.partialCount} / {MAX_PARTIAL_BEFORE_FULL} before FULL
                  </dd>
                </div>
                <div className="mt-2 grid grid-cols-5 gap-1.5">
                  {[1, 2, 3, 4, 5].map((step) => (
                    <div
                      key={step}
                      className={`h-1.5 rounded-sm ${
                        step <= state.partialCount ? 'bg-signal-green' : 'bg-obsidian-700'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between border-b border-obsidian-700/60 pb-2.5">
                <dt className="text-epaper-300/80">Offline Timer</dt>
                <dd className="text-epaper-100">
                  {state.secondsSincePcPush} s / {OFFLINE_FALLBACK_SECONDS} s
                </dd>
              </div>
              <div className="flex items-center justify-between border-b border-obsidian-700/60 pb-2.5">
                <dt className="text-epaper-300/80">PicoGuard Retries</dt>
                <dd
                  className={
                    state.watchdogFailures >= 6
                      ? 'text-signal-red'
                      : state.watchdogFailures > 0
                        ? 'text-signal-amber'
                        : 'text-epaper-100'
                  }
                >
                  {state.watchdogFailures} / 6 short failures
                </dd>
              </div>

              {/* Exact Frame Breakdown Box */}
              <div className="rounded-lg border border-obsidian-700 bg-obsidian-950 p-3">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-epaper-200">
                  TCP Wire Breakdown
                </div>
                <div className="mt-2 space-y-1 text-[11px] text-epaper-300">
                  <div className="flex justify-between">
                    <span>1-Bit Framebuffer</span>
                    <span className="text-epaper-100">{BITMAP_BYTES.toLocaleString()} B</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Reset &amp; Rotate Footer</span>
                    <span className="text-epaper-100">{FOOTER_BYTES} B</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Unsigned Payload</span>
                    <span className="text-epaper-100">{PAYLOAD_BYTES.toLocaleString()} B</span>
                  </div>
                  <div className="flex justify-between border-t border-obsidian-700/80 pt-1 font-semibold text-signal-green">
                    <span>Signed TCP (+32 B HMAC)</span>
                    <span>{SIGNED_TCP_BYTES.toLocaleString()} B</span>
                  </div>
                </div>
              </div>
            </dl>
          </aside>
        </div>
      </div>
    </section>
  );
}
