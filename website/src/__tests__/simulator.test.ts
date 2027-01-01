import { describe, expect, it } from 'vitest';
import {
  BITMAP_BYTES,
  computeWindowPace,
  createInitialSimulatorState,
  executeSimulatorCommand,
  FIVE_HOUR_WINDOW_SECONDS,
  FOOTER_BYTES,
  FRAME_HEIGHT,
  FRAME_WIDTH,
  HMAC_BYTES,
  MAX_PARTIAL_BEFORE_FULL,
  OFFLINE_FALLBACK_SECONDS,
  PAYLOAD_BYTES,
  SIGNED_TCP_BYTES,
  UDP_DISCOVERY_BYTES,
  PACE_DEADBAND_PCT,
  WEEKLY_WINDOW_SECONDS,
} from '../lib/simulator';

describe('QuotaInk E-Ink & LAN Simulator engine', () => {
  it('enforces exact verified frame and packet byte constants', () => {
    expect(FRAME_WIDTH).toBe(296);
    expect(FRAME_HEIGHT).toBe(128);
    expect(BITMAP_BYTES).toBe((FRAME_WIDTH * FRAME_HEIGHT) / 8);
    expect(BITMAP_BYTES).toBe(4736);
    expect(FOOTER_BYTES).toBe(9);
    expect(PAYLOAD_BYTES).toBe(4745);
    expect(HMAC_BYTES).toBe(32);
    expect(SIGNED_TCP_BYTES).toBe(4777);
    expect(UDP_DISCOVERY_BYTES).toBe(52);
    expect(MAX_PARTIAL_BEFORE_FULL).toBe(5);
    expect(OFFLINE_FALLBACK_SECONDS).toBe(90);
  });

  it('initializes online on Codex with valid HMAC state', () => {
    const state = createInitialSimulatorState();
    expect(state.provider).toBe('Codex');
    expect(state.offlineMode).toBe(false);
    expect(state.hmacValid).toBe(true);
    expect(state.lastFrameHash).not.toBe('');
  });

  it('switches providers via Dashboard.ps1 -Provider ... -Send and validates allowed providers', () => {
    const initial = createInitialSimulatorState();
    const next = executeSimulatorCommand(
      initial,
      'Dashboard.ps1 -Provider Antigravity -Send'
    );
    expect(next.provider).toBe('Antigravity');
    expect(next.lastRefreshKind).toBe('PARTIAL');
    expect(next.renderEpoch).toBeGreaterThan(initial.renderEpoch);

    // Local preview without -Send should not trigger TCP push
    const localOnly = executeSimulatorCommand(
      next,
      'Dashboard.ps1 -Provider GitHub'
    );
    expect(localOnly.provider).toBe('GitHub');
    expect(localOnly.logs[localOnly.logs.length - 1]?.text).toContain('dashboard.png');

    // Invalid ValidateSet provider produces error without mutating active provider
    const invalid = executeSimulatorCommand(
      localOnly,
      'Dashboard.ps1 -Provider NonExistent -Send'
    );
    expect(invalid.provider).toBe('GitHub');
    expect(invalid.logs[invalid.logs.length - 1]?.kind).toBe('error');
  });

  it('returns SKIP on unchanged frame push and triggers MONO FULL after 5 partial updates', () => {
    let state = createInitialSimulatorState();

    // Unchanged frame -> SKIP
    state = executeSimulatorCommand(state, 'push');
    expect(state.lastRefreshKind).toBe('SKIP');
    expect(state.lastReply).toBe('SKIP');

    // Start from partialCount = 0 by pushing until FULL rollover
    state = { ...state, partialCount: 0 };
    for (let i = 1; i <= MAX_PARTIAL_BEFORE_FULL; i += 1) {
      state = executeSimulatorCommand(state, `set quota ${10 + i * 5} 80`);
      expect(state.lastRefreshKind).toBe('PARTIAL');
      expect(state.partialCount).toBe(i);
    }

    // 6th distinct update must trigger anti-ghosting MONO FULL and reset counter to 0
    state = executeSimulatorCommand(state, 'set quota 95 80');
    expect(state.lastRefreshKind).toBe('FULL');
    expect(state.lastReply).toContain('MONO FULL');
    expect(state.partialCount).toBe(0);
  });

  it('supports discover, rotate, offline fallback, presets, watchdog circuit breaker, and clear', () => {
    let state = createInitialSimulatorState();

    state = executeSimulatorCommand(state, 'discover');
    expect(state.logs[state.logs.length - 1]?.text).toContain('ip.txt');

    state = executeSimulatorCommand(state, 'rotate');
    expect(state.rotate180).toBe(true);

    // Clamp > 100 quota input
    state = executeSimulatorCommand(state, 'set quota 150 45');
    expect(state.telemetry.primaryPct).toBe(100);
    expect(state.telemetry.secondaryPct).toBe(45);

    // Offline weather clock > 90 s
    state = executeSimulatorCommand(state, 'offline');
    expect(state.offlineMode).toBe(true);
    expect(state.secondsSincePcPush).toBeGreaterThan(OFFLINE_FALLBACK_SECONDS);
    expect(state.lastRefreshKind).toBe('OFFLINE');

    // Claude stale preset
    state = executeSimulatorCommand(state, 'preset claude-stale');
    expect(state.provider).toBe('Claude');
    expect(state.staleData).toBe(true);

    // HMAC auth failure preset
    state = executeSimulatorCommand(state, 'preset hmac-fail');
    expect(state.hmacValid).toBe(false);
    expect(state.lastRefreshKind).toBe('ERROR');

    // PicoGuard watchdog 6-failure circuit breaker
    for (let i = 0; i < 6; i += 1) {
      state = executeSimulatorCommand(state, 'watchdog');
    }
    expect(state.watchdogFailures).toBe(6);
    expect(state.logs[state.logs.length - 1]?.kind).toBe('error');

    // Help & clear
    state = executeSimulatorCommand(state, 'help');
    expect(state.logs[state.logs.length - 1]?.text).toContain('discover');
    state = executeSimulatorCommand(state, 'clear');
    expect(state.logs).toHaveLength(0);
  });
});


