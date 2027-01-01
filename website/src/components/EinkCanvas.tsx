import {
  computeWindowPace,
  FIVE_HOUR_WINDOW_SECONDS,
  WEEKLY_WINDOW_SECONDS,
  type SimulatorState,
  type WindowPace,
} from '../lib/simulator';

const INK = '#111210';
const PAPER = '#e9e8e1';
const FONT_UI = '"Segoe UI", "Space Grotesk", ui-sans-serif, system-ui, sans-serif';
const FONT_MONO = '"JetBrains Mono", ui-monospace, monospace';

const PROVIDER_TITLES: Record<SimulatorState['provider'], string> = {
  Codex: 'CODEX / PLUS',
  Claude: 'CLAUDE',
  OpenCode: 'OPENCODE',
  T3Code: 'T3 CODE',
  Gemini: 'GEMINI CLI',
  Antigravity: 'ANTIGRAVITY',
  GitHub: 'GITHUB API',
  Copilot: 'COPILOT',
};

function clampPct(value: number): number {
  return Math.max(0, Math.min(100, value));
}

function fitFontSize(text: string, maxSize: number, budget: number): number {
  if (!text.length) return maxSize;
  return Math.min(maxSize, Math.floor(budget / text.length));
}

function QuotaColumn({
  cx,
  label,
  pct,
  pace,
  resetText,
  resetTime,
}: {
  cx: number;
  label: string;
  pct: number;
  pace: WindowPace | null;
  resetText: string;
  resetTime: string;
}) {
  // Mirrors Dashboard.ps1 two-column quota layout with pace badge + moving marker.
  const badgeRight = cx + 64;
  const badgeWidth = pace ? Math.max(28, pace.label.length * 5.4 + 8) : 0;
  const badgeX = badgeRight - badgeWidth;

  let markerX = 0;
  let haloLeft = 0;
  let haloWidth = 0;
  if (pace) {
    markerX = cx - 58 + Math.round(115 * pace.timeLeftFraction);
    haloLeft = Math.max(cx - 59, markerX - 1);
    haloWidth = Math.min(cx + 59, markerX + 2) - haloLeft + 1;
  }

  return (
    <g>
      <text x={cx - 64} y={30} fontSize={10.5}>
        {label}
      </text>

      {pace?.status === 'AHEAD' && (
        <>
          <rect x={badgeX} y={21} width={badgeWidth} height={11.5} fill={INK} />
          <text
            x={badgeRight - 4}
            y={30}
            textAnchor="end"
            fill={PAPER}
            fontSize={9.5}
            data-testid="pace-badge"
          >
            {pace.label}
          </text>
        </>
      )}
      {pace?.status === 'BEHIND' && (
        <>
          <rect
            x={badgeX}
            y={21}
            width={badgeWidth}
            height={11.5}
            fill="none"
            stroke={INK}
            strokeWidth={1}
          />
          <text
            x={badgeRight - 4}
            y={30}
            textAnchor="end"
            fill={INK}
            fontSize={9.5}
            data-testid="pace-badge"
          >
            {pace.label}
          </text>
        </>
      )}
      {pace?.status === 'ON PACE' && (
        <text
          x={badgeRight}
          y={30}
          textAnchor="end"
          fill={INK}
          fontSize={9.5}
          data-testid="pace-badge"
        >
          {pace.label}
        </text>
      )}

      <text x={cx} y={61} textAnchor="middle" fontSize={31}>
        {`${pct}%`}
      </text>
      <rect
        x={cx - 60}
        y={67}
        width={120}
        height={8}
        fill="none"
        stroke={INK}
        strokeWidth={1.2}
      />
      <rect
        x={cx - 58}
        y={69}
        width={Math.round((117 * clampPct(pct)) / 100)}
        height={4.5}
      />

      {pace && (
        <>
          {/* White halo keeps the marker visible over the black fill */}
          <rect x={haloLeft} y={68} width={haloWidth} height={6.5} fill={PAPER} />
          <rect
            x={markerX}
            y={65}
            width={2}
            height={12}
            fill={INK}
            data-testid="pace-marker"
          />
        </>
      )}

      <text x={cx} y={88} textAnchor="middle" fontSize={11}>
        {resetText}
      </text>
      <text x={cx} y={102} textAnchor="middle" fontSize={11}>
        {resetTime}
      </text>
    </g>
  );
}

