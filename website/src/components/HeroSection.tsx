import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  CloudOff,
  Download,
  Github,
  RefreshCw,
  RotateCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { useRelease } from '../context/ReleaseContext';
import { PROVIDERS, REPO_URL, type ProviderId } from '../data/quotaink';
import {
  BITMAP_BYTES,
  createInitialSimulatorState,
  executeSimulatorCommand,
  FOOTER_BYTES,
  MAX_PARTIAL_BEFORE_FULL,
  OFFLINE_FALLBACK_SECONDS,
  SIGNED_TCP_BYTES,
  SIMULATOR_PRESETS,
  type CaseProfile,
  type SimulatorState,
} from '../lib/simulator';
import { EinkCanvas } from './EinkCanvas';

const QUICK_STATS = [
  { value: '296 × 128', label: '1-Bit Mono E-Ink' },
  { value: '8 Sources', label: 'Live Tray Switching' },
  { value: '4,777 B', label: 'HMAC-SHA256 LAN' },
  { value: '30s / 90s', label: 'Sync & Offline Clock' },
];

export function HeroSection() {
  const { release } = useRelease();
  const [state, setState] = useState<SimulatorState>(() => createInitialSimulatorState());
  const [showInspector, setShowInspector] = useState(false);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([
    'Dashboard.ps1 -Provider Codex -Send',
    'discover',
  ]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const logContainerRef = useRef<HTMLDivElement | null>(null);
  const hasInteractedRef = useRef(false);

  useEffect(() => {
    if (!hasInteractedRef.current || !showInspector) return;
    const container = logContainerRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [state.logs, showInspector]);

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

  const hasPaceSliders =
    !state.offlineMode &&
    (state.provider === 'Codex' ||
      state.provider === 'Claude' ||
      state.provider === 'OpenCode');

  return (
    <section id="top" className="relative border-b border-white/[0.07] pb-20 pt-10 sm:pt-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Compact, crisp centered intro */}
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1 font-mono text-xs text-epaper-200">
            <span className="h-1.5 w-1.5 rounded-full bg-signal-green" />
            <span>Pico 2 WH · Waveshare 2.9&quot; E-Paper</span>
          </div>

          <h1 className="mt-5 text-4xl font-bold tracking-tight text-epaper-50 sm:text-5xl lg:text-6xl lg:leading-[1.05]">
            Your AI limits,{' '}
            <span className="bg-gradient-to-r from-epaper-50 via-epaper-100 to-signal-green bg-clip-text text-transparent">
              live on e-ink.
            </span>
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-epaper-300 sm:text-lg">
            A silent Wi-Fi desk display for 8 AI &amp; dev tools—with schedule pace markers and an automatic 90s offline weather clock.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
            <a
              href={release.downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-epaper-100 px-5 py-2.5 text-sm font-semibold text-obsidian-950 transition hover:bg-epaper-50"
            >
              <Download className="h-4 w-4" />
              <span>
                {release.hasPublishedRelease ? `Download ${release.version}` : 'Download Latest'}
              </span>
            </a>
            <a
              href="#setup"
              className="inline-flex items-center gap-2 rounded-full border border-signal-green/40 bg-signal-green/10 px-5 py-2.5 text-sm font-semibold text-signal-green transition hover:bg-signal-green/20"
            >
              <Sparkles className="h-4 w-4" />
              <span>Quick Setup</span>
            </a>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-5 py-2.5 text-sm font-medium text-epaper-200 transition hover:border-white/20 hover:bg-white/[0.07] hover:text-epaper-50"
            >
              <Github className="h-4 w-4" />
              <span>GitHub</span>
            </a>
          </div>
        </div>

        {/* Interactive "Try Me" E-Ink Stage — front and center */}
        <div
          id="demo"
          className="scroll-mt-20 mt-10 rounded-3xl border border-white/10 bg-obsidian-900/75 p-4 shadow-bezel backdrop-blur-sm sm:p-7"
        >
          {/* Provider pill switcher */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 pb-6">
            {PROVIDERS.map((p) => {
              const active = !state.offlineMode && state.provider === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => selectProvider(p.id)}
                  className={`rounded-full px-3.5 py-1.5 font-mono text-xs transition ${
                    active
                      ? 'bg-epaper-100 font-semibold text-obsidian-950 shadow-sm'
                      : 'border border-white/10 bg-white/[0.02] text-epaper-300 hover:border-white/20 hover:bg-white/[0.06] hover:text-epaper-50'
                  }`}
                >
                  {p.name}
                </button>
              );
            })}
          </div>

          {/* Physical 296x128 E-Ink Display */}
          <EinkCanvas state={state} />

          {/* Clean Interactive Controls */}
          <div className="mx-auto mt-6 max-w-[660px] space-y-4">
            {hasPaceSliders && (
              <div className="grid gap-4 rounded-2xl border border-white/[0.08] bg-obsidian-950/60 px-4 py-3.5 sm:grid-cols-2">
                <label className="block">
                  <div className="flex items-center justify-between font-mono text-xs">
                    <span className="text-epaper-300">5-Hour Remaining</span>
                    <span className="font-semibold text-epaper-50">{state.telemetry.primaryPct}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={state.telemetry.primaryPct}
                    onChange={(e) =>
                      runCommand(`set quota ${e.target.value} ${state.telemetry.secondaryPct}`)
                    }
                    className="mt-2 h-1.5 w-full cursor-pointer accent-epaper-100"
                  />
                </label>
                <label className="block">
                  <div className="flex items-center justify-between font-mono text-xs">
                    <span className="text-epaper-300">Weekly Remaining</span>
                    <span className="font-semibold text-epaper-50">
                      {state.telemetry.secondaryPct}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={state.telemetry.secondaryPct}
                    onChange={(e) =>
                      runCommand(`set quota ${state.telemetry.primaryPct} ${e.target.value}`)
                    }
                    className="mt-2 h-1.5 w-full cursor-pointer accent-epaper-100"
                  />
                </label>
              </div>
            )}

            {/* Compact Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <div className="inline-flex rounded-full border border-white/10 bg-obsidian-950/80 p-0.5 font-mono text-[11px]">
                  <button
                    type="button"
                    onClick={() => setCaseProfile('slim')}
                    className={`rounded-full px-2.5 py-1 transition ${
                      state.caseProfile === 'slim'
                        ? 'bg-epaper-100 font-semibold text-obsidian-950'
                        : 'text-epaper-300 hover:text-epaper-50'
                    }`}
                  >
                    Slim
                  </button>
                  <button
                    type="button"
                    onClick={() => setCaseProfile('normal')}
                    className={`rounded-full px-2.5 py-1 transition ${
                      state.caseProfile === 'normal'
                        ? 'bg-epaper-100 font-semibold text-obsidian-950'
                        : 'text-epaper-300 hover:text-epaper-50'
                    }`}
                  >
                    Normal
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => runCommand('rotate')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-[11px] text-epaper-200 transition hover:border-white/20 hover:bg-white/[0.07]"
                >
                  <RotateCw className="h-3 w-3" />
                  <span>180°</span>
                </button>

                <button
                  type="button"
                  onClick={() => runCommand(state.offlineMode ? 'push' : 'offline')}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[11px] transition ${
                    state.offlineMode
                      ? 'border-signal-amber/50 bg-signal-amber/15 text-signal-amber'
                      : 'border-white/10 bg-white/[0.03] text-epaper-200 hover:border-white/20 hover:bg-white/[0.07]'
                  }`}
                >
                  <CloudOff className="h-3 w-3" />
                  <span>{state.offlineMode ? 'Resume PC' : 'Offline Clock'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => runCommand('push')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-[11px] text-epaper-200 transition hover:border-white/20 hover:bg-white/[0.07]"
                >
                  <RefreshCw className="h-3 w-3" />
                  <span>Push</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowInspector((prev) => !prev)}
                aria-expanded={showInspector}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[11px] transition ${
                  showInspector
                    ? 'border-signal-green/50 bg-signal-green/10 text-signal-green'
                    : 'border-white/10 bg-white/[0.03] text-epaper-300 hover:border-white/20 hover:text-epaper-50'
                }`}
              >
                <Terminal className="h-3 w-3" />
                <span>CLI &amp; Wire Inspector</span>
                <ChevronDown
                  className={`h-3 w-3 transition-transform ${showInspector ? 'rotate-180' : ''}`}
                />
              </button>
            </div>
          </div>

          {/* Expandable CLI Console & Live LAN State Inspector */}
          {showInspector && (
            <div className="mt-6 grid gap-4 border-t border-white/[0.08] pt-6 lg:grid-cols-12">
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-obsidian-950 lg:col-span-8">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] bg-obsidian-900/90 px-4 py-2">
                  <span className="font-mono text-[11px] font-semibold text-epaper-200">
                    LAN Wire &amp; PowerShell Console
                  </span>
                  <span className="font-mono text-[11px] text-epaper-300/60">
                    type &quot;help&quot; · ↑ / ↓ history
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5 border-b border-white/[0.06] px-3 py-2">
                  {SIMULATOR_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      title={preset.description}
                      onClick={() => runCommand(preset.command)}
                      className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5 font-mono text-[11px] text-epaper-200 transition hover:border-signal-green/50 hover:text-epaper-50"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <div
                  ref={logContainerRef}
                  className="terminal-scroll h-44 overflow-y-auto px-4 py-3 font-mono text-xs leading-relaxed"
                  aria-live="polite"
                >
                  {state.logs.length === 0 ? (
                    <div className="text-epaper-300/50">Cleared. Type &quot;help&quot; or pick a preset.</div>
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

                <form
                  onSubmit={handleSubmit}
                  className="flex items-center gap-2 border-t border-white/[0.07] bg-obsidian-900/70 px-3 py-2"
                >
                  <span className="font-mono text-xs font-semibold text-signal-green">PS&gt;</span>
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Dashboard.ps1 -Provider OpenCode -Send | discover | offline"
                    aria-label="QuotaInk simulator command input"
                    className="w-full bg-transparent font-mono text-xs text-epaper-50 placeholder:text-epaper-300/40 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-md bg-white/10 px-2.5 py-1 font-mono text-xs text-epaper-100 transition hover:bg-white/15"
                  >
                    Run
                  </button>
                </form>
              </div>

              <div className="rounded-2xl border border-white/10 bg-obsidian-950 p-4 font-mono text-xs lg:col-span-4">
                <div className="flex items-center justify-between border-b border-white/[0.07] pb-2.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-epaper-300">
                    Live Frame State
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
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

                <dl className="mt-3 space-y-2.5 text-[11px]">
                  <div className="flex justify-between">
                    <dt className="text-epaper-300/70">Endpoint</dt>
                    <dd className="text-epaper-100">{state.picoIp}:48296</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-epaper-300/70">Nonce (16 B)</dt>
                    <dd className="text-signal-cyan">{state.lastNonceHex}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-epaper-300/70">Reply</dt>
                    <dd className="text-signal-green">{state.lastReply}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-epaper-300/70">Partials</dt>
                    <dd className="text-epaper-100">
                      {state.partialCount} / {MAX_PARTIAL_BEFORE_FULL} before FULL
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-epaper-300/70">Offline Timer</dt>
                    <dd className="text-epaper-100">
                      {state.secondsSincePcPush}s / {OFFLINE_FALLBACK_SECONDS}s
                    </dd>
                  </div>
                  <div className="flex justify-between border-t border-white/[0.07] pt-2.5 text-epaper-300">
                    <dt>TCP Frame</dt>
                    <dd className="font-semibold text-epaper-50">
                      {BITMAP_BYTES.toLocaleString()} + {FOOTER_BYTES} + 32 ={' '}
                      {SIGNED_TCP_BYTES.toLocaleString()} B
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          )}
        </div>

        {/* Clean 4-item spec strip */}
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {QUICK_STATS.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-white/[0.07] bg-white/[0.02] px-4 py-3.5 text-center"
            >
              <div className="font-mono text-base font-bold text-epaper-50 sm:text-lg">
                {stat.value}
              </div>
              <div className="mt-0.5 text-xs text-epaper-300/80">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
