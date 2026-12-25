import { useState } from 'react';
import { Check, Copy, Cpu, Download, ExternalLink, Terminal } from 'lucide-react';
import {
  AI_INSTALL_PROMPT,
  GPIO_PINOUT,
  PROVIDERS,
  REPO_BLOB_BASE,
  REPO_RAW_BASE,
} from '../data/quotaink';

type QuickTabId = 'ai' | 'windows' | 'pico' | 'providers' | 'hardware';

export function QuickStartSection() {
  const [activeTab, setActiveTab] = useState<QuickTabId>('ai');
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

  const windowsInstallCmd = `py -m pip install mpremote
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\\Install.ps1
if (!(Test-Path firmware\\settings.py)) {
  Copy-Item firmware\\settings.example.py firmware\\settings.py
}
notepad.exe firmware\\settings.py`;

  const settingsSnippet = `SSID = "YOUR_WIFI_NAME"
PASSWORD = "YOUR_WIFI_PASSWORD"
# Use a short display label, up to 15 ASCII characters.
LOCATION = "PERTH / AWST"
LATITUDE = -31.95
LONGITUDE = 115.86
TIMEZONE = "Australia/Perth"
UTC_OFFSET = 8 * 3600
with open("pair.bin", "rb") as key_file:
    KEY = key_file.read()
if len(KEY) != 32:
    raise ValueError("Expected a 32-byte pairing key")`;

  const picoFlashCmd = `py -m mpremote connect list
$port = "COM3" # replace with your confirmed Pico port
$display = "$env:LOCALAPPDATA\\EinkDisplay"
py -m mpremote connect $port fs cp "$display\\pair.bin" "$display\\glyphs.txt" firmware\\settings.py firmware\\epd_mono.py firmware\\offline.py firmware\\localclock.py firmware\\main.py :
py -m mpremote connect $port fs ls
py -m mpremote connect $port reset`;

  const providerSnippets = `# GitHub CLI & GitHub Copilot
gh auth login --hostname github.com
gh api --hostname github.com rate_limit

# Test a single provider render & Wi-Fi send manually
powershell.exe -NoProfile -File .\\windows\\Dashboard.ps1 -Provider Codex -Send
powershell.exe -NoProfile -File .\\windows\\Dashboard.ps1 -Provider Antigravity -Send

# Launch the Startup watchdog shortcut (PicoGuard.exe -> Monitor.ps1)
Start-Process "$env:APPDATA\\Microsoft\\Windows\\Start Menu\\Programs\\Startup\\Pico Usage.lnk"`;

  const CopyBtn = ({ id, text }: { id: string; text: string }) => (
    <button
      type="button"
      onClick={() => copyText(id, text)}
      className="inline-flex items-center gap-1.5 rounded border border-obsidian-700 bg-obsidian-900 px-2.5 py-1 font-mono text-xs text-epaper-200 transition hover:border-obsidian-600 hover:text-epaper-50"
    >
      {copiedId === id ? (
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
  );

  return (
    <section id="quickstart" className="border-b border-obsidian-700/80 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-signal-green">
            Multi-Stack Quick Start
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-epaper-50 sm:text-4xl">
            From bare Pico 2 WH to live desk telemetry
          </h2>
          <p className="mt-3 text-base text-epaper-300">
            Let an AI coding assistant walk through <code className="font-mono text-epaper-100">AI-INSTALL.md</code> or run the exact Windows PowerShell and MicroPython commands yourself. Both paths use the same installer and firmware.
          </p>
        </div>

        {/* Stack Tabs */}
        <div
          className="mt-8 flex flex-wrap gap-2 border-b border-obsidian-700 pb-4"
          role="tablist"
          aria-label="Quick start setup steps"
        >
          {(
            [
              ['ai', '1. AI Assistant Install'],
              ['windows', '2. Windows Host'],
              ['pico', '3. Pico 2 W Firmware'],
              ['providers', '4. Providers & CLI'],
              ['hardware', '5. BOM & GPIO Pinout'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activeTab === id}
              onClick={() => setActiveTab(id)}
              className={`rounded-md border px-3.5 py-2 font-mono text-xs transition ${
                activeTab === id
                  ? 'border-epaper-100 bg-epaper-100 font-semibold text-obsidian-950'
                  : 'border-obsidian-700 bg-obsidian-900 text-epaper-300 hover:border-obsidian-600 hover:text-epaper-50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Tab Bodies */}
        <div className="mt-6 rounded-xl border border-obsidian-700 bg-obsidian-900/90 p-5 sm:p-6">
          {activeTab === 'ai' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-bold text-epaper-50">
                    Fast guided setup with AI-INSTALL.md
                  </h3>
                  <p className="mt-1 text-sm text-epaper-300">
                    Paste this verified prompt into any AI assistant with web access. Keep Wi-Fi passwords, <code className="font-mono">pair.bin</code>, and account tokens out of chat.
                  </p>
                </div>
                <CopyBtn id="ai-prompt" text={AI_INSTALL_PROMPT} />
              </div>
              <pre className="terminal-scroll overflow-x-auto rounded-lg border border-obsidian-700 bg-obsidian-950 p-4 font-mono text-xs leading-relaxed text-epaper-100">
                <code>{AI_INSTALL_PROMPT}</code>
              </pre>
              <div className="flex flex-wrap gap-3 font-mono text-xs">
                <a
                  href={`${REPO_BLOB_BASE}/AI-INSTALL.md`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-signal-green hover:underline"
                >
                  <span>Read AI-INSTALL.md on GitHub</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <a
                  href={`${REPO_RAW_BASE}/AI-INSTALL.md`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-epaper-200 hover:underline"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download raw AI-INSTALL.md</span>
                </a>
              </div>
            </div>
          )}

          {activeTab === 'windows' && (
            <div className="grid gap-6 lg:grid-cols-2">
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-epaper-100">
                    <Terminal className="h-4 w-4 text-signal-green" />
                    Windows PowerShell 5.1 Installer
                  </h3>
                  <CopyBtn id="win-install" text={windowsInstallCmd} />
                </div>
                <pre className="terminal-scroll overflow-x-auto rounded-lg border border-obsidian-700 bg-obsidian-950 p-4 font-mono text-xs leading-relaxed text-epaper-100">
                  <code>{windowsInstallCmd}</code>
                </pre>
                <p className="mt-3 text-xs leading-relaxed text-epaper-300">
                  <code className="font-mono text-epaper-100">Install.ps1</code> creates (or preserves) a 32-byte <code className="font-mono">pair.bin</code>, builds <code className="font-mono">PicoGuard.exe</code> via .NET Framework <code className="font-mono">csc.exe</code>, generates <code className="font-mono">glyphs.txt</code> via <code className="font-mono">make-font.ps1</code>, and writes <code className="font-mono">Startup\Pico Usage.lnk</code>.
                </p>
              </div>
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-epaper-100">
                    firmware/settings.example.py
                  </h3>
                  <CopyBtn id="settings-py" text={settingsSnippet} />
                </div>
                <pre className="terminal-scroll overflow-x-auto rounded-lg border border-obsidian-700 bg-obsidian-950 p-4 font-mono text-xs leading-relaxed text-epaper-100">
                  <code>{settingsSnippet}</code>
                </pre>
              </div>
            </div>
          )}

          {activeTab === 'pico' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-bold text-epaper-50">
                    Deploy 7 files to Pico 2 W flash via mpremote
                  </h3>
                  <p className="mt-1 text-sm text-epaper-300">
                    Install{' '}
                    <a
                      href="https://micropython.org/download/RPI_PICO2_W/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-signal-green underline"
                    >
                      official MicroPython for Pico 2 W
                    </a>{' '}
                    first if needed, back up any existing Pico files, and always copy <code className="font-mono text-epaper-100">main.py</code> last.
                  </p>
                </div>
                <CopyBtn id="pico-flash" text={picoFlashCmd} />
              </div>
              <pre className="terminal-scroll overflow-x-auto rounded-lg border border-obsidian-700 bg-obsidian-950 p-4 font-mono text-xs leading-relaxed text-epaper-100">
                <code>{picoFlashCmd}</code>
              </pre>
              <p className="text-xs text-epaper-300">
                Confirm all 7 files appear in <code className="font-mono">fs ls</code> with a 32-byte <code className="font-mono">pair.bin</code>. Once Wi-Fi updates arrive, disconnect USB from your PC and power the Pico from any 5 V USB wall supply.
              </p>
            </div>
          )}

          {activeTab === 'providers' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-bold text-epaper-50">
                  Provider setup guides &amp; manual test commands
                </h3>
                <CopyBtn id="prov-cmd" text={providerSnippets} />
              </div>
              <pre className="terminal-scroll overflow-x-auto rounded-lg border border-obsidian-700 bg-obsidian-950 p-4 font-mono text-xs leading-relaxed text-epaper-100">
                <code>{providerSnippets}</code>
              </pre>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {PROVIDERS.map((p) => (
                  <a
                    key={p.id}
                    href={`${REPO_BLOB_BASE}/${p.docPath}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group rounded-lg border border-obsidian-700 bg-obsidian-950 p-3.5 transition hover:border-signal-green/60"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-epaper-50">{p.name}</span>
                      <ExternalLink className="h-3.5 w-3.5 text-epaper-300 group-hover:text-signal-green" />
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-epaper-300">
                      {p.authMechanism}
                    </p>
                  </a>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'hardware' && (
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <h3 className="flex items-center gap-2 text-lg font-bold text-epaper-50">
                  <Cpu className="h-5 w-5 text-signal-green" />
                  Bill of Materials (PARTS.md)
                </h3>
                <ul className="mt-3 space-y-2.5 text-sm text-epaper-200">
                  <li>
                    • <strong className="text-epaper-50">Raspberry Pi Pico 2 WH</strong> — RP2350, 2.4 GHz Wi-Fi, presoldered headers
                  </li>
                  <li>
                    • <strong className="text-epaper-50">Waveshare Pico-ePaper-2.9 (SKU 19408)</strong> — 296×128 monochrome black-and-white (<span className="text-signal-amber">not B V4 tri-colour</span>)
                  </li>
                  <li>• Micro-USB data cable + 5 V USB wall supply</li>
                  <li>• Optional: ~100 g PLA or PETG (PETG recommended for snap-fit tabs)</li>
                </ul>
                <div className="mt-4 flex flex-wrap gap-2 font-mono text-xs">
                  <a
                    href={`${REPO_RAW_BASE}/downloads/Pico-Desk-Case-Slim-Snap-Fit.zip`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded bg-epaper-100 px-3 py-1.5 font-semibold text-obsidian-950"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Slim Snap-Fit ZIP ★</span>
                  </a>
                  <a
                    href={`${REPO_BLOB_BASE}/PARTS.md`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded border border-obsidian-700 bg-obsidian-950 px-3 py-1.5 text-epaper-200"
                  >
                    <span>PARTS.md</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>

              <div className="overflow-x-auto lg:col-span-7">
                <table className="w-full border-collapse text-left font-mono text-xs">
                  <thead>
                    <tr className="border-b border-obsidian-700 text-epaper-300/80">
                      <th className="py-2 pr-4">Signal</th>
                      <th className="py-2 pr-4">Pico Pin</th>
                      <th className="py-2">Function</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-obsidian-700/60">
                    {GPIO_PINOUT.map((row) => (
                      <tr key={row.signal}>
                        <td className="py-2.5 pr-4 font-bold text-epaper-50">{row.signal}</td>
                        <td className="py-2.5 pr-4 text-signal-green">{row.picoPin}</td>
                        <td className="py-2.5 font-sans text-epaper-300">{row.role}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
