import type { ProviderId } from '../data/quotaink';

export const FRAME_WIDTH = 296;
export const FRAME_HEIGHT = 128;
export const BITMAP_BYTES = 4736; // 16 bytes/col * 296 cols
export const FOOTER_BYTES = 9; // uint32 r1 + uint32 r2 + uint8 rotate180
export const PAYLOAD_BYTES = BITMAP_BYTES + FOOTER_BYTES; // 4745
export const HMAC_BYTES = 32;
export const SIGNED_TCP_BYTES = PAYLOAD_BYTES + HMAC_BYTES; // 4777
export const UDP_DISCOVERY_BYTES = 52; // 'INK2' (4) + GUID (16) + HMAC (32)
export const MAX_PARTIAL_BEFORE_FULL = 5;
export const OFFLINE_FALLBACK_SECONDS = 90;
export const CLAUDE_STALE_SECONDS = 120;
export const FIVE_HOUR_WINDOW_SECONDS = 5 * 3600; // 18000
export const WEEKLY_WINDOW_SECONDS = 7 * 86400; // 604800
export const PACE_DEADBAND_PCT = 2;

export type PaceStatus = 'AHEAD' | 'ON PACE' | 'BEHIND';

export interface WindowPace {
  timeLeftFraction: number;
  expectedLeftPct: number;
  deltaPct: number;
  roundedDelta: number;
  status: PaceStatus;
  label: string;
}

/**
 * Mirrors Get-SchedulePace in windows/Dashboard.ps1: compares usage against
 * elapsed time in the window (positive delta = burning ahead of schedule).
 */
export function computeWindowPace(
  leftPct: number,
  remainingSeconds: number,
  windowSeconds: number
): WindowPace | null {
  if (
    !Number.isFinite(leftPct) ||
    !Number.isFinite(remainingSeconds) ||
    !Number.isFinite(windowSeconds) ||
    windowSeconds <= 0 ||
    remainingSeconds < 0
  ) {
    return null;
  }

  const left = Math.max(0, Math.min(100, leftPct));
  const timeLeftFraction = Math.max(0, Math.min(1, remainingSeconds / windowSeconds));
  const expectedLeftPct = timeLeftFraction * 100;
  const deltaPct = expectedLeftPct - left;
  const roundedDelta = Math.round(deltaPct);

  let status: PaceStatus;
  let label: string;
  if (deltaPct >= PACE_DEADBAND_PCT) {
    status = 'AHEAD';
    label = `AHEAD +${roundedDelta}%`;
  } else if (deltaPct <= -PACE_DEADBAND_PCT) {
    status = 'BEHIND';
    label = `BEHIND ${roundedDelta}%`;
  } else {
    status = 'ON PACE';
    label = 'ON PACE';
  }

  return { timeLeftFraction, expectedLeftPct, deltaPct, roundedDelta, status, label };
}

export type RefreshKind = 'FULL' | 'PARTIAL' | 'SKIP' | 'OFFLINE' | 'ERROR';
export type CaseProfile = 'slim' | 'normal';

export interface ConsoleEntry {
  id: number;
  kind: 'command' | 'info' | 'success' | 'warn' | 'error' | 'packet';
  text: string;
}

export interface ProviderTelemetry {
  primaryPct: number;
  secondaryPct: number;
  primaryLabel: string;
  secondaryLabel: string;
  primaryReset: string;
  primaryResetTime: string;
  secondaryReset: string;
  secondaryResetTime: string;
  primaryRemainingSeconds: number;
  secondaryRemainingSeconds: number;
  burnRatePerHr: number;
  sparkline: number[]; // 12 five-minute bins (1 hour)
  extraMetrics: {
    geminiCalls: number;
    geminiTokens: number;
    geminiReset: string;
    geminiLastEvent: string;
    antigravityGemini5h: number;
    antigravityGeminiWk: number;
    antigravityClaude5h: number;
    antigravityClaudeWk: number;
    antigravityGemini5hRemainingSec: number;
    antigravityGeminiWkRemainingSec: number;
    antigravityClaude5hRemainingSec: number;
    antigravityClaudeWkRemainingSec: number;
    t3LeftLabel: string;
    t3LeftCost: string;
    t3RightLabel: string;
    t3RightCost: string;
    t3Status: string;
    t3Footer: string;
    githubRestLeft: number;
    githubRestTotal: number;
    githubRestReset: string;
    githubGraphqlLeft: number;
    githubGraphqlTotal: number;
    githubGraphqlReset: string;
    copilotLeftLabel: string;
    copilotLeftValue: number;
    copilotLeftTotal: number;
    copilotRightLabel: string;
    copilotRightValue: number;
    copilotRightTotal: number;
    copilotReset: string;
  };
}