function AntigravityGauge({
  cx,
  top,
  windowLabel,
  pct,
  remainingSec,
  windowSec,
}: {
  cx: number;
  top: number;
  windowLabel: string;
  pct: number;
  remainingSec: number;
  windowSec: number;
}) {
  // Mirrors AntigravityUsage.ps1 gauge: window title, compact pace pill, pct, bar, moving marker.
  const pace = computeWindowPace(pct, remainingSec, windowSec);
  const labelX = cx - 36;

  let pillW = 0;
  let pillX = 0;
  let markerX = 0;
  let haloLeft = 0;
  let haloWidth = 0;
  if (pace) {
    pillW = Math.max(26, pace.status.length * 5.2 + 6);
    pillX = labelX - pillW / 2;
    markerX = cx - 59 + Math.round(117 * pace.timeLeftFraction);
    haloLeft = Math.max(cx - 60, markerX - 1);
    haloWidth = Math.min(cx + 60, markerX + 2) - haloLeft + 1;
  }

  return (
    <g>
      {pace ? (
        <>
          <text x={labelX} y={top + 11} textAnchor="middle" fontSize={10.5}>
            {windowLabel}
          </text>
          {pace.status === 'AHEAD' && (
            <>
              <rect x={pillX} y={top + 14.5} width={pillW} height={10.5} fill={INK} />
              <text
                x={labelX}
                y={top + 22.5}
                textAnchor="middle"
                fill={PAPER}
                fontSize={8.5}
                data-testid="pace-badge"
              >
                {pace.status}
              </text>
            </>
          )}
          {pace.status === 'BEHIND' && (
            <>
              <rect
                x={pillX}
                y={top + 14.5}
                width={pillW}
                height={10.5}
                fill="none"
                stroke={INK}
                strokeWidth={1}
              />
              <text
                x={labelX}
                y={top + 22.5}
                textAnchor="middle"
                fill={INK}
                fontSize={8.5}
                data-testid="pace-badge"
              >
                {pace.status}
              </text>
            </>
          )}
          {pace.status === 'ON PACE' && (
            <text
              x={labelX}
              y={top + 22.5}
              textAnchor="middle"
              fill={INK}
              fontSize={8.5}
              data-testid="pace-badge"
            >
              {pace.status}
            </text>
          )}
        </>
      ) : (
        <text x={labelX} y={top + 18} textAnchor="middle" fontSize={12}>
          {windowLabel}
        </text>
      )}

      <text x={cx + 27} y={top + 22} textAnchor="middle" fontSize={22}>
        {`${pct}%`}
      </text>
      <rect
        x={cx - 61}
        y={top + 28}
        width={122}
        height={6}
        fill="none"
        stroke={INK}
        strokeWidth={1.1}
      />
      <rect
        x={cx - 59}
        y={top + 29.5}
        width={Math.round((119 * clampPct(pct)) / 100)}
        height={3}
      />

      {pace && (
        <>
          {/* White halo keeps the marker visible over the black fill */}
          <rect x={haloLeft} y={top + 29} width={haloWidth} height={4.5} fill={PAPER} />
          <rect
            x={markerX}
            y={top + 26}
            width={2}
            height={10}
            fill={INK}
            data-testid="pace-marker"
          />
        </>
      )}
    </g>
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
  const primaryPace = computeWindowPace(
    t.primaryPct,
    t.primaryRemainingSeconds,
    FIVE_HOUR_WINDOW_SECONDS
  );
  const secondaryPace = computeWindowPace(
    t.secondaryPct,
    t.secondaryRemainingSeconds,
    WEEKLY_WINDOW_SECONDS
  );

  // Split offline time "2:32 PM" into ["2:32", "PM"]
  const [offlineTimeMain, offlineMeridiem = 'PM'] = state.weather.timeLabel.split(' ');

  const statusLabel = !state.hmacValid
    ? 'AUTH ERR'
    : state.staleData
      ? 'STALE'
      : 'CONNECTED';

  const geminiTokensFormatted = ex.geminiTokens.toLocaleString('en-US');
  const geminiTokenSize = fitFontSize(geminiTokensFormatted, 31, 207);
  const geminiTokenY = 36 + Math.floor((31 - geminiTokenSize) * 0.65);

  const githubRestStr = String(ex.githubRestLeft);
  const githubRestSize = fitFontSize(githubRestStr, 31, 198);
  const githubGraphqlStr = String(ex.githubGraphqlLeft);
  const githubGraphqlSize = fitFontSize(githubGraphqlStr, 31, 198);

  const copilotLeftStr = String(ex.copilotLeftValue);
  const copilotLeftSize = fitFontSize(copilotLeftStr, 31, 198);
  const copilotRightStr = String(ex.copilotRightValue);
  const copilotRightSize = fitFontSize(copilotRightStr, 31, 198);

  return (
    <div className="w-full">
      {/* Physical 3D-Printed Enclosure Frame */}
      <div
        className={`relative mx-auto max-w-[660px] rounded-2xl border-2 bg-obsidian-850 shadow-bezel transition-all ${bezelPadding}`}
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

        {/* Recessed e-Paper Glass Border (matches real Waveshare 2.9" white glass surround) */}
        <div className="rounded-lg border border-obsidian-950 bg-[#d8d8d0] p-2.5 shadow-epaper sm:p-3.5">
          <div
            key={`${state.renderEpoch}-${state.lastRefreshKind}`}
            className={`relative aspect-[296/128] w-full overflow-hidden select-none ${flashClass} ${
              state.rotate180 ? 'rotate-180' : ''
            }`}
          >
            <svg
              viewBox="0 0 296 128"
              xmlns="http://www.w3.org/2000/svg"
              className="block h-full w-full"
              shapeRendering="crispEdges"
              role="img"
              aria-label={
                state.offlineMode
                  ? `Offline weather clock for ${state.weather.location}`
                  : `${PROVIDER_TITLES[state.provider]} 296x128 e-ink display preview`
              }
            >
              {/* E-paper white active surface */}
              <rect x="0" y="0" width="296" height="128" fill={PAPER} />

              {state.offlineMode ? (
                /* Exact firmware/offline.py 296x128 monochrome layout */
                <g fill={INK} fontFamily={FONT_MONO} fontWeight="700">
                  <text x="66" y="12" textAnchor="middle" fontSize="8.5">
                    {state.weather.location}
                  </text>
                  <text x="242" y="12" textAnchor="middle" fontSize="8.5">
                    {`${state.weather.dateLabel} APR`}
                  </text>
                  <rect x="0" y="18" width="296" height="1" />

                  <text x="121" y="64" textAnchor="middle" fontSize="42" letterSpacing="-1">
                    {offlineTimeMain}
                  </text>
                  <text x="253" y="57" textAnchor="middle" fontSize="16">
                    {offlineMeridiem}
                  </text>

                  <rect x="0" y="75" width="296" height="1" />
                  <text x="148" y="95" textAnchor="middle" fontSize="14">
                    {`${state.weather.tempC}C ${state.weather.condition}`}
                  </text>
                  <text x="148" y="109" textAnchor="middle" fontSize="8.5">
                    {`Humidity ${state.weather.humidityPct}%   Wind ${state.weather.windKmh} km/h`}
                  </text>
                  <text x="148" y="124" textAnchor="middle" fontSize="8">
                    PC OFFLINE   /   Open-Meteo
                  </text>
                </g>
              ) : (
                <g fontFamily={FONT_UI} fontWeight="700">
                  {/* Inverted Solid Black Header Bar: FillRectangle(ink, 0, 0, 296, 19) */}
                  <rect x="0" y="0" width="296" height="19" fill={INK} />
                  <text
                    x="46"
                    y="13.5"
                    textAnchor="middle"
                    fill={PAPER}
                    fontSize="11.5"
                  >
                    {PROVIDER_TITLES[state.provider]}
                  </text>
                  <text
                    x="123"
                    y="14"
                    textAnchor="middle"
                    fill={PAPER}
                    fontSize="12"
                  >
                    {state.weather.dateLabel}
                  </text>
                  <text
                    x="190"
                    y="14"
                    textAnchor="middle"
                    fill={PAPER}
                    fontSize="12"
                  >
                    {`${state.weather.tempC}/${state.weather.highC}C`}
                  </text>
                  <text
                    x="257"
                    y="14"
                    textAnchor="middle"
                    fill={PAPER}
                    fontSize="12"
                  >
                    {state.weather.timeLabel}
                  </text>

                  {/* CODEX, CLAUDE & OPENCODE — Exact Dashboard.ps1 two-column layout */}
                  {(state.provider === 'Codex' ||
                    state.provider === 'Claude' ||
                    state.provider === 'OpenCode') && (
                    <g fill={INK}>
                      <rect x="147" y="23" width="2" height="81" />

                      {/* Left column (cx = 74): 5 HOUR */}
                      <QuotaColumn
                        cx={74}
                        label="5 HOUR"
                        pct={t.primaryPct}
                        pace={primaryPace}
                        resetText={t.primaryReset}
                        resetTime={t.primaryResetTime}
                      />

                      {/* Right column (cx = 222): WEEKLY */}
                      <QuotaColumn
                        cx={222}
                        label="WEEKLY"
                        pct={t.secondaryPct}
                        pace={secondaryPace}
                        resetText={t.secondaryReset}
                        resetTime={t.secondaryResetTime}
                      />

                      {/* Bottom horizontal rule & footer bar (y = 107) */}
                      <rect x="0" y="107" width="296" height="1" />

                      {/* 12 five-minute sparkline bars: x = 85 - 7*j, w = 5, bottom = 124 */}
                      {t.sparkline.slice(0, 12).map((val, idx) => {
                        const h = Math.max(1, Math.round((12 * val) / maxSpark));
                        const x = 8 + idx * 7;
                        return (
                          <rect key={idx} x={x} y={124 - h} width="5" height={h} />
                        );
                      })}

                      <text x="132" y="121.5" textAnchor="middle" fontSize="11.5">
                        {`${t.burnRatePerHr}%/hr`}
                      </text>
                      <circle cx="191.5" cy="117.5" r="3.5" />
                      <text x="244" y="121.5" textAnchor="middle" fontSize="11.5">
                        {statusLabel}
                      </text>
                    </g>
                  )}

                  {/* GEMINI CLI — Exact GeminiUsage.ps1 two-column layout */}
                  {state.provider === 'Gemini' && (
                    <g fill={INK}>
                      <rect x="147" y="23" width="2" height="81" />

                      {/* Left column: MODEL CALLS */}
                      <text x="74" y="33" textAnchor="middle" fontSize="12">
                        MODEL CALLS
                      </text>
                      <text x="74" y="66" textAnchor="middle" fontSize="30">
                        {ex.geminiCalls}
                      </text>
                      <rect x="16" y="73" width="116" height="1" />
                      <text x="74" y="88" textAnchor="middle" fontSize="11">
                        {ex.geminiReset}
                      </text>
                      <text x="74" y="101" textAnchor="middle" fontSize="10.5">
                        Local midnight
                      </text>

                      {/* Right column: TOKENS */}
                      <text x="222" y="33" textAnchor="middle" fontSize="12">
                        TOKENS
                      </text>
                      <text
                        x="222"
                        y={geminiTokenY + geminiTokenSize - 3}
                        textAnchor="middle"
                        fontSize={geminiTokenSize}
                      >
                        {geminiTokensFormatted}
                      </text>
                      <rect x="164" y="73" width="116" height="1" />
                      <text x="222" y="88" textAnchor="middle" fontSize="11">
                        {ex.geminiReset}
                      </text>
                      <text x="222" y="101" textAnchor="middle" fontSize="10.5">
                        Local midnight
                      </text>

                      {/* Footer */}
                      <rect x="0" y="107" width="296" height="1" />
                      <text x="148" y="121.5" textAnchor="middle" fontSize="11.5">
                        {`LOCAL TODAY   /   Last event ${ex.geminiLastEvent}`}
                      </text>
                    </g>
                  )}

                  {/* ANTIGRAVITY — Exact AntigravityUsage.ps1 4-gauge + pace markers + black LEFT ribbon */}
                  {state.provider === 'Antigravity' && (
                    <g fill={INK}>
                      <rect x="147" y="22" width="2" height="103" />

                      {/* Column Headings */}
                      <text x="74" y="33" textAnchor="middle" fontSize="13">
                        GEMINI
                      </text>
                      <text x="222" y="33" textAnchor="middle" fontSize="13">
                        CLAUDE + GPT
                      </text>

                      <AntigravityGauge
                        cx={74}
                        top={37}
                        windowLabel="5 HOUR"
                        pct={ex.antigravityGemini5h}
                        remainingSec={ex.antigravityGemini5hRemainingSec}
                        windowSec={FIVE_HOUR_WINDOW_SECONDS}
                      />
                      <AntigravityGauge
                        cx={222}
                        top={37}
                        windowLabel="5 HOUR"
                        pct={ex.antigravityClaude5h}
                        remainingSec={ex.antigravityClaude5hRemainingSec}
                        windowSec={FIVE_HOUR_WINDOW_SECONDS}
                      />

                      {/* Full-width Black Center Ribbon: LEFT */}
                      <rect x="0" y="79" width="296" height="12" fill={INK} />
                      <text x="148" y="88.5" textAnchor="middle" fill={PAPER} fontSize="9.5">
                        LEFT
                      </text>

                      <AntigravityGauge
                        cx={74}
                        top={91}
                        windowLabel="WEEKLY"
                        pct={ex.antigravityGeminiWk}
                        remainingSec={ex.antigravityGeminiWkRemainingSec}
                        windowSec={WEEKLY_WINDOW_SECONDS}
                      />
                      <AntigravityGauge
                        cx={222}
                        top={91}
                        windowLabel="WEEKLY"
                        pct={ex.antigravityClaudeWk}
                        remainingSec={ex.antigravityClaudeWkRemainingSec}
                        windowSec={WEEKLY_WINDOW_SECONDS}
                      />
                    </g>
                  )}

                  {/* T3 CODE — Exact T3Usage.ps1 two-column spend layout */}
                  {state.provider === 'T3Code' && (
                    <g fill={INK}>
                      <rect x="147" y="23" width="2" height="50" />

                      {/* Left column: latest day */}
                      <text x="74" y="31" textAnchor="middle" fontSize="12">
                        {ex.t3LeftLabel}
                      </text>
                      <text
                        x="74"
                        y="62"
                        textAnchor="middle"
                        fontSize={fitFontSize(ex.t3LeftCost, 31, 198)}
                      >
                        {ex.t3LeftCost}
                      </text>

                      {/* Right column: 30 days */}
                      <text x="222" y="31" textAnchor="middle" fontSize="12">
                        {ex.t3RightLabel}
                      </text>
                      <text
                        x="222"
                        y="62"
                        textAnchor="middle"
                        fontSize={fitFontSize(ex.t3RightCost, 31, 198)}
                      >
                        {ex.t3RightCost}
                      </text>

                      {/* Full-width ribbon: CACHED / STALE */}
                      <rect x="0" y="76" width="296" height="16" fill={INK} />
                      <text x="148" y="88" textAnchor="middle" fill={PAPER} fontSize="10.5">
                        {ex.t3Status}
                      </text>

                      {/* Footer */}
                      <rect x="0" y="107" width="296" height="1" />
                      <text x="148" y="121" textAnchor="middle" fontSize="11">
                        {ex.t3Footer}
                      </text>
                    </g>
                  )}

                  {/* GITHUB API — Exact GitHubUsage.ps1 two-column layout */}
                  {state.provider === 'GitHub' && (
                    <g fill={INK}>
                      <rect x="147" y="23" width="2" height="81" />

                      {/* Left column: REST */}
                      <text x="74" y="31" textAnchor="middle" fontSize="11.5">
                        REST
                      </text>
                      <text x="74" y="62" textAnchor="middle" fontSize={githubRestSize}>
                        {githubRestStr}
                      </text>
                      <rect
                        x="14"
                        y="68"
                        width="120"
                        height="8"
                        fill="none"
                        stroke={INK}
                        strokeWidth="1.2"
                      />
                      <rect
                        x="16"
                        y="70"
                        width={Math.round(
                          117 * Math.min(1, ex.githubRestLeft / ex.githubRestTotal)
                        )}
                        height="4.5"
                      />
                      <text x="74" y="88" textAnchor="middle" fontSize="11">
                        {ex.githubRestReset}
                      </text>
                      <text x="74" y="102" textAnchor="middle" fontSize="11">
                        {`of ${ex.githubRestTotal}`}
                      </text>

                      {/* Right column: GRAPHQL */}
                      <text x="222" y="31" textAnchor="middle" fontSize="11.5">
                        GRAPHQL
                      </text>
                      <text x="222" y="62" textAnchor="middle" fontSize={githubGraphqlSize}>
                        {githubGraphqlStr}
                      </text>
                      <rect
                        x="162"
                        y="68"
                        width="120"
                        height="8"
                        fill="none"
                        stroke={INK}
                        strokeWidth="1.2"
                      />
                      <rect
                        x="164"
                        y="70"
                        width={Math.round(
                          117 * Math.min(1, ex.githubGraphqlLeft / ex.githubGraphqlTotal)
                        )}
                        height="4.5"
                      />
                      <text x="222" y="88" textAnchor="middle" fontSize="11">
                        {ex.githubGraphqlReset}
                      </text>
                      <text x="222" y="102" textAnchor="middle" fontSize="11">
                        {`of ${ex.githubGraphqlTotal}`}
                      </text>

                      {/* Footer */}
                      <rect x="0" y="107" width="296" height="1" />
                      <text x="148" y="121.5" textAnchor="middle" fontSize="11.5">
                        REMAINING   /   GITHUB.COM
                      </text>
                    </g>
                  )}

                  {/* COPILOT — Exact GitHubUsage.ps1 two-column layout */}
                  {state.provider === 'Copilot' && (
                    <g fill={INK}>
                      <rect x="147" y="23" width="2" height="81" />

                      {/* Left column: CHAT */}
                      <text x="74" y="31" textAnchor="middle" fontSize="11.5">
                        {ex.copilotLeftLabel}
                      </text>
                      <text x="74" y="62" textAnchor="middle" fontSize={copilotLeftSize}>
                        {copilotLeftStr}
                      </text>
                      <rect
                        x="14"
                        y="68"
                        width="120"
                        height="8"
                        fill="none"
                        stroke={INK}
                        strokeWidth="1.2"
                      />
                      <rect
                        x="16"
                        y="70"
                        width={Math.round(
                          117 * Math.min(1, ex.copilotLeftValue / ex.copilotLeftTotal)
                        )}
                        height="4.5"
                      />
                      <text x="74" y="88" textAnchor="middle" fontSize="11">
                        {ex.copilotReset}
                      </text>
                      <text x="74" y="102" textAnchor="middle" fontSize="11">
                        {`of ${ex.copilotLeftTotal}`}
                      </text>

                      {/* Right column: COMPLETIONS */}
                      <text x="222" y="31" textAnchor="middle" fontSize="11.5">
                        {ex.copilotRightLabel}
                      </text>
                      <text x="222" y="62" textAnchor="middle" fontSize={copilotRightSize}>
                        {copilotRightStr}
                      </text>
                      <rect
                        x="162"
                        y="68"
                        width="120"
                        height="8"
                        fill="none"
                        stroke={INK}
                        strokeWidth="1.2"
                      />
                      <rect
                        x="164"
                        y="70"
                        width={Math.round(
                          117 * Math.min(1, ex.copilotRightValue / ex.copilotRightTotal)
                        )}
                        height="4.5"
                      />
                      <text x="222" y="88" textAnchor="middle" fontSize="11">
                        {ex.copilotReset}
                      </text>
                      <text x="222" y="102" textAnchor="middle" fontSize="11">
                        {`of ${ex.copilotRightTotal}`}
                      </text>

                      {/* Footer */}
                      <rect x="0" y="107" width="296" height="1" />
                      <text x="148" y="121.5" textAnchor="middle" fontSize="11.5">
                        REMAINING   /   GITHUB.COM
                      </text>
                    </g>
                  )}
                </g>
              )}
            </svg>
          </div>
        </div>

        {/* Bezel bottom mechanical & live LAN status strip (outside the e-ink glass) */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-epaper-300/75">
          <span>
            {state.hmacValid ? 'HMAC-SHA256 OK · TCP :48296' : 'AUTH ERR · CHECK PAIR.BIN'}
          </span>
          <span>
            {state.lastReply} {state.rotate180 ? '· 180°' : ''}
          </span>
        </div>
      </div>
    </div>
  );
}
