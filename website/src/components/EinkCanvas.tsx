import type { SimulatorState } from '../lib/simulator';

function ProgressBar({ pct }: { pct: number }) {
  const clamped = Math.max(0, Math.min(100, Math.round(pct)));
  return (
    <div className="h-3 w-full border-[1.5px] border-epaper-900 bg-epaper-100 p-[1.5px]">
      <div
        className="h-full bg-epaper-900 transition-all duration-200"
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

export function EinkCanvas({ state }: { state: SimulatorState }) {
  const flashClass =
    state.lastRefreshKind === 'FULL' || state.lastRefreshKind === 'OFFLINE'
      ? 'epaper-flash-full'
      : state.lastRefreshKind === 'PARTIAL'
        ? 'epaper-flash-partial'
        : '';

  const bezelPadding =
    state.caseProfile === 'slim'
      ? 'p-4 sm:p-5 border-obsidian-600'
      : 'p-5 sm:p-7 border-obsidian-600';

  const t = state.telemetry;
  const ex = t.extraMetrics;
  const maxSpark = Math.max(...t.sparkline, 1);

  return (
    <div className="w-full">
      {/* Physical 3D-Printed Enclosure Frame */}
      <div
        className={`relative mx-auto max-w-[640px] rounded-2xl border-2 bg-obsidian-850 shadow-bezel transition-all ${bezelPadding}`}
      >
        {/* Top bezel mechanical metadata */}
        <div className="mb-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-epaper-300/70">
          <span>
            {state.caseProfile === 'slim'
              ? 'SLIM SNAP-FIT · 22.2 MM'
              : 'NORMAL SNAP-FIT · 27.2 MM'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                !state.hmacValid
                  ? 'bg-signal-red'
                  : state.offlineMode
                    ? 'bg-signal-amber'
                    : 'bg-signal-green'
              }`}
            />
            296×128 · 1-BIT MONO
          </span>
        </div>

        {/* Recessed 296x128 Active E-Paper Viewport (aspect ratio ~2.3125:1) */}
        <div className="rounded-md bg-obsidian-950 p-2 shadow-epaper">
          <div
            key={`${state.renderEpoch}-${state.lastRefreshKind}`}
            className={`epaper-surface relative aspect-[296/128] w-full overflow-hidden rounded-[2px] border border-epaper-900/90 font-mono text-epaper-900 select-none ${flashClass} ${
              state.rotate180 ? 'rotate-180' : ''
            }`}
          >
            {state.offlineMode ? (
              /* offline.py Full-Screen Weather Clock */
              <div className="flex h-full flex-col justify-between p-3 sm:p-4">
                <div className="flex items-center justify-between border-b-2 border-epaper-900 pb-1 text-[10px] font-bold sm:text-xs">
                  <span>{state.weather.location}</span>
                  <span>{state.weather.dateLabel}</span>
                </div>

                <div className="grid grid-cols-12 items-center gap-2 py-1">
                  <div className="col-span-6">
                    <div className="text-2xl font-bold leading-none tracking-tight sm:text-4xl">
                      {state.weather.timeLabel}
                    </div>
                    <div className="mt-1 text-[10px] font-bold uppercase sm:text-xs">
                      {state.weather.condition}
                    </div>
                  </div>
                  <div className="col-span-6 border-l-2 border-epaper-900 pl-3 text-right">
                    <div className="text-xl font-bold leading-none sm:text-3xl">
                      {state.weather.tempC}°C
                    </div>
                    <div className="mt-1 text-[10px] font-semibold sm:text-xs">
                      HIGH {state.weather.highC}°C · {state.weather.humidityPct}% RH
                    </div>
                    <div className="text-[10px] font-semibold sm:text-xs">
                      WIND {state.weather.windKmh} km/h
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-epaper-900 pt-1 text-[9px] font-bold uppercase sm:text-[11px]">
                  <span>PC OFFLINE (&gt;90s)</span>
                  <span>Open-Meteo · 15m sync</span>
                </div>
              </div>
            ) : (
              /* Online PC Dashboard Layouts (296x128) */
              <div className="flex h-full flex-col justify-between p-2.5 sm:p-3.5">
                {/* Top Header Row — Pico stamps date, temp/high, local time */}
                <div className="flex items-center justify-between border-b-2 border-epaper-900 pb-1 text-[10px] font-bold sm:text-xs">
                  <div className="flex items-center gap-1.5">
                    <span>
                      {state.provider === 'Codex'
                        ? 'CODEX / PLUS'
                        : state.provider === 'Claude'
                          ? 'CLAUDE CODE'
                          : state.provider === 'Gemini'
                            ? 'GEMINI CLI'
                            : state.provider === 'Antigravity'
                              ? 'ANTIGRAVITY'
                              : state.provider === 'GitHub'
                                ? 'GITHUB API'
                                : 'COPILOT'}
                    </span>
                    {state.staleData && (
                      <span className="bg-epaper-900 px-1 py-0.2 text-[9px] text-epaper-100">
                        STALE
                      </span>
                    )}
                  </div>
                  <span className="text-[9px] sm:text-[11px]">
                    {state.weather.dateLabel} · {state.weather.tempC}/{state.weather.highC}C ·{' '}
                    {state.weather.timeLabel}
                  </span>
                </div>

                {/* Provider-Specific Body */}
                {(state.provider === 'Codex' || state.provider === 'Claude') && (
                  <div className="my-auto grid grid-cols-12 items-center gap-3 py-1">
                    <div className="col-span-8 space-y-2">
                      <div>
                        <div className="mb-0.5 flex items-baseline justify-between text-[10px] font-bold sm:text-xs">
                          <span>5-HOUR</span>
                          <span className="text-sm sm:text-base">{t.primaryPct}%</span>
                        </div>
                        <ProgressBar pct={t.primaryPct} />
                        <div className="mt-0.5 text-[9px] font-semibold sm:text-[10px]">
                          {t.primaryReset}
                        </div>
                      </div>
                      <div>
                        <div className="mb-0.5 flex items-baseline justify-between text-[10px] font-bold sm:text-xs">
                          <span>WEEKLY</span>
                          <span className="text-sm sm:text-base">{t.secondaryPct}%</span>
                        </div>
                        <ProgressBar pct={t.secondaryPct} />
                        <div className="mt-0.5 text-[9px] font-semibold sm:text-[10px]">
                          {t.secondaryReset}
                        </div>
                      </div>
                    </div>

                    {/* 1-Hour 5-min Sparkline */}
                    <div className="col-span-4 flex h-full flex-col justify-between border-l border-epaper-900 pl-2.5">
                      <div className="text-[9px] font-bold uppercase sm:text-[10px]">
                        1H RATE · {t.burnRatePerHr}%/hr
                      </div>
                      <div className="flex h-12 items-end gap-[2px] border-b border-epaper-900 pb-0.5 sm:h-16">
                        {t.sparkline.map((val, idx) => (
                          <div
                            key={idx}
                            className="flex-1 bg-epaper-900"
                            style={{
                              height: `${Math.max(12, Math.round((val / maxSpark) * 100))}%`,
                            }}
                          />
                        ))}
                      </div>
                      <div className="text-[8px] font-semibold sm:text-[9px]">
                        5m bins · local CSV
                      </div>
                    </div>
                  </div>
                )}

                {state.provider === 'Gemini' && (
                  <div className="my-auto grid grid-cols-2 gap-3 py-1">
                    <div className="border-2 border-epaper-900 p-2">
                      <div className="text-[9px] font-bold uppercase sm:text-[10px]">
                        MODEL CALLS TODAY
                      </div>
                      <div className="mt-1 text-2xl font-bold leading-none sm:text-3xl">
                        {ex.geminiCalls}
                      </div>
                      <div className="mt-1 text-[9px] font-semibold">
                        AfterModel hook CSV
                      </div>
                    </div>
                    <div className="border-2 border-epaper-900 p-2">
                      <div className="text-[9px] font-bold uppercase sm:text-[10px]">
                        TOKENS SINCE MIDNIGHT
                      </div>
                      <div className="mt-1 text-xl font-bold leading-none sm:text-2xl">
                        {ex.geminiTokens.toLocaleString()}
                      </div>
                      <div className="mt-1 text-[9px] font-semibold">
                        Last event {ex.geminiLastEvent}
                      </div>
                    </div>
                  </div>
                )}

                {state.provider === 'Antigravity' && (
                  <div className="my-auto grid grid-cols-2 gap-x-4 gap-y-2 py-1">
                    <div>
                      <div className="mb-0.5 flex justify-between text-[10px] font-bold sm:text-xs">
                        <span>GEMINI 5H</span>
                        <span>{ex.antigravityGemini5h}%</span>
                      </div>
                      <ProgressBar pct={ex.antigravityGemini5h} />
                    </div>
                    <div>
                      <div className="mb-0.5 flex justify-between text-[10px] font-bold sm:text-xs">
                        <span>CLAUDE+GPT 5H</span>
                        <span>{ex.antigravityClaude5h}%</span>
                      </div>
                      <ProgressBar pct={ex.antigravityClaude5h} />
                    </div>
                    <div>
                      <div className="mb-0.5 flex justify-between text-[10px] font-bold sm:text-xs">
                        <span>GEMINI WK</span>
                        <span>{ex.antigravityGeminiWk}%</span>
                      </div>
                      <ProgressBar pct={ex.antigravityGeminiWk} />
                    </div>
                    <div>
                      <div className="mb-0.5 flex justify-between text-[10px] font-bold sm:text-xs">
                        <span>CLAUDE+GPT WK</span>
                        <span>{ex.antigravityClaudeWk}%</span>
                      </div>
                      <ProgressBar pct={ex.antigravityClaudeWk} />
                    </div>
                  </div>
                )}

                {state.provider === 'GitHub' && (
                  <div className="my-auto space-y-2.5 py-1">
                    <div>
                      <div className="mb-0.5 flex justify-between text-[10px] font-bold sm:text-xs">
                        <span>REST (CORE)</span>
                        <span>
                          {ex.githubRestLeft.toLocaleString()} / {ex.githubRestTotal.toLocaleString()}
                        </span>
                      </div>
                      <ProgressBar pct={(ex.githubRestLeft / ex.githubRestTotal) * 100} />
                    </div>
                    <div>
                      <div className="mb-0.5 flex justify-between text-[10px] font-bold sm:text-xs">
                        <span>GRAPHQL POINTS</span>
                        <span>
                          {ex.githubGraphqlLeft.toLocaleString()} /{' '}
                          {ex.githubGraphqlTotal.toLocaleString()}
                        </span>
                      </div>
                      <ProgressBar pct={(ex.githubGraphqlLeft / ex.githubGraphqlTotal) * 100} />
                    </div>
                  </div>
                )}

                {state.provider === 'Copilot' && (
                  <div className="my-auto space-y-2.5 py-1">
                    <div>
                      <div className="mb-0.5 flex justify-between text-[10px] font-bold sm:text-xs">
                        <span>PREMIUM METERED</span>
                        <span>
                          {ex.copilotPremiumLeft} / {ex.copilotPremiumTotal}
                        </span>
                      </div>
                      <ProgressBar pct={(ex.copilotPremiumLeft / ex.copilotPremiumTotal) * 100} />
                    </div>
                    <div>
                      <div className="mb-0.5 flex justify-between text-[10px] font-bold sm:text-xs">
                        <span>CHAT METERED</span>
                        <span>
                          {ex.copilotChatLeft} / {ex.copilotChatTotal}
                        </span>
                      </div>
                      <ProgressBar pct={(ex.copilotChatLeft / ex.copilotChatTotal) * 100} />
                    </div>
                  </div>
                )}

                {/* Bottom hardware status micro-line */}
                <div className="flex items-center justify-between border-t border-epaper-900/40 pt-0.5 text-[8px] font-bold uppercase sm:text-[10px]">
                  <span>
                    {state.hmacValid ? 'HMAC OK · TCP :48296' : 'AUTH ERR · PAIR.BIN'}
                  </span>
                  <span>
                    {state.lastReply} {state.rotate180 ? '· 180°' : ''}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Enclosure stand / foot indicator */}
        <div className="mt-3 flex items-center justify-between font-mono text-[10px] text-epaper-300/65">
          <span>90 × 46 mm front · 79.8 × 34.4 mm viewport</span>
          <span>Stand: 15° / 25° / 35°</span>
        </div>
      </div>
    </div>
  );
}
