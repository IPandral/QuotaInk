import { useState } from 'react';
import { Check, Copy, Cpu, Download, ExternalLink, Sparkles, Terminal } from 'lucide-react';
import {
  AI_INSTALL_PROMPT,
  GPIO_PINOUT,
  PROVIDERS,
  REPO_BLOB_BASE,
  REPO_RAW_BASE,
} from '../data/quotaink';

type SetupTab = 'ai' | 'manual' | 'parts';

const WINDOWS_CMD = `py -m pip install mpremote
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\\Install.ps1
if (!(Test-Path firmware\\settings.py)) {
  Copy-Item firmware\\settings.example.py firmware\\settings.py
}`;

const PICO_CMD = `py -m mpremote connect list
$port = "COM3" # your Pico COM port
$d = "$env:LOCALAPPDATA\\EinkDisplay"
py -m mpremote connect $port fs cp "$d\\pair.bin" "$d\\glyphs.txt" firmware\\settings.py firmware\\epd_mono.py firmware\\offline.py firmware\\localclock.py firmware\\main.py :
py -m mpremote connect $port reset`;

export function QuickStartSection() {
  const [tab, setTab] = useState<SetupTab>('ai');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setCopiedId(null);
    }
  };

  const CopyBtn = ({ id, text }: { id: string; text: string }) => (
    <button
      type="button"
      onClick={() => copyText(id, text)}
      className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-epaper-200 transition hover:border-white/20 hover:text-epaper-50"
    >
      {copiedId === id ? (
        <>
          <Check className="h-3 w-3 text-signal-green" />
          <span className="text-signal-green">Copied</span>
        </>
      ) : (
        <>
          <Copy className="h-3 w-3" />
          <span>Copy</span>
        </>
      )}
    </button>
  );

  return (
    <section id="setup" className="scroll-mt-16 border-b border-white/[0.07] py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-signal-green">
              Quick Setup
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-epaper-50 sm:text-4xl">
              Up and running in minutes
            </h2>
          </div>

          <div
            className="inline-flex self-start rounded-full border border-white/10 bg-obsidian-900 p-1 font-mono text-xs"
            role="tablist"
            aria-label="Setup methods"
          >
            {(
              [
                ['ai', 'AI Install'],
                ['manual', 'Manual CLI'],
                ['parts', 'Parts & Guides'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
                className={`rounded-full px-3.5 py-1.5 transition ${
                  tab === id
                    ? 'bg-epaper-100 font-semibold text-obsidian-950'
                    : 'text-epaper-300 hover:text-epaper-50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 rounded-3xl border border-white/10 bg-obsidian-900/75 p-5 sm:p-7">
          {tab === 'ai' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="h-4 w-4 text-signal-green" />
                  <span className="text-sm font-semibold text-epaper-50">
                    Paste into any AI assistant with web access
                  </span>
                </div>
                <CopyBtn id="ai-prompt" text={AI_INSTALL_PROMPT} />
              </div>

              <pre className="terminal-scroll overflow-x-auto rounded-2xl border border-white/[0.08] bg-obsidian-950 p-4 font-mono text-xs leading-relaxed text-epaper-100">
                <code>{AI_INSTALL_PROMPT}</code>
              </pre>

              <div className="flex flex-wrap items-center gap-4 font-mono text-xs">
                <a
                  href={`${REPO_BLOB_BASE}/AI-INSTALL.md`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-signal-green hover:underline"
                >
                  <span>AI-INSTALL.md</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href={`${REPO_RAW_BASE}/AI-INSTALL.md`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-epaper-300 hover:text-epaper-50"
                >
                  <Download className="h-3 w-3" />
                  <span>Download raw guide</span>
                </a>
                <span className="text-epaper-300/60">
                  Keep Wi-Fi passwords, pair.bin, and API keys out of chat.
                </span>
              </div>
            </div>
          )}

          {tab === 'manual' && (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-epaper-100">
                    <Terminal className="h-3.5 w-3.5 text-signal-green" />
                    1. Windows Host (PowerShell 5.1)
                  </span>
                  <CopyBtn id="win-cmd" text={WINDOWS_CMD} />
                </div>
                <pre className="terminal-scroll overflow-x-auto rounded-2xl border border-white/[0.08] bg-obsidian-950 p-4 font-mono text-xs leading-relaxed text-epaper-100">
                  <code>{WINDOWS_CMD}</code>
                </pre>
                <p className="text-xs text-epaper-300/80">
                  Generates <code className="font-mono text-epaper-100">pair.bin</code>, builds{' '}
                  <code className="font-mono text-epaper-100">PicoGuard.exe</code>, and adds{' '}
                  <code className="font-mono text-epaper-100">Pico Usage.lnk</code> to Startup. Edit{' '}
                  <code className="font-mono text-epaper-100">firmware/settings.py</code> before flashing.
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-epaper-100">
                    <Cpu className="h-3.5 w-3.5 text-signal-green" />
                    2. Flash Pico 2 W (MicroPython)
                  </span>
                  <CopyBtn id="pico-cmd" text={PICO_CMD} />
                </div>
                <pre className="terminal-scroll overflow-x-auto rounded-2xl border border-white/[0.08] bg-obsidian-950 p-4 font-mono text-xs leading-relaxed text-epaper-100">
                  <code>{PICO_CMD}</code>
                </pre>
                <p className="text-xs text-epaper-300/80">
                  Copies all 7 files (install <code className="font-mono text-epaper-100">main.py</code> last). Once Wi-Fi connects, run the Pico from any 5 V USB wall supply.
                </p>
              </div>
            </div>
          )}

          {tab === 'parts' && (
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="space-y-5 lg:col-span-5">
                <div>
                  <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-epaper-200">
                    Required Hardware
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm text-epaper-200">
                    <li>
                      • <strong className="text-epaper-50">Raspberry Pi Pico 2 WH</strong> (RP2350, Wi-Fi, headers)
                    </li>
                    <li>
                      • <strong className="text-epaper-50">Waveshare Pico-ePaper-2.9 (SKU 19408)</strong>{' '}
                      <span className="text-xs text-signal-amber">(mono only, not B V4)</span>
                    </li>
                    <li>• Micro-USB data cable + 5 V wall adapter</li>
                  </ul>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-white/[0.08] bg-obsidian-950 p-3">
                  <table className="w-full text-left font-mono text-[11px]">
                    <thead>
                      <tr className="border-b border-white/[0.07] text-epaper-300/70">
                        <th className="pb-2 pr-3">Pin</th>
                        <th className="pb-2 pr-3">Pico</th>
                        <th className="pb-2">Role</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05]">
                      {GPIO_PINOUT.map((row) => (
                        <tr key={row.signal}>
                          <td className="py-1.5 pr-3 font-semibold text-epaper-50">{row.signal}</td>
                          <td className="py-1.5 pr-3 text-signal-green">{row.picoPin}</td>
                          <td className="py-1.5 font-sans text-epaper-300">{row.role}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="flex items-center justify-between">
                  <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-epaper-200">
                    Provider Setup Guides (8)
                  </h3>
                  <a
                    href={`${REPO_BLOB_BASE}/PARTS.md`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-xs text-signal-green hover:underline"
                  >
                    <span>PARTS.md</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>

                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {PROVIDERS.map((p) => (
                    <a
                      key={p.id}
                      href={`${REPO_BLOB_BASE}/${p.docPath}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between rounded-2xl border border-white/[0.08] bg-obsidian-950/80 px-4 py-3 transition hover:border-signal-green/50 hover:bg-obsidian-950"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-epaper-50">{p.name}</div>
                        <div className="truncate font-mono text-[11px] text-epaper-300/75">
                          {p.collectorScripts[0]}
                        </div>
                      </div>
                      <ExternalLink className="ml-3 h-3.5 w-3.5 shrink-0 text-epaper-300/60 transition group-hover:text-signal-green" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