export interface SimulatorState {
  provider: ProviderId;
  rotate180: boolean;
  caseProfile: CaseProfile;
  offlineMode: boolean;
  secondsSincePcPush: number;
  staleData: boolean;
  hmacValid: boolean;
  picoIp: string;
  partialCount: number;
  lastRefreshKind: RefreshKind;
  lastReply: string;
  lastNonceHex: string;
  lastFrameHash: string;
  renderEpoch: number;
  watchdogStallSeconds: number;
  watchdogFailures: number;
  weather: {
    location: string;
    tempC: number;
    highC: number;
    condition: string;
    humidityPct: number;
    windKmh: number;
    timeLabel: string;
    dateLabel: string;
  };
  telemetry: ProviderTelemetry;
  logs: ConsoleEntry[];
}

export interface SimulatorPreset {
  id: string;
  label: string;
  description: string;
  command: string;
}

export const SIMULATOR_PRESETS: SimulatorPreset[] = [
  {
    id: 'codex-healthy',
    label: 'Codex Healthy',
    description: '76% 5h / 63% weekly, active 1h sparkline',
    command: 'preset codex-healthy',
  },
  {
    id: 'codex-low',
    label: 'Codex Low Quota',
    description: '6% 5h remaining, triggers partial refresh',
    command: 'preset codex-low',
  },
  {
    id: 'antigravity',
    label: 'Antigravity 4-Gauge',
    description: 'Gemini & Claude+GPT 5h/weekly gauges',
    command: 'Dashboard.ps1 -Provider Antigravity -Send',
  },
  {
    id: 'opencode',
    label: 'OpenCode Go',
    description: '5h & weekly OpenCode Go limits with pace markers',
    command: 'Dashboard.ps1 -Provider OpenCode -Send',
  },
  {
    id: 't3code',
    label: 'T3 Code Spend',
    description: 'Today & 30-day spend summary from local cache',
    command: 'Dashboard.ps1 -Provider T3Code -Send',
  },
  {
    id: 'claude-stale',
    label: 'Claude Stale (>120s)',
    description: 'Simulates stale statusLine JSON hook',
    command: 'preset claude-stale',
  },
  {
    id: 'github-api',
    label: 'GitHub REST + GraphQL',
    description: 'gh.exe api rate_limit core & GraphQL',
    command: 'Dashboard.ps1 -Provider GitHub -Send',
  },
  {
    id: 'offline-clock',
    label: 'Offline Clock (>90s)',
    description: 'Autonomous Open-Meteo fallback screen',
    command: 'offline',
  },
  {
    id: 'hmac-fail',
    label: 'HMAC Auth Error',
    description: 'Mismatched 32-byte pair.bin rejection',
    command: 'preset hmac-fail',
  },
];

