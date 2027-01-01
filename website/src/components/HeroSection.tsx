import { useState } from 'react';
import {
  ArrowDownRight,
  Check,
  Copy,
  Download,
  ExternalLink,
  Github,
  Play,
  Tag,
  Terminal,
} from 'lucide-react';
import { useRelease } from '../context/ReleaseContext';
import {
  AI_INSTALL_PROMPT,
  HERO_KEY_METRICS,
  REPO_URL,
} from '../data/quotaink';

interface HeroTab {
  id: string;
  label: string;
  subtitle: string;
  code: string;
}

const HERO_TABS: HeroTab[] = [
  {
    id: 'ai-install',
    label: 'AI Install Prompt',
    subtitle: 'Paste into an AI coding assistant with web access',
    code: AI_INSTALL_PROMPT,
  },
  {
    id: 'powershell',
    label: 'PowerShell 5.1',
    subtitle: 'Run from repo root on Windows (builds PicoGuard.exe + pair.bin)',
    code: `py -m pip install mpremote
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\\Install.ps1
if (!(Test-Path firmware\\settings.py)) {
  Copy-Item firmware\\settings.example.py firmware\\settings.py
}`,
  },
  {
    id: 'micropython',
    label: 'mpremote Flash',
    subtitle: 'Copy 7 files to Pico 2 W flash (install main.py last)',
    code: `py -m mpremote connect list
$display = "$env:LOCALAPPDATA\\EinkDisplay"
py -m mpremote connect COM3 fs cp \`
  "$display\\pair.bin" "$display\\glyphs.txt" \`
  firmware\\settings.py firmware\\epd_mono.py \`
  firmware\\offline.py firmware\\localclock.py firmware\\main.py :
py -m mpremote connect COM3 reset`,
  },
  {
    id: 'wire',
    label: 'LAN :48296 Frame',
    subtitle: 'Authenticated UDP discovery & TCP 1-bit frame wire layout',
    code: `# 1. UDP Broadcast Discovery (255.255.255.255:48296) — 52 bytes
TX: b"INK2" (4 B) || GUID (16 B) || HMAC-SHA256(key, query) (32 B)
RX: HMAC-SHA256(key, b"here" + query) (32 B) -> cache IPv4 to ip.txt

# 2. TCP Frame Push (:48296) — 4,777 bytes PC -> Pico
RX: nonce (16 B) || HMAC-SHA256(key, b"panel" + nonce) (32 B)  [48 B]
TX: bitmap_1bit (4,736 B) || footer (9 B) || HMAC (32 B)     [4,777 B]
RX: HMAC-SHA256(key, b"done" + nonce + reply) || "MONO PARTIAL 3 412ms"`,
  },
];

