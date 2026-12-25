import { describe, expect, it } from 'vitest';
import {
  BITMAP_BYTES,
  createInitialSimulatorState,
  executeSimulatorCommand,
  FOOTER_BYTES,
  FRAME_HEIGHT,
  FRAME_WIDTH,
  HMAC_BYTES,
  MAX_PARTIAL_BEFORE_FULL,
  OFFLINE_FALLBACK_SECONDS,
  PAYLOAD_BYTES,
  SIGNED_TCP_BYTES,
  UDP_DISCOVERY_BYTES,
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