function computePseudoHash(input: string): string {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

function nextNonce(epoch: number): string {
  const a = computePseudoHash(`nonce-a-${epoch}`);
  const b = computePseudoHash(`nonce-b-${epoch * 7 + 3}`);
  return `${a}${b}`.slice(0, 16);
}

function buildFrameSignature(state: SimulatorState): string {
  const t = state.telemetry;
  return computePseudoHash(
    JSON.stringify({
      p: state.provider,
      r: state.rotate180,
      off: state.offlineMode,
      st: state.staleData,
      p1: t.primaryPct,
      p2: t.secondaryPct,
      rs1: t.primaryRemainingSeconds,
      rs2: t.secondaryRemainingSeconds,
      ex: t.extraMetrics,
    })
  );
}

export function createInitialSimulatorState(): SimulatorState {
  const base: SimulatorState = {
    provider: 'Codex',
    rotate180: false,
    caseProfile: 'slim',
    offlineMode: false,
    secondsSincePcPush: 14,
    staleData: false,
    hmacValid: true,
    picoIp: '192.168.1.48',
    partialCount: 2,
    lastRefreshKind: 'PARTIAL',
    lastReply: 'MONO PARTIAL 3 412ms',
    lastNonceHex: '8a4f1c92d03e7b11',
    lastFrameHash: '',
    renderEpoch: 1,
    watchdogStallSeconds: 10,
    watchdogFailures: 0,
    weather: {
      location: 'PERTH / AWST',
      tempC: 23,
      highC: 27,
      condition: 'Clear',
      humidityPct: 48,
      windKmh: 14,
      timeLabel: '2:32 PM',
      dateLabel: 'TUE 14',
    },
    telemetry: {
      primaryPct: 76,
      secondaryPct: 63,
      primaryLabel: '5 HOUR',
      secondaryLabel: 'WEEKLY',
      primaryReset: 'Resets in 2h 13m',
      primaryResetTime: '4:45 PM',
      secondaryReset: 'Resets in 3d 12h',
      secondaryResetTime: 'Sat 2:32 AM',
      primaryRemainingSeconds: 2 * 3600 + 13 * 60,
      secondaryRemainingSeconds: (3 * 24 + 12) * 3600,
      burnRatePerHr: 14,
      sparkline: [5, 5, 5, 5, 6, 11, 5, 4, 4, 4, 5, 11],
      extraMetrics: {
        geminiCalls: 42,
        geminiTokens: 136542,
        geminiReset: 'Resets in 9h 28m',
        geminiLastEvent: '2:31 PM',
        antigravityGemini5h: 84,
        antigravityGeminiWk: 62,
        antigravityClaude5h: 47,
        antigravityClaudeWk: 73,
        antigravityGemini5hRemainingSec: 7980,
        antigravityGeminiWkRemainingSec: 302400,
        antigravityClaude5hRemainingSec: 11700,
        antigravityClaudeWkRemainingSec: 439200,
        t3LeftLabel: 'TODAY',
        t3LeftCost: '$11.83',
        t3RightLabel: '30 DAYS',
        t3RightCost: '$85.37',
        t3Status: 'CACHED',
        t3Footer: '21.3M tokens  /  Updated 15 Dec 2:32 PM',
        githubRestLeft: 4186,
        githubRestTotal: 5000,
        githubRestReset: 'Resets in 0h 36m',
        githubGraphqlLeft: 2790,
        githubGraphqlTotal: 5000,
        githubGraphqlReset: 'Resets in 0h 25m',
        copilotLeftLabel: 'CHAT',
        copilotLeftValue: 143,
        copilotLeftTotal: 200,
        copilotRightLabel: 'COMPLETIONS',
        copilotRightValue: 1680,
        copilotRightTotal: 2000,
        copilotReset: 'Resets in 17d 9h',
      },
    },
    logs: [
      {
        id: 1,
        kind: 'info',
        text: '[PicoGuard] Monitoring %LOCALAPPDATA%\\EinkDisplay\\status.txt (10s poll, 3m stall limit)',
      },
      {
        id: 2,
        kind: 'packet',
        text: '[UDP :48296] INK2 broadcast (52 B) → Pico 192.168.1.48 verified via HMAC-SHA256',
      },
      {
        id: 3,
        kind: 'success',
        text: '[TCP :48296] Sent 4,777 B (4,736 B 1-bit + 9 B footer + 32 B HMAC) → MONO PARTIAL 3 412ms',
      },
    ],
  };
  base.lastFrameHash = buildFrameSignature(base);
  return base;
}

function appendLogs(
  existing: ConsoleEntry[],
  entries: Omit<ConsoleEntry, 'id'>[]
): ConsoleEntry[] {
  let nextId = existing.length > 0 ? existing[existing.length - 1].id + 1 : 1;
  const added = entries.map((e) => ({ ...e, id: nextId++ }));
  return [...existing, ...added].slice(-40);
}

function performFramePush(
  prev: SimulatorState,
  candidate: SimulatorState,
  commandLogs: Omit<ConsoleEntry, 'id'>[]
): SimulatorState {
  const epoch = prev.renderEpoch + 1;
  const nonce = nextNonce(epoch);

  if (!candidate.hmacValid) {
    return {
      ...candidate,
      renderEpoch: epoch,
      lastNonceHex: nonce,
      lastRefreshKind: 'ERROR',
      lastReply: 'AUTH ERR (pair.bin mismatch)',
      logs: appendLogs(prev.logs, [
        ...commandLogs,
        {
          kind: 'packet',
          text: `[TCP :48296] Challenge nonce=${nonce} (48 B) ← ${candidate.picoIp}`,
        },
        {
          kind: 'error',
          text: '[TCP :48296] Pico rejected 4,777 B frame: HMAC-SHA256 mismatch (check 32-byte pair.bin)',
        },
      ]),
    };
  }

  const newHash = buildFrameSignature(candidate);
  const unchanged = newHash === prev.lastFrameHash && !prev.offlineMode;

  if (unchanged) {
    return {
      ...candidate,
      offlineMode: false,
      secondsSincePcPush: 0,
      watchdogStallSeconds: 0,
      renderEpoch: epoch,
      lastNonceHex: nonce,
      lastRefreshKind: 'SKIP',
      lastReply: 'SKIP',
      logs: appendLogs(prev.logs, [
        ...commandLogs,
        {
          kind: 'packet',
          text: `[TCP :48296] Sent ${SIGNED_TCP_BYTES.toLocaleString()} B (nonce=${nonce}) → ${candidate.picoIp}`,
        },
        {
          kind: 'info',
          text: '[Pico] Frame identical to active buffer → SKIP (0 ms panel wear)',
        },
      ]),
    };
  }

  const nextPartial = prev.partialCount + 1;
  const mustFullRefresh = nextPartial > MAX_PARTIAL_BEFORE_FULL || prev.offlineMode;
  const finalPartialCount = mustFullRefresh ? 0 : nextPartial;
  const reply = mustFullRefresh
    ? 'MONO FULL 1840ms'
    : `MONO PARTIAL ${((epoch % 4) + 2)} ${340 + (epoch % 5) * 28}ms`;

  return {
    ...candidate,
    offlineMode: false,
    secondsSincePcPush: 0,
    watchdogStallSeconds: 0,
    partialCount: finalPartialCount,
    lastFrameHash: newHash,
    renderEpoch: epoch,
    lastNonceHex: nonce,
    lastRefreshKind: mustFullRefresh ? 'FULL' : 'PARTIAL',
    lastReply: reply,
    logs: appendLogs(prev.logs, [
      ...commandLogs,
      {
        kind: 'packet',
        text: `[TCP :48296] Challenge 48 B (nonce=${nonce}) → Frame ${SIGNED_TCP_BYTES.toLocaleString()} B signed`,
      },
      {
        kind: 'success',
        text: mustFullRefresh
          ? `[Pico] ${reply} (anti-ghosting display_Base reset after ${MAX_PARTIAL_BEFORE_FULL} partials)`
          : `[Pico] ${reply} (partial ${finalPartialCount}/${MAX_PARTIAL_BEFORE_FULL})`,
      },
    ]),
  };
}

function normalizeProvider(raw: string): ProviderId | null {
  const lower = raw.trim().toLowerCase();
  const map: Record<string, ProviderId> = {
    codex: 'Codex',
    claude: 'Claude',
    'claude-code': 'Claude',
    opencode: 'OpenCode',
    'opencode-go': 'OpenCode',
    t3code: 'T3Code',
    't3-code': 'T3Code',
    t3: 'T3Code',
    gemini: 'Gemini',
    antigravity: 'Antigravity',
    github: 'GitHub',
    copilot: 'Copilot',
  };
  return map[lower] ?? null;
}

export function executeSimulatorCommand(
  state: SimulatorState,
  rawCommand: string
): SimulatorState {
  const cmd = rawCommand.trim();
  if (!cmd) return state;

  const cmdLog: Omit<ConsoleEntry, 'id'> = { kind: 'command', text: `PS> ${cmd}` };
  const lower = cmd.toLowerCase();

  if (lower === 'clear' || lower === 'cls') {
    return { ...state, logs: [] };
  }

  if (lower === 'help' || lower === '?') {
    return {
      ...state,
      logs: appendLogs(state.logs, [
        cmdLog,
        {
          kind: 'info',
          text: 'Commands: Dashboard.ps1 -Provider <Codex|Claude|OpenCode|T3Code|Gemini|Antigravity|GitHub|Copilot> [-Rotate180] [-Send]',
        },
        {
          kind: 'info',
          text: 'Shortcuts: discover | push | set quota <5h%> <wk%> | rotate | offline | watchdog | status | clear',
        },
      ]),
    };
  }

  if (lower === 'discover') {
    return {
      ...state,
      hmacValid: true,
      logs: appendLogs(state.logs, [
        cmdLog,
        {
          kind: 'packet',
          text: `[UDP 255.255.255.255:48296] TX ${UDP_DISCOVERY_BYTES} B ("INK2" + 16 B GUID + HMAC-SHA256)`,
        },
        {
          kind: 'success',
          text: `[UDP :48296] RX 32 B HMAC("here" + query) from ${state.picoIp} → cached to ip.txt`,
        },
      ]),
    };
  }

  if (lower === 'offline') {
    const epoch = state.renderEpoch + 1;
    return {
      ...state,
      offlineMode: true,
      secondsSincePcPush: 95,
      partialCount: 0,
      lastRefreshKind: 'OFFLINE',
      lastReply: 'OFFLINE WEATHER CLOCK',
      renderEpoch: epoch,
      logs: appendLogs(state.logs, [
        cmdLog,
        {
          kind: 'warn',
          text: '[Pico] 95 s since last PC push (> 90 s threshold) → invoking offline.py',
        },
        {
          kind: 'info',
          text: `[Open-Meteo] ${state.weather.location} · ${state.weather.tempC}°C (High ${state.weather.highC}°C) · ${state.weather.humidityPct}% RH · ${state.weather.windKmh} km/h`,
        },
      ]),
    };
  }

  if (lower === 'watchdog') {
    const nextFailures = Math.min(state.watchdogFailures + 1, 6);
    const backoffSec = 5 * nextFailures;
    const stopped = nextFailures >= 6;
    return {
      ...state,
      watchdogStallSeconds: 180,
      watchdogFailures: nextFailures,
      logs: appendLogs(state.logs, [
        cmdLog,
        {
          kind: 'warn',
          text: '[PicoGuard] status.txt unchanged for 18 × 10 s checks (3 min stall) → recycling Monitor.ps1',
        },
        {
          kind: stopped ? 'error' : 'info',
          text: stopped
            ? '[PicoGuard] Hit 6 consecutive short failures; halted retries. Check startup.log and relaunch Pico Usage.'
            : `[PicoGuard] Scheduled restart #${nextFailures}/6 after ${backoffSec} s backoff (PICO_GUARD=1).`,
        },
      ]),
    };
  }

  if (lower === 'status') {
    return {
      ...state,
      logs: appendLogs(state.logs, [
        cmdLog,
        {
          kind: 'info',
          text: `Provider=${state.provider} Rotate180=${state.rotate180} Offline=${state.offlineMode} Partials=${state.partialCount}/${MAX_PARTIAL_BEFORE_FULL} Last="${state.lastReply}" IP=${state.picoIp}`,
        },
      ]),
    };
  }

  if (lower === 'rotate') {
    const nextState: SimulatorState = {
      ...state,
      rotate180: !state.rotate180,
      hmacValid: true,
      offlineMode: false,
    };
    return performFramePush(state, nextState, [
      cmdLog,
      {
        kind: 'info',
        text: `[Monitor.ps1] rotate.flag ${nextState.rotate180 ? 'created (180°)' : 'removed (0°)'}`,
      },
    ]);
  }

  if (lower === 'push') {
    const nextState: SimulatorState = {
      ...state,
      hmacValid: true,
      offlineMode: false,
    };
    return performFramePush(state, nextState, [cmdLog]);
  }

  // Preset commands
  if (lower.startsWith('preset ')) {
    const presetId = lower.slice('preset '.length).trim();
    if (presetId === 'codex-healthy') {
      const next: SimulatorState = {
        ...state,
        provider: 'Codex',
        offlineMode: false,
        staleData: false,
        hmacValid: true,
        watchdogFailures: 0,
        telemetry: {
          ...state.telemetry,
          primaryPct: 76,
          secondaryPct: 63,
          burnRatePerHr: 14,
          sparkline: [5, 5, 5, 5, 6, 11, 5, 4, 4, 4, 5, 11],
        },
      };
      return performFramePush(state, next, [cmdLog]);
    }
    if (presetId === 'codex-low') {
      const next: SimulatorState = {
        ...state,
        provider: 'Codex',
        offlineMode: false,
        staleData: false,
        hmacValid: true,
        telemetry: {
          ...state.telemetry,
          primaryPct: 6,
          secondaryPct: 54,
          burnRatePerHr: 19,
          sparkline: [5, 7, 9, 12, 14, 15, 18, 17, 20, 19, 22, 19],
        },
      };
      return performFramePush(state, next, [cmdLog]);
    }
    if (presetId === 'claude-stale') {
      const next: SimulatorState = {
        ...state,
        provider: 'Claude',
        offlineMode: false,
        staleData: true,
        hmacValid: true,
        telemetry: {
          ...state.telemetry,
          primaryPct: 58,
          secondaryPct: 82,
          burnRatePerHr: 14,
        },
      };
      return performFramePush(state, next, [
        cmdLog,
        {
          kind: 'warn',
          text: `[ClaudeAllowance.ps1] claude-usage.json age > ${CLAUDE_STALE_SECONDS} s → rendering STALE flag`,
        },
      ]);
    }
    if (presetId === 'hmac-fail') {
      const next: SimulatorState = {
        ...state,
        hmacValid: false,
        offlineMode: false,
      };
      return performFramePush(state, next, [cmdLog]);
    }
  }

  // set quota <r1> <r2>
  const quotaMatch = /^set\s+quota\s+(\d{1,3})\s+(\d{1,3})$/i.exec(cmd);
  if (quotaMatch) {
    const r1 = Math.max(0, Math.min(100, Number(quotaMatch[1])));
    const r2 = Math.max(0, Math.min(100, Number(quotaMatch[2])));
    const next: SimulatorState = {
      ...state,
      offlineMode: false,
      hmacValid: true,
      staleData: false,
      telemetry: {
        ...state.telemetry,
        primaryPct: r1,
        secondaryPct: r2,
      },
    };
    return performFramePush(state, next, [
      cmdLog,
      {
        kind: 'info',
        text: `[Dashboard.ps1] Updated gauges → 5h=${r1}% weekly=${r2}%`,
      },
    ]);
  }

  // Dashboard.ps1 -Provider <name> [-Rotate180] [-Send]
  if (lower.includes('dashboard.ps1')) {
    const provMatch = /-provider\s+([a-z0-9-]+)/i.exec(cmd);
    const parsedProvider = provMatch ? normalizeProvider(provMatch[1]) : state.provider;
    if (provMatch && !parsedProvider) {
      return {
        ...state,
        logs: appendLogs(state.logs, [
          cmdLog,
          {
            kind: 'error',
            text: `ValidateSet error: "${provMatch[1]}" is not in {Codex, Claude, OpenCode, T3Code, Gemini, Antigravity, GitHub, Copilot}.`,
          },
        ]),
      };
    }

    const wantsRotate = /-rotate180\b/i.test(cmd);
    const wantsSend = /-send\b/i.test(cmd);
    const next: SimulatorState = {
      ...state,
      provider: parsedProvider ?? state.provider,
      rotate180: wantsRotate ? true : state.rotate180,
      offlineMode: false,
      staleData: false,
      hmacValid: true,
      telemetry:
        parsedProvider === 'Claude' && state.provider !== 'Claude'
          ? { ...state.telemetry, primaryPct: 58, secondaryPct: 82 }
          : parsedProvider === 'Codex' && state.provider !== 'Codex'
            ? { ...state.telemetry, primaryPct: 76, secondaryPct: 63 }
            : parsedProvider === 'OpenCode' && state.provider !== 'OpenCode'
              ? { ...state.telemetry, primaryPct: 76, secondaryPct: 63, burnRatePerHr: 26.2 }
              : state.telemetry,
    };

    if (!wantsSend) {
      return {
        ...next,
        renderEpoch: state.renderEpoch + 1,
        lastFrameHash: buildFrameSignature(next),
        logs: appendLogs(state.logs, [
          cmdLog,
          {
            kind: 'info',
            text: `[Dashboard.ps1] Rendered 296×128 preview to dashboard.png for ${next.provider} (omit -Send = local PNG only)`,
          },
        ]),
      };
    }

    return performFramePush(state, next, [
      cmdLog,
      {
        kind: 'info',
        text: `[Dashboard.ps1] Rendered ${next.provider} (296×128, ${BITMAP_BYTES} B + ${FOOTER_BYTES} B footer)`,
      },
    ]);
  }

  return {
    ...state,
    logs: appendLogs(state.logs, [
      cmdLog,
      {
        kind: 'error',
        text: `Unknown command "${cmd}". Type "help" for supported QuotaInk commands.`,
      },
    ]),
  };
}