export function HeroSection() {
  const { release } = useRelease();
  const [activeTabId, setActiveTabId] = useState<string>(HERO_TABS[0].id);
  const [copied, setCopied] = useState(false);

  const activeTab = HERO_TABS.find((t) => t.id === activeTabId) ?? HERO_TABS[0];
  const downloadLabel = release.hasPublishedRelease
    ? `Download ${release.version}`
    : 'Download Latest';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeTab.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section id="top" className="relative border-b border-obsidian-700/80 pb-16 pt-12 sm:pt-16 lg:pt-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left column: Value prop & CTAs */}
          <div className="lg:col-span-6">
            <a
              href={release.releaseUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-obsidian-700 bg-obsidian-900/90 px-3 py-1 font-mono text-xs text-epaper-200 transition hover:border-signal-green/60 hover:text-epaper-50"
            >
              <span className="h-2 w-2 rounded-full bg-signal-green" />
              <Tag className="h-3.5 w-3.5 text-signal-green" />
              <span>
                {release.hasPublishedRelease
                  ? `Latest Release: ${release.version}`
                  : 'Tracking main · Release Sync Enabled'}
              </span>
              <ExternalLink className="h-3 w-3 text-epaper-300" />
            </a>

            <h1 className="mt-6 text-4xl font-bold tracking-tight text-epaper-50 sm:text-5xl lg:text-[3.35rem] lg:leading-[1.06]">
              Ambient e-ink telemetry for your{' '}
              <span className="underline decoration-signal-green/70 decoration-2 underline-offset-8">
                AI quota limits
              </span>
              .
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-epaper-300 sm:text-lg">
              QuotaInk turns a <strong className="font-semibold text-epaper-100">Raspberry Pi Pico 2 WH</strong> and a monochrome{' '}
              <strong className="font-semibold text-epaper-100">Waveshare 2.9&quot; (296×128)</strong> e-paper panel into a silent Wi-Fi desk gauge for Codex, Claude Code, OpenCode Go, T3 Code, Gemini CLI, Google Antigravity, GitHub CLI, and Copilot—with automatic 90-second offline weather clock fallback.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href={release.downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md bg-epaper-100 px-5 py-2.5 text-sm font-semibold text-obsidian-950 transition hover:bg-epaper-50"
              >
                <Download className="h-4 w-4" />
                <span>{downloadLabel}</span>
              </a>
              <a
                href="#simulator"
                className="inline-flex items-center gap-2 rounded-md border border-signal-green/50 bg-signal-green/10 px-4 py-2.5 text-sm font-semibold text-signal-green transition hover:bg-signal-green/20"
              >
                <Play className="h-4 w-4" />
                <span>Try Live Demo</span>
              </a>
              <a
                href={release.allReleasesUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border border-obsidian-700 bg-obsidian-900 px-4 py-2.5 text-sm font-medium text-epaper-200 transition hover:border-obsidian-600 hover:bg-obsidian-800"
              >
                <Tag className="h-4 w-4" />
                <span>Releases</span>
              </a>
              <a
                href={REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border border-obsidian-700 bg-obsidian-900 px-4 py-2.5 text-sm font-medium text-epaper-200 transition hover:border-obsidian-600 hover:bg-obsidian-800"
              >
                <Github className="h-4 w-4" />
                <span>GitHub</span>
              </a>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-xs text-epaper-300/80">
              <span className="inline-flex items-center gap-1.5">
                <ArrowDownRight className="h-3.5 w-3.5 text-signal-green" />
                RP2350 MicroPython + Windows PowerShell 5.1
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ArrowDownRight className="h-3.5 w-3.5 text-signal-green" />
                SKU 19408 Monochrome (not B V4 tri-colour)
              </span>
            </div>
          </div>

          {/* Right column: Multi-interface code/terminal switcher */}
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-xl border border-obsidian-700 bg-obsidian-900 shadow-bezel">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-obsidian-700 bg-obsidian-850 px-3 py-2.5">
                <div className="flex items-center gap-2 font-mono text-xs text-epaper-300">
                  <Terminal className="h-3.5 w-3.5 text-signal-green" />
                  <span>quotaink-interfaces</span>
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded border border-obsidian-700 bg-obsidian-900 px-2.5 py-1 font-mono text-xs text-epaper-200 transition hover:border-obsidian-600 hover:text-epaper-50"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-signal-green" />
                      <span className="text-signal-green">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div
                className="flex flex-wrap gap-1 border-b border-obsidian-700/80 bg-obsidian-900/70 px-3 py-2"
                role="tablist"
                aria-label="QuotaInk interface snippets"
              >
                {HERO_TABS.map((tab) => {
                  const active = tab.id === activeTab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        setActiveTabId(tab.id);
                        setCopied(false);
                      }}
                      className={`rounded px-2.5 py-1 font-mono text-xs transition ${
                        active
                          ? 'bg-epaper-100 font-semibold text-obsidian-950'
                          : 'text-epaper-300 hover:bg-obsidian-800 hover:text-epaper-50'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="px-4 py-3">
                <p className="mb-2.5 font-mono text-[11px] uppercase tracking-wider text-epaper-300/70">
                  {activeTab.subtitle}
                </p>
                <pre className="terminal-scroll overflow-x-auto rounded-lg border border-obsidian-700/70 bg-obsidian-950 p-4 font-mono text-xs leading-relaxed text-epaper-100">
                  <code>{activeTab.code}</code>
                </pre>
              </div>
            </div>
          </div>
        </div>

        {/* Verified Key-Metrics Strip */}
        <div className="mt-14 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {HERO_KEY_METRICS.map((metric) => (
            <div
              key={metric.label}
              className="rounded-lg border border-obsidian-700/90 bg-obsidian-900/80 px-4 py-3.5"
            >
              <div className="font-mono text-[11px] uppercase tracking-wider text-epaper-300/75">
                {metric.label}
              </div>
              <div className="mt-1 font-mono text-lg font-bold text-epaper-50">
                {metric.value}
              </div>
              <div className="mt-1 text-xs leading-snug text-epaper-300/80">
                {metric.detail}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
