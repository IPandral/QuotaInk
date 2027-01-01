import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ARCHITECTURE_NODES,
  CAPABILITIES,
  ENCLOSURE_VARIANTS,
  GPIO_PINOUT,
  HERO_KEY_METRICS,
  PROTOCOL_BUDGET_METRICS,
  PROVIDERS,
  REFERENCE_ITEMS,
  TIMING_METRICS,
} from '../data/quotaink';

const REPO_ROOT = path.resolve(process.cwd(), '..');

function expectUniqueIds(items: { id: string }[]) {
  const ids = items.map((item) => item.id);
  expect(new Set(ids).size).toBe(ids.length);
}

describe('QuotaInk verified repository dataset integrity', () => {
  it('contains all 8 committed providers with unique IDs', () => {
    expectUniqueIds(PROVIDERS);
    expect(PROVIDERS.map((p) => p.id)).toEqual([
      'Codex',
      'Claude',
      'OpenCode',
      'T3Code',
      'Gemini',
      'Antigravity',
      'GitHub',
      'Copilot',
    ]);
  });

  it('has unique IDs and non-empty verified data across all sections', () => {
    expectUniqueIds(CAPABILITIES);
    expectUniqueIds(ARCHITECTURE_NODES);
    expectUniqueIds(PROTOCOL_BUDGET_METRICS);
    expectUniqueIds(TIMING_METRICS);
    expectUniqueIds(ENCLOSURE_VARIANTS);
    expectUniqueIds(REFERENCE_ITEMS);
    expect(HERO_KEY_METRICS.length).toBe(6);
    expect(GPIO_PINOUT.length).toBe(7);
  });

  it('preserves exact protocol byte arithmetic (4,736 + 9 = 4,745; + 32 = 4,777)', () => {
    const byId = new Map(PROTOCOL_BUDGET_METRICS.map((m) => [m.id, m.bytes]));
    expect(byId.get('mono-buffer')).toBe(4736);
    expect(byId.get('footer')).toBe(9);
    expect(byId.get('tcp-payload')).toBe(4745);
    expect(byId.get('pair-key')).toBe(32);
    expect(byId.get('tcp-signed')).toBe(4777);
    expect((byId.get('mono-buffer') ?? 0) + (byId.get('footer') ?? 0)).toBe(
      byId.get('tcp-payload')
    );
    expect((byId.get('tcp-payload') ?? 0) + (byId.get('pair-key') ?? 0)).toBe(
      byId.get('tcp-signed')
    );
  });

  it('links only to files that actually exist in the repository', () => {
    const referencedPaths = new Set<string>();

    for (const p of PROVIDERS) {
      referencedPaths.add(p.docPath);
      for (const script of p.collectorScripts) referencedPaths.add(script);
    }
    for (const c of CAPABILITIES) referencedPaths.add(c.sourcePath);
    for (const node of ARCHITECTURE_NODES) {
      for (const f of node.files) referencedPaths.add(f.path);
    }
    for (const m of PROTOCOL_BUDGET_METRICS) referencedPaths.add(m.sourcePath);
    for (const t of TIMING_METRICS) referencedPaths.add(t.sourcePath);
    for (const e of ENCLOSURE_VARIANTS) {
      referencedPaths.add(e.zipPath);
      referencedPaths.add(e.guidePath);
    }
    for (const r of REFERENCE_ITEMS) referencedPaths.add(r.sourcePath);

    const missing: string[] = [];
    for (const relPath of referencedPaths) {
      const fullPath = path.join(REPO_ROOT, relPath);
      if (!fs.existsSync(fullPath)) {
        missing.push(relPath);
      }
    }

    expect(missing).toEqual([]);
  });
});