describe('computeWindowPace schedule status', () => {
  const H = 3600;

  it('exports the pace constants', () => {
    expect(FIVE_HOUR_WINDOW_SECONDS).toBe(18000);
    expect(WEEKLY_WINDOW_SECONDS).toBe(604800);
    expect(PACE_DEADBAND_PCT).toBe(2);
  });

  it('is BEHIND when halfway through the week with 70% left (30% used)', () => {
    const pace = computeWindowPace(70, 3.5 * 86400, WEEKLY_WINDOW_SECONDS);
    expect(pace).not.toBeNull();
    expect(pace?.timeLeftFraction).toBe(0.5);
    expect(pace?.expectedLeftPct).toBe(50);
    expect(pace?.deltaPct).toBe(-20);
    expect(pace?.status).toBe('BEHIND');
    expect(pace?.label).toBe('BEHIND -20%');
  });

  it('matches the OpenCode example: 97% left with 2d 4h remaining', () => {
    const pace = computeWindowPace(97, 52 * H, WEEKLY_WINDOW_SECONDS);
    expect(pace?.status).toBe('BEHIND');
    expect(pace?.roundedDelta).toBe(-66);
    expect(pace?.label).toBe('BEHIND -66%');
  });

  it('is AHEAD with 6% left and 2h 13m remaining of 5h', () => {
    const pace = computeWindowPace(6, 7980, FIVE_HOUR_WINDOW_SECONDS);
    expect(pace?.status).toBe('AHEAD');
    expect(pace?.roundedDelta).toBe(38);
    expect(pace?.label).toBe('AHEAD +38%');
  });

  it('is ON PACE within the +/-2% deadband', () => {
    const exact = computeWindowPace(50, 3.5 * 86400, WEEKLY_WINDOW_SECONDS);
    expect(exact?.deltaPct).toBe(0);
    expect(exact?.status).toBe('ON PACE');
    expect(exact?.label).toBe('ON PACE');

    const slightlyBehind = computeWindowPace(51.5, 3.5 * 86400, WEEKLY_WINDOW_SECONDS);
    expect(slightlyBehind?.deltaPct).toBeCloseTo(-1.5);
    expect(slightlyBehind?.status).toBe('ON PACE');

    const slightlyAhead = computeWindowPace(48.5, 3.5 * 86400, WEEKLY_WINDOW_SECONDS);
    expect(slightlyAhead?.status).toBe('ON PACE');
  });

  it('flips status exactly at the deadband boundary', () => {
    expect(computeWindowPace(52, 3.5 * 86400, WEEKLY_WINDOW_SECONDS)?.status).toBe('BEHIND');
    expect(computeWindowPace(52, 3.5 * 86400, WEEKLY_WINDOW_SECONDS)?.label).toBe('BEHIND -2%');
    expect(computeWindowPace(48, 3.5 * 86400, WEEKLY_WINDOW_SECONDS)?.status).toBe('AHEAD');
    expect(computeWindowPace(48, 3.5 * 86400, WEEKLY_WINDOW_SECONDS)?.label).toBe('AHEAD +2%');
  });

  it('clamps out-of-range inputs', () => {
    // remaining > window -> fraction clamps to 1
    const over = computeWindowPace(90, 2 * FIVE_HOUR_WINDOW_SECONDS, FIVE_HOUR_WINDOW_SECONDS);
    expect(over?.timeLeftFraction).toBe(1);
    expect(over?.expectedLeftPct).toBe(100);
    expect(over?.status).toBe('AHEAD');
    expect(over?.label).toBe('AHEAD +10%');

    // leftPct > 100 and < 0 clamp
    const high = computeWindowPace(150, 0.5 * FIVE_HOUR_WINDOW_SECONDS, FIVE_HOUR_WINDOW_SECONDS);
    expect(high?.deltaPct).toBe(-50);
    const low = computeWindowPace(-20, 0.5 * FIVE_HOUR_WINDOW_SECONDS, FIVE_HOUR_WINDOW_SECONDS);
    expect(low?.deltaPct).toBe(50);

    // zero remaining -> fraction 0
    const zero = computeWindowPace(10, 0, FIVE_HOUR_WINDOW_SECONDS);
    expect(zero?.timeLeftFraction).toBe(0);
    expect(zero?.status).toBe('BEHIND');
  });

  it('returns null for invalid inputs', () => {
    expect(computeWindowPace(50, 100, 0)).toBeNull();
    expect(computeWindowPace(50, 100, -5)).toBeNull();
    expect(computeWindowPace(50, -1, 1000)).toBeNull();
    expect(computeWindowPace(Number.NaN, 100, 1000)).toBeNull();
    expect(computeWindowPace(50, Number.NaN, 1000)).toBeNull();
    expect(computeWindowPace(50, 100, Number.NaN)).toBeNull();
    expect(computeWindowPace(50, Number.POSITIVE_INFINITY, 1000)).toBeNull();
    expect(computeWindowPace(50, 100, Number.POSITIVE_INFINITY)).toBeNull();
  });

  it('seeds default telemetry remaining seconds and derives default paces', () => {
    const state = createInitialSimulatorState();
    expect(state.telemetry.primaryRemainingSeconds).toBe(7980);
    expect(state.telemetry.secondaryRemainingSeconds).toBe(302400);

    const primary = computeWindowPace(
      state.telemetry.primaryPct,
      state.telemetry.primaryRemainingSeconds,
      FIVE_HOUR_WINDOW_SECONDS
    );
    expect(primary?.label).toBe('BEHIND -32%');
    const secondary = computeWindowPace(
      state.telemetry.secondaryPct,
      state.telemetry.secondaryRemainingSeconds,
      WEEKLY_WINDOW_SECONDS
    );
    expect(secondary?.timeLeftFraction).toBe(0.5);
    expect(secondary?.label).toBe('BEHIND -13%');

    const low = executeSimulatorCommand(state, 'preset codex-low');
    const lowPace = computeWindowPace(
      low.telemetry.primaryPct,
      low.telemetry.primaryRemainingSeconds,
      FIVE_HOUR_WINDOW_SECONDS
    );
    expect(lowPace?.label).toBe('AHEAD +38%');
  });

  it('invalidates the frame hash when remaining seconds change', () => {
    const state = createInitialSimulatorState();
    const changed = executeSimulatorCommand(
      { ...state, telemetry: { ...state.telemetry, primaryRemainingSeconds: 3600 } },
      'push'
    );
    expect(changed.lastRefreshKind).not.toBe('SKIP');
    expect(changed.lastFrameHash).not.toBe(state.lastFrameHash);
  });

  it('switches to OpenCode Go via Dashboard.ps1 -Provider OpenCode -Send', () => {
    const initial = createInitialSimulatorState();
    const claude = executeSimulatorCommand(initial, 'Dashboard.ps1 -Provider Claude -Send');
    const next = executeSimulatorCommand(claude, 'Dashboard.ps1 -Provider OpenCode -Send');
    expect(next.provider).toBe('OpenCode');
    expect(next.lastRefreshKind).not.toBe('ERROR');
    expect(next.telemetry.primaryPct).toBe(76);
    expect(next.telemetry.secondaryPct).toBe(63);
    expect(next.telemetry.burnRatePerHr).toBe(26.2);

    const alias = executeSimulatorCommand(initial, 'Dashboard.ps1 -Provider opencode-go -Send');
    expect(alias.provider).toBe('OpenCode');
  });

  it('switches to T3 Code via Dashboard.ps1 -Provider T3Code -Send and exposes spend metrics', () => {
    const initial = createInitialSimulatorState();
    const next = executeSimulatorCommand(initial, 'Dashboard.ps1 -Provider T3Code -Send');
    expect(next.provider).toBe('T3Code');
    expect(next.lastRefreshKind).not.toBe('ERROR');
    const ex = next.telemetry.extraMetrics;
    expect(ex.t3LeftLabel).toBe('TODAY');
    expect(ex.t3LeftCost).toBe('$11.83');
    expect(ex.t3RightLabel).toBe('30 DAYS');
    expect(ex.t3RightCost).toBe('$85.37');
    expect(ex.t3Status).toBe('CACHED');
    expect(ex.t3Footer).toBe('21.3M tokens  /  Updated 15 Dec 2:32 PM');

    expect(executeSimulatorCommand(initial, 'Dashboard.ps1 -Provider t3-code -Send').provider).toBe(
      'T3Code'
    );
    expect(executeSimulatorCommand(initial, 'Dashboard.ps1 -Provider t3 -Send').provider).toBe(
      'T3Code'
    );
  });

  it('derives the 4 default Antigravity pace states (BEHIND, BEHIND, AHEAD, ON PACE)', () => {
    const ex = createInitialSimulatorState().telemetry.extraMetrics;
    expect(
      computeWindowPace(
        ex.antigravityGemini5h,
        ex.antigravityGemini5hRemainingSec,
        FIVE_HOUR_WINDOW_SECONDS
      )?.status
    ).toBe('BEHIND');
    expect(
      computeWindowPace(
        ex.antigravityGeminiWk,
        ex.antigravityGeminiWkRemainingSec,
        WEEKLY_WINDOW_SECONDS
      )?.status
    ).toBe('BEHIND');
    expect(
      computeWindowPace(
        ex.antigravityClaude5h,
        ex.antigravityClaude5hRemainingSec,
        FIVE_HOUR_WINDOW_SECONDS
      )?.status
    ).toBe('AHEAD');
    expect(
      computeWindowPace(
        ex.antigravityClaudeWk,
        ex.antigravityClaudeWkRemainingSec,
        WEEKLY_WINDOW_SECONDS
      )?.status
    ).toBe('ON PACE');
  });
});
