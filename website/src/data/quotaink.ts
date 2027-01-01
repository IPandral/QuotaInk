export const REPO_OWNER = 'IPandral';
export const REPO_NAME = 'QuotaInk';
export const REPO_SLUG = `${REPO_OWNER}/${REPO_NAME}`;
export const REPO_URL = `https://github.com/${REPO_SLUG}`;
export const REPO_BLOB_BASE = `${REPO_URL}/blob/main`;
export const REPO_RAW_BASE = `https://raw.githubusercontent.com/${REPO_SLUG}/main`;
export const RELEASES_LATEST_URL = `${REPO_URL}/releases/latest`;
export const ALL_RELEASES_URL = `${REPO_URL}/releases`;
export const ISSUES_URL = `${REPO_URL}/issues`;
export const SECURITY_ADVISORY_URL = `${REPO_URL}/security/advisories/new`;
export const LICENSE_URL = `${REPO_BLOB_BASE}/LICENSE`;
export const CASE_LICENSE_URL = `${REPO_BLOB_BASE}/Case/LICENSE.txt`;
export const CUSTOM_DOMAIN = 'QuotaInk.matthewrevill.dev';

export type ProviderId =
  | 'Codex'
  | 'Claude'
  | 'OpenCode'
  | 'T3Code'
  | 'Gemini'
  | 'Antigravity'
  | 'GitHub'
  | 'Copilot';

export interface ProviderSpec {
  id: ProviderId;
  name: string;
  headerTitle: string;
  collectorScripts: string[];
  docPath: string;
  authMechanism: string;
  metricsDisplayed: string;
  staleNote: string;
  statusNote: string;
}

export const PROVIDERS: ProviderSpec[] = [
  {
    id: 'Codex',
    name: 'Codex',
    headerTitle: 'CODEX / PLUS',
    collectorScripts: ['windows/Dashboard.ps1'],
    docPath: 'docs/providers/codex.md',
    authMechanism:
      'Spawns local codex.exe app-server and calls JSON-RPC account/rateLimits/read.',
    metricsDisplayed:
      '5-hour and weekly % remaining, live reset countdowns, 1-hour sparkline (5-min bins), and %/hr burn rate.',
    staleNote: 'History stored in %LOCALAPPDATA%\\EinkDisplay\\hour.csv; requires 300 & 10080 min windows.',
    statusNote: 'Default tray provider. Header renders CODEX / PLUS across Codex accounts.',
  },
  {
    id: 'Claude',
    name: 'Claude Code',
    headerTitle: 'CLAUDE',
    collectorScripts: ['windows/ClaudeStatus.ps1', 'windows/ClaudeAllowance.ps1'],
    docPath: 'docs/providers/claude.md',
    authMechanism:
      'Claude Code statusLine hook (~/.claude/settings.json) pipes JSON to ClaudeStatus.ps1 for atomic write to claude-usage.json.',
    metricsDisplayed:
      '5-hour and weekly % remaining (inverted from used_percentage), reset countdowns, and 1-hour sparkline (claude-hour.csv).',
    staleNote: 'Readings older than 120 s display a STALE indicator.',
    statusNote: 'Tested with sample events; live subscription verification is pending.',
  },
  {
    id: 'OpenCode',
    name: 'OpenCode Go',
    headerTitle: 'OPENCODE',
    collectorScripts: ['windows/OpenCodeUsage.ps1', 'windows/Dashboard.ps1'],
    docPath: 'docs/providers/opencode.md',
    authMechanism:
      'Reads local opencode-go API key from ~/.local/share/opencode/auth.json (or OPENCODE_DATA_DIR / XDG_DATA_HOME) and queries opencode.ai/zen/go/v1/usage.',
    metricsDisplayed:
      '5-hour rolling and weekly % remaining, moving schedule pace markers (AHEAD / ON PACE / BEHIND), reset countdowns, and 1-hour sparkline (opencode-hour.csv).',
    staleNote:
      'Shows cached values with STALE flag on transient errors; shows OpenCode Go unavailable when unauthenticated.',
    statusNote: 'Undocumented OpenCode Go usage endpoint; tracks 5-hour and weekly windows.',
  },
  {
    id: 'T3Code',
    name: 'T3 Code',
    headerTitle: 'T3 CODE',
    collectorScripts: ['windows/T3Usage.ps1'],
    docPath: 'docs/providers/t3code.md',
    authMechanism:
      'Reads ~/.t3/userdata/usage-summary-cache-v1.json (or T3CODE_HOME) generated when T3 Code scans local sessions on its Usage page.',
    metricsDisplayed:
      'Latest-day (TODAY) and up to 30-day estimated USD spend, CACHED/STALE ribbon, and latest-day token total with cache timestamp.',
    staleNote:
      'Marks cache STALE if latest day is not today or scan is older than 24 hours; prompts to open Usage page when missing.',
    statusNote: 'Reads aggregate daily totals from T3 Code local cache only.',
  },
  {
    id: 'Gemini',
    name: 'Gemini CLI',
    headerTitle: 'GEMINI CLI',
    collectorScripts: ['windows/GeminiStatus.cjs', 'windows/GeminiUsage.ps1'],
    docPath: 'docs/providers/gemini.md',
    authMechanism:
      'Node.js AfterModel hook (~/.gemini/settings.json) appends timestamp,totalTokenCount to EinkDisplay\\gemini\\YYYY-MM-DD.csv.',
    metricsDisplayed:
      'Model calls and total tokens since local midnight, plus last event timestamp.',
    staleNote: 'Tracks local CLI activity only rather than cloud account quota.',
    statusNote: 'Tested with sample events; live session verification is pending.',
  },
  {
    id: 'Antigravity',
    name: 'Google Antigravity',
    headerTitle: 'ANTIGRAVITY',
    collectorScripts: ['windows/AntigravityUsage.ps1'],
    docPath: 'docs/providers/antigravity.md',
    authMechanism:
      'Reads ~/.gemini/antigravity/daemon/hub_*.json and POSTs RetrieveUserQuotaSummary to 127.0.0.1 with X-Codeium-Csrf-Token.',
    metricsDisplayed:
      '4 gauges: Gemini (5h & weekly) and Claude + GPT (5h & weekly) % remaining.',
    staleNote: 'Verifies listening process name is language_server before querying.',
    statusNote: 'Undocumented local interface tested on Antigravity 2.41.2; may change.',
  },
  {
    id: 'GitHub',
    name: 'GitHub CLI',
    headerTitle: 'GITHUB API',
    collectorScripts: ['windows/GitHubUsage.ps1'],
    docPath: 'docs/providers/github.md',
    authMechanism:
      'Runs gh.exe api --hostname github.com rate_limit with GH_PROMPT_DISABLED=1 (10 s timeout).',
    metricsDisplayed:
      'Remaining REST (core) requests and GraphQL points out of total hourly quotas.',
    staleNote: 'Requires prior gh auth login --hostname github.com.',
    statusNote: 'Official GitHub rate_limit endpoint.',
  },
  {
    id: 'Copilot',
    name: 'GitHub Copilot',
    headerTitle: 'COPILOT',
    collectorScripts: ['windows/GitHubUsage.ps1'],
    docPath: 'docs/providers/copilot.md',
    authMechanism:
      'Runs gh.exe api --hostname github.com copilot_internal/user (10 s timeout).',
    metricsDisplayed:
      'First two metered allowances selected in order: PREMIUM, CHAT, COMPLETIONS (remaining / total).',
    staleNote: 'Unlimited or absent plan quotas are skipped automatically.',
    statusNote: 'Undocumented internal GitHub endpoint.',
  },
];

export interface KeyMetric {
  label: string;
  value: string;
  detail: string;
}

export const HERO_KEY_METRICS: KeyMetric[] = [
  {
    label: 'Display Panel',
    value: '296 × 128',
    detail: '1-bit Waveshare 19408 (2.9")',
  },
  {
    label: 'TCP Wire Frame',
    value: '4,777 B',
    detail: '4,736 B pixels + 9 B footer + 32 B HMAC',
  },
  {
    label: 'Push / Offline',
    value: '30 s / 90 s',
    detail: 'Tray push interval & weather fallback',
  },
  {
    label: 'LAN Auth',
    value: 'HMAC-SHA256',
    detail: '32-byte pair.bin on TCP/UDP :48296',
  },
  {
    label: 'Providers',
    value: '8 Sources',
    detail: 'Codex, Claude, OpenCode, T3, Gemini, AG, GH',
  },
  {
    label: 'Open License',
    value: 'MIT + CC BY',
    detail: 'Code & CAD scripts (MIT), STLs (CC BY 4.0)',
  },
];

export interface CapabilityCard {
  id: string;
  tag: string;
  title: string;
  description: string;
  highlight: string;
  sourcePath: string;
  span?: 'wide' | 'normal';
}

export const CAPABILITIES: CapabilityCard[] = [
  {
    id: 'providers',
    tag: '8 USAGE COLLECTORS',
    title: 'Multi-Provider AI & Developer Telemetry',
    description:
      'Switch views live from the Windows tray icon across Codex, Claude Code, OpenCode Go, T3 Code, Gemini CLI, Google Antigravity, GitHub CLI, and GitHub Copilot without reflashing firmware.',
    highlight: 'Codex JSON-RPC · Claude & Gemini Hooks · OpenCode & T3 · Antigravity RPC · gh API',
    sourcePath: 'windows/Dashboard.ps1',
    span: 'wide',
  },
  {
    id: 'epaper',
    tag: 'DIFFERENTIAL E-INK',
    title: 'Zero-Ghosting Partial + Full Refresh Cadence',
    description:
      'Skips byte-identical frames (SKIP), performs fast differential display_Partial updates up to 5 times, and automatically triggers a full display_Base clear to keep 1-bit text crisp.',
    highlight: 'SPI(1) 4 MHz · 4,736 B 1-bit framebuffer · 5:1 partial-to-full ratio',
    sourcePath: 'firmware/epd_mono.py',
    span: 'normal',
  },
  {
    id: 'lan-auth',
    tag: 'UDP/TCP :48296',
    title: 'Zero-Config Discovery with Nonce HMAC-SHA256',
    description:
      'Windows locates the Pico via 52-byte UDP broadcast (INK2 + 16-byte GUID + HMAC) and pushes frames over TCP authenticated against a fresh 16-byte Pico nonce and shared 32-byte pair.bin.',
    highlight: '52 B UDP discovery · 48 B challenge · 4,777 B signed TCP frame',
    sourcePath: 'windows/Wireless.ps1',
    span: 'normal',
  },
  {
    id: 'offline-clock',
    tag: 'AUTONOMOUS PICO',
    title: 'Local Minute Clock & 90 s Offline Weather Fallback',
    description:
      'Between PC pushes, the Pico stamps the header time, temperature/high, and live reset countdowns using locally baked Segoe UI Bold glyphs. After 90 seconds without a PC, it transitions to a standalone Open-Meteo weather clock.',
    highlight: 'NTP every 6 h · Open-Meteo every 15 min · 90 s PC-offline trigger',
    sourcePath: 'firmware/offline.py',
    span: 'wide',
  },
  {
    id: 'watchdog',
    tag: 'WINDOWS RECOVERY',
    title: 'Self-Healing PicoGuard C# Tray Watchdog',
    description:
      'Compiled locally during Install.ps1 via .NET Framework csc.exe. Monitors status.txt timestamps every 10 seconds, auto-restarts stalled sessions after 3 minutes, applies linear backoff, and halts after 6 consecutive short failures.',
    highlight: 'Local\\PicoDashboardGuard mutex · exit code 42 clean stop · startup.log',
    sourcePath: 'windows/PicoGuard.cs',
    span: 'normal',
  },
  {
    id: 'enclosure',
    tag: 'CADQUERY 2.8 + STL/STEP',
    title: 'Parametric 3D-Printable Desk Enclosures',
    description:
      'Includes Slim (22.2 mm) and Normal (27.2 mm) enclosures in PETG snap-fit and original slip-fit editions, plus 15°, 25°, and 35° stands, fit-check gauges, and editable STEP assemblies.',
    highlight: '90 × 46 mm front · 79.8 × 34.4 mm viewport · CC BY 4.0',
    sourcePath: 'Case-Slim/build.py',
    span: 'normal',
  },
];

export interface ArchitectureNode {
  id: string;
  label: string;
  subtitle: string;
  layer: 'windows' | 'network' | 'pico' | 'hardware';
  summary: string;
  specs: string[];
  files: { label: string; path: string }[];
}

export const ARCHITECTURE_NODES: ArchitectureNode[] = [
  {
    id: 'collectors',
    label: 'Provider Collectors',
    subtitle: '8 Local & CLI Sources',
    layer: 'windows',
    summary:
      'Reads subscription allowances and local tool telemetry using each tool’s native mechanism: Codex JSON-RPC app-server, Claude Code statusLine hook, OpenCode Go usage endpoint, T3 Code local usage cache, Gemini CLI AfterModel hook, Antigravity local RPC, and GitHub CLI API.',
    specs: [
      'Codex: codex.exe app-server → account/rateLimits/read',
      'Claude: statusLine hook → claude-usage.json (stale > 120 s)',
      'OpenCode Go: local auth.json API key → opencode.ai/zen/go/v1/usage',
      'T3 Code: ~/.t3/userdata/usage-summary-cache-v1.json daily spend cache',
      'Gemini: AfterModel Node hook → gemini\\YYYY-MM-DD.csv',
      'Antigravity: 127.0.0.1 RetrieveUserQuotaSummary + CSRF token',
      'GitHub / Copilot: gh.exe api (10 s timeout, GH_PROMPT_DISABLED=1)',
    ],
    files: [
      { label: 'windows/Dashboard.ps1', path: 'windows/Dashboard.ps1' },
      { label: 'windows/ClaudeStatus.ps1', path: 'windows/ClaudeStatus.ps1' },
      { label: 'windows/ClaudeAllowance.ps1', path: 'windows/ClaudeAllowance.ps1' },
      { label: 'windows/OpenCodeUsage.ps1', path: 'windows/OpenCodeUsage.ps1' },
      { label: 'windows/T3Usage.ps1', path: 'windows/T3Usage.ps1' },
      { label: 'windows/GeminiStatus.cjs', path: 'windows/GeminiStatus.cjs' },
      { label: 'windows/AntigravityUsage.ps1', path: 'windows/AntigravityUsage.ps1' },
      { label: 'windows/GitHubUsage.ps1', path: 'windows/GitHubUsage.ps1' },
    ],
  },
  {
    id: 'tray-renderer',
    label: 'Tray App & 1-Bit Renderer',
    subtitle: 'Monitor.ps1 + Dashboard.ps1',
    layer: 'windows',
    summary:
      'Runs a WinForms NotifyIcon tray app aligned to 30-second wall-clock ticks. Renders a crisp 296 × 128 System.Drawing bitmap (Segoe UI Bold, SingleBitPerPixelGridFit), clears dynamic clock/countdown regions for the Pico, packs 4,736 bytes, and appends the 9-byte footer.',
    specs: [
      'Push cadence: every 30 s (aligned to 300,000,000 ticks, 15 s offset)',
      'Frame packing: 16 bytes/col × 296 cols = 4,736 B column-major 1-bit',
      'Footer (9 B): uint32 r1_resetsAt + uint32 r2_resetsAt + byte Rotate180',
      'Font baking: make-font.ps1 exports 12 px & 13 px glyphs.txt',
    ],
    files: [
      { label: 'windows/Monitor.ps1', path: 'windows/Monitor.ps1' },
      { label: 'windows/Dashboard.ps1', path: 'windows/Dashboard.ps1' },
      { label: 'windows/make-font.ps1', path: 'windows/make-font.ps1' },
      { label: 'Install.ps1', path: 'Install.ps1' },
    ],
  },
  {
    id: 'watchdog',
    label: 'PicoGuard Watchdog',
    subtitle: 'PicoGuard.cs → PicoGuard.exe',
    layer: 'windows',
    summary:
      'Compiled locally during installation with Windows .NET Framework 4.x csc.exe and launched at sign-in via Startup\\Pico Usage.lnk. Supervises Monitor.ps1 and restarts it after crashes or 3-minute status stalls.',
    specs: [
      'Checks status.txt LastWriteTimeUtc every 10 s (18 misses = 3 min stall)',
      'Backoff: 5 s × failures; halts after 6 consecutive short (< 5 min) runs',
      'Mutex: Local\\PicoDashboardGuard · Exit code 42 = clean user exit',
      'Logs lifecycle events to %LOCALAPPDATA%\\EinkDisplay\\startup.log',
    ],
    files: [
      { label: 'windows/PicoGuard.cs', path: 'windows/PicoGuard.cs' },
      { label: 'Install.ps1', path: 'Install.ps1' },
    ],
  },
  {
    id: 'lan-bridge',
    label: 'HMAC-SHA256 LAN Bridge',
    subtitle: 'UDP & TCP Port 48296',
    layer: 'network',
    summary:
      'Discovers the Pico over LAN broadcast and streams authenticated frames over TCP using a shared 32-byte pair.bin secret. Caches discovered IPv4 addresses in ip.txt with automatic broadcast retry on failure.',
    specs: [
      'UDP 255.255.255.255:48296 — 52 B query: "INK2" + 16 B GUID + HMAC',
      'TCP :48296 Step 1 — Pico sends 48 B: 16 B nonce + HMAC("panel" + nonce)',
      'TCP :48296 Step 2 — PC sends 4,777 B: 4,745 B payload + HMAC("image" + ...)',
      'TCP :48296 Step 3 — Pico replies HMAC("done" + ...) + status string',
      'Plaintext LAN transport (authenticated, not encrypted) — trusted LAN only',
    ],
    files: [
      { label: 'windows/Wireless.ps1', path: 'windows/Wireless.ps1' },
      { label: 'firmware/main.py', path: 'firmware/main.py' },
    ],
  },
  {
    id: 'pico-firmware',
    label: 'Pico 2 W MicroPython',
    subtitle: 'main.py + localclock + offline',
    layer: 'pico',
    summary:
      'Runs a non-blocking select.poll(50) loop on RP2350 over 2.4 GHz Wi-Fi. Stamps local time, Open-Meteo temperature/high, and minute-level reset countdowns over PC frames, and switches to a standalone weather clock after 90 s without updates.',
    specs: [
      '7 flash files: pair.bin, glyphs.txt, settings.py, epd_mono, offline, localclock, main.py',
      'NTP sync every 6 h (time.cloudflare.com, pool.ntp.org, UDP :123)',
      'Open-Meteo HTTP GET every 15 min (3 min retry on transient errors)',
      'Offline weather clock triggers after 90 s (or ~12 s after cold boot)',
    ],
    files: [
      { label: 'firmware/main.py', path: 'firmware/main.py' },
      { label: 'firmware/localclock.py', path: 'firmware/localclock.py' },
      { label: 'firmware/offline.py', path: 'firmware/offline.py' },
      { label: 'firmware/settings.example.py', path: 'firmware/settings.example.py' },
    ],
  },
  {
    id: 'epaper-hardware',
    label: 'Waveshare 2.9" & Enclosure',
    subtitle: 'SKU 19408 + CadQuery Case',
    layer: 'hardware',
    summary:
      'Drives the monochrome 296 × 128 Waveshare Pico-ePaper-2.9 panel over SPI(1) at 4 MHz with 5:1 partial-to-full anti-ghosting refreshes, housed in a 3D-printable Slim or Normal desk enclosure.',
    specs: [
      'SPI(1) @ 4 MHz: DIN GP11, CLK GP10, CS GP9, DC GP8, RST GP12, BUSY GP13',
      'Identical-frame SKIP + up to 5 display_Partial updates before display_Base',
      'ReadBusy() safety timeout: 30,000 ms',
      'Slim Snap-Fit (22.2 mm) & Normal Snap-Fit (27.2 mm) with 15°/25°/35° stands',
    ],
    files: [
      { label: 'firmware/epd_mono.py', path: 'firmware/epd_mono.py' },
      { label: 'PARTS.md', path: 'PARTS.md' },
      { label: 'Case-Slim/build.py', path: 'Case-Slim/build.py' },
      { label: 'Case/build.py', path: 'Case/build.py' },
    ],
  },
];

export interface ProtocolBudgetMetric {
  id: string;
  name: string;
  category: 'Wire Packet' | 'RAM Buffer' | 'Key & Footer';
  bytes: number;
  direction: string;
  sourcePath: string;
  note: string;
}

export const PROTOCOL_BUDGET_METRICS: ProtocolBudgetMetric[] = [
  {
    id: 'footer',
    name: 'Frame Metadata Footer',
    category: 'Key & Footer',
    bytes: 9,
    direction: 'PC → Pico',
    sourcePath: 'windows/Dashboard.ps1',
    note: 'Two uint32 reset epoch timestamps + 1-byte Rotate180 flag.',
  },
  {
    id: 'pair-key',
    name: 'Shared Pairing Secret (pair.bin)',
    category: 'Key & Footer',
    bytes: 32,
    direction: 'Pre-shared',
    sourcePath: 'Install.ps1',
    note: 'CSPRNG 256-bit HMAC-SHA256 key copied once to Pico flash.',
  },
  {
    id: 'tcp-challenge',
    name: 'TCP Nonce Challenge',
    category: 'Wire Packet',
    bytes: 48,
    direction: 'Pico → PC',
    sourcePath: 'firmware/main.py',
    note: '16-byte random nonce + 32-byte HMAC("panel" + nonce).',
  },
  {
    id: 'udp-discovery',
    name: 'UDP Broadcast Discovery (INK2)',
    category: 'Wire Packet',
    bytes: 52,
    direction: 'PC → LAN :48296',
    sourcePath: 'windows/Wireless.ps1',
    note: '4-byte "INK2" header + 16-byte GUID + 32-byte HMAC.',
  },
  {
    id: 'mono-buffer',
    name: '1-Bit Monochrome Framebuffer',
    category: 'RAM Buffer',
    bytes: 4736,
    direction: 'On-device RAM',
    sourcePath: 'firmware/epd_mono.py',
    note: '16 bytes/column × 296 columns = 37,888 monochrome pixels.',
  },
  {
    id: 'tcp-payload',
    name: 'Unsigned Frame Payload',
    category: 'Wire Packet',
    bytes: 4745,
    direction: 'PC → Pico',
    sourcePath: 'windows/Dashboard.ps1',
    note: '4,736-byte 1-bit bitmap + 9-byte reset/rotation footer.',
  },
  {
    id: 'tcp-signed',
    name: 'Signed TCP Frame Transfer',
    category: 'Wire Packet',
    bytes: 4777,
    direction: 'PC → Pico :48296',
    sourcePath: 'windows/Wireless.ps1',
    note: '4,745-byte payload + 32-byte HMAC("image" + nonce + payload).',
  },
  {
    id: 'gray4-buffer',
    name: 'Unused 4-Gray Driver Buffer',
    category: 'RAM Buffer',
    bytes: 9472,
    direction: 'Driver overhead',
    sourcePath: 'firmware/epd_mono.py',
    note: 'Trade-off: upstream Waveshare driver allocates 9,472 B unused by main.py.',
  },
];

export interface TimingMetric {
  id: string;
  name: string;
  subsystem: 'LAN & Transfer' | 'Display & Poll' | 'Watchdog' | 'Network Sync';
  seconds: number;
  displayValue: string;
  sourcePath: string;
  note: string;
}

export const TIMING_METRICS: TimingMetric[] = [
  {
    id: 'udp-timeout',
    name: 'UDP Discovery Timeout',
    subsystem: 'LAN & Transfer',
    seconds: 3,
    displayValue: '3 s',
    sourcePath: 'windows/Wireless.ps1',
    note: 'Per-attempt LAN broadcast wait before retry.',
  },
  {
    id: 'tcp-connect',
    name: 'TCP Connect Timeout',
    subsystem: 'LAN & Transfer',
    seconds: 3.5,
    displayValue: '3.5 s',
    sourcePath: 'windows/Wireless.ps1',
    note: 'Fast fail to fall back from cached ip.txt to broadcast.',
  },
  {
    id: 'pico-socket',
    name: 'Pico Socket / PC Write Timeout',
    subsystem: 'LAN & Transfer',
    seconds: 4,
    displayValue: '4 s',
    sourcePath: 'firmware/main.py',
    note: 'Prevents stalled LAN sockets from blocking the main loop.',
  },
  {
    id: 'guard-poll',
    name: 'PicoGuard Health Check',
    subsystem: 'Watchdog',
    seconds: 10,
    displayValue: '10 s',
    sourcePath: 'windows/PicoGuard.cs',
    note: 'Polls status.txt LastWriteTimeUtc and monitors Monitor.ps1 PID.',
  },
  {
    id: 'boot-offline',
    name: 'Cold-Boot Offline Trigger',
    subsystem: 'Display & Poll',
    seconds: 12,
    displayValue: '~12 s',
    sourcePath: 'firmware/main.py',
    note: 'Initial last_pc offset is -78,000 ms so weather clock appears quickly without a PC.',
  },
  {
    id: 'tcp-read',
    name: 'TCP Reply Read Timeout',
    subsystem: 'LAN & Transfer',
    seconds: 15,
    displayValue: '15 s',
    sourcePath: 'windows/Wireless.ps1',
    note: 'Allows time for full e-ink refresh cycle before Pico replies.',
  },
  {
    id: 'pc-push',
    name: 'PC Dashboard Push Interval',
    subsystem: 'Display & Poll',
    seconds: 30,
    displayValue: '30 s',
    sourcePath: 'windows/Monitor.ps1',
    note: 'Wall-clock aligned (15 s offset); identical frames return SKIP.',
  },
  {
    id: 'offline-fallback',
    name: 'Offline Weather Clock Fallback',
    subsystem: 'Display & Poll',
    seconds: 90,
    displayValue: '90 s',
    sourcePath: 'firmware/main.py',
    note: 'Switches automatically to offline.py when no PC push arrives.',
  },
  {
    id: 'claude-stale',
    name: 'Claude Code Stale Threshold',
    subsystem: 'Display & Poll',
    seconds: 120,
    displayValue: '120 s',
    sourcePath: 'windows/ClaudeAllowance.ps1',
    note: 'Marks cached statusLine JSON as STALE after 2 minutes.',
  },
  {
    id: 'guard-stall',
    name: 'PicoGuard Stall Restart / Retry',
    subsystem: 'Watchdog',
    seconds: 180,
    displayValue: '180 s (3 m)',
    sourcePath: 'windows/PicoGuard.cs',
    note: '18 consecutive unchanged status.txt checks triggers restart (also NTP/weather retry).',
  },
  {
    id: 'rate-window',
    name: 'Minimum Burn-Rate Sample Window',
    subsystem: 'Display & Poll',
    seconds: 300,
    displayValue: '300 s (5 m)',
    sourcePath: 'windows/Dashboard.ps1',
    note: 'Requires >= 300 s of history (gaps > 90 s ignored) before displaying %/hr.',
  },
  {
    id: 'weather-poll',
    name: 'Open-Meteo Weather Poll',
    subsystem: 'Network Sync',
    seconds: 900,
    displayValue: '900 s (15 m)',
    sourcePath: 'firmware/main.py',
    note: 'HTTP GET for current temp, daily high, humidity, wind, and WMO code.',
  },
  {
    id: 'ntp-sync',
    name: 'NTP Clock Resync',
    subsystem: 'Network Sync',
    seconds: 21600,
    displayValue: '21,600 s (6 h)',
    sourcePath: 'firmware/main.py',
    note: 'Queries time.cloudflare.com and pool.ntp.org on UDP port 123.',
  },
];

export interface EnclosureVariant {
  id: string;
  name: string;
  closure: 'Snap-Fit (4 PETG clips)' | 'Slip-Fit (Original, no clips)';
  overallDepthMm: number;
  internalDepthMm: number;
  railClearanceMm: number;
  physicallyVerified: boolean;
  recommended: boolean;
  zipPath: string;
  guidePath: string;
  tradeoff: string;
}

export const ENCLOSURE_VARIANTS: EnclosureVariant[] = [
  {
    id: 'slim-snap',
    name: 'Slim Snap-Fit',
    closure: 'Snap-Fit (4 PETG clips)',
    overallDepthMm: 22.2,
    internalDepthMm: 18,
    railClearanceMm: 4,
    physicallyVerified: true,
    recommended: true,
    zipPath: 'downloads/Pico-Desk-Case-Slim-Snap-Fit.zip',
    guidePath: 'Case-Slim/Print-guide.md',
    tradeoff:
      'Confirmed in physical test; 4 PETG clips kept back flush under cable pressure. Requires compact Micro-USB plug housing.',
  },
  {
    id: 'slim-slip',
    name: 'Slim Slip-Fit',
    closure: 'Slip-Fit (Original, no clips)',
    overallDepthMm: 22.2,
    internalDepthMm: 18,
    railClearanceMm: 4,
    physicallyVerified: true,
    recommended: false,
    zipPath: 'downloads/Pico-Desk-Case-Slim.zip',
    guidePath: 'Case-Slim/Print-guide.md',
    tradeoff:
      'Simpler print without clips, but a medium-sized USB cable pushed the original Slim back away from the frame in physical testing.',
  },
  {
    id: 'normal-snap',
    name: 'Normal Snap-Fit',
    closure: 'Snap-Fit (4 PETG clips)',
    overallDepthMm: 27.2,
    internalDepthMm: 23,
    railClearanceMm: 6,
    physicallyVerified: false,
    recommended: false,
    zipPath: 'downloads/Pico-Desk-Case-Normal-Snap-Fit.zip',
    guidePath: 'Case/Print-guide.md',
    tradeoff:
      'Adds 5 mm extra depth for bulky USB plugs or stiff strain relief. Physical build not yet confirmed in print guide.',
  },
  {
    id: 'normal-slip',
    name: 'Normal Slip-Fit',
    closure: 'Slip-Fit (Original, no clips)',
    overallDepthMm: 27.2,
    internalDepthMm: 23,
    railClearanceMm: 6,
    physicallyVerified: false,
    recommended: false,
    zipPath: 'downloads/Pico-Desk-Case-Normal.zip',
    guidePath: 'Case/Print-guide.md',
    tradeoff:
      'Extra 5 mm rear clearance without locking clips; uses removable tape or friction fit. Physical build not yet confirmed.',
  },
];

export interface PinMapping {
  signal: string;
  picoPin: string;
  role: string;
}

export const GPIO_PINOUT: PinMapping[] = [
  { signal: 'DIN', picoPin: 'GP11', role: 'SPI(1) MOSI data into e-Paper controller (4 MHz)' },
  { signal: 'CLK', picoPin: 'GP10', role: 'SPI(1) SCK clock line' },
  { signal: 'CS', picoPin: 'GP9', role: 'Chip select (active low)' },
  { signal: 'DC', picoPin: 'GP8', role: 'Data / Command select pin' },
  { signal: 'RST', picoPin: 'GP12', role: 'Hardware reset line' },
  { signal: 'BUSY', picoPin: 'GP13', role: 'Panel busy status input (Pin.IN, Pin.PULL_UP, 30 s timeout)' },
  { signal: 'Power', picoPin: 'VSYS & GND', role: '5 V Micro-USB / header supply and common ground' },
];

export interface ReferenceItem {
  id: string;
  tab: 'cli' | 'config' | 'protocol' | 'limitations';
  name: string;
  kind: string;
  defaultOrValue: string;
  description: string;
  sourcePath: string;
}

export const REFERENCE_ITEMS: ReferenceItem[] = [
  // CLI & Scripts
  {
    id: 'cli-install',
    tab: 'cli',
    name: '.\\Install.ps1',
    kind: 'Installer Script',
    defaultOrValue: 'No parameters',
    description:
      'Creates/keeps 32-byte pair.bin, compiles PicoGuard.exe via .NET Framework csc.exe, copies *.ps1/*.cjs to %LOCALAPPDATA%\\EinkDisplay, runs make-font.ps1, and writes Startup\\Pico Usage.lnk.',
    sourcePath: 'Install.ps1',
  },
  {
    id: 'cli-provider',
    tab: 'cli',
    name: 'Dashboard.ps1 -Provider <name>',
    kind: 'ValidateSet Parameter',
    defaultOrValue: 'Codex',
    description:
      'Selects active usage provider: Codex, Claude, OpenCode, T3Code, Gemini, Antigravity, Copilot, or GitHub.',
    sourcePath: 'windows/Dashboard.ps1',
  },
  {
    id: 'cli-send',
    tab: 'cli',
    name: 'Dashboard.ps1 -Send',
    kind: 'Switch Parameter',
    defaultOrValue: 'false (PNG preview only)',
    description:
      'Transmits the rendered 4,745-byte frame over LAN TCP :48296 via Wireless.ps1 instead of only writing dashboard.png locally.',
    sourcePath: 'windows/Dashboard.ps1',
  },
  {
    id: 'cli-rotate',
    tab: 'cli',
    name: 'Dashboard.ps1 -Rotate180',
    kind: 'Switch Parameter',
    defaultOrValue: 'false (driven by rotate.flag)',
    description:
      'Flips the 296 × 128 framebuffer 180° and sets footer byte 8 so the Pico stamps live overlays upside-down for alternate cable exits.',
    sourcePath: 'windows/Dashboard.ps1',
  },
  {
    id: 'cli-state',
    tab: 'cli',
    name: 'Dashboard.ps1 -State <hashtable>',
    kind: 'Runtime Parameter',
    defaultOrValue: 'Managed by Monitor.ps1',
    description:
      'Passes per-provider in-memory cache and stale-tracking state across 30-second background runspace polls.',
    sourcePath: 'windows/Dashboard.ps1',
  },
  {
    id: 'cli-claude-cache',
    tab: 'cli',
    name: 'Dashboard.ps1 -ClaudeCache <path>',
    kind: 'Path Override',
    defaultOrValue: '%LOCALAPPDATA%\\EinkDisplay\\claude-usage.json',
    description:
      'Overrides the JSON cache file path passed through to ClaudeAllowance.ps1 -CacheFile.',
    sourcePath: 'windows/ClaudeAllowance.ps1',
  },
  // Config & Env Vars
  {
    id: 'cfg-wifi',
    tab: 'config',
    name: 'SSID / PASSWORD',
    kind: 'firmware/settings.py',
    defaultOrValue: '"YOUR_WIFI_NAME" / "YOUR_WIFI_PASSWORD"',
    description:
      '2.4 GHz Wi-Fi station credentials stored on Pico flash. Keep private and out of git/chat.',
    sourcePath: 'firmware/settings.example.py',
  },
  {
    id: 'cfg-location',
    tab: 'config',
    name: 'LOCATION',
    kind: 'firmware/settings.py',
    defaultOrValue: '"PERTH / AWST" (<= 15 ASCII)',
    description:
      'Short display label rendered at the top of the offline weather clock screen.',
    sourcePath: 'firmware/settings.example.py',
  },
  {
    id: 'cfg-coords',
    tab: 'config',
    name: 'LATITUDE / LONGITUDE',
    kind: 'firmware/settings.py',
    defaultOrValue: '-31.95 / 115.86',
    description:
      'Decimal coordinates passed to Open-Meteo every 15 minutes for local temperature, high, humidity, and wind speed.',
    sourcePath: 'firmware/settings.example.py',
  },
  {
    id: 'cfg-tz',
    tab: 'config',
    name: 'TIMEZONE / UTC_OFFSET',
    kind: 'firmware/settings.py',
    defaultOrValue: '"Australia/Perth" / 8 * 3600',
    description:
      'IANA zone for Open-Meteo daily highs and fixed UTC offset in seconds for Pico NTP clock math (manual update required for DST).',
    sourcePath: 'firmware/settings.example.py',
  },
  {
    id: 'cfg-key',
    tab: 'config',
    name: 'KEY (pair.bin)',
    kind: 'firmware/settings.py',
    defaultOrValue: '32 bytes from pair.bin',
    description:
      'Loaded directly from pair.bin on Pico flash; raises ValueError if length != 32 bytes.',
    sourcePath: 'firmware/settings.example.py',
  },
  {
    id: 'env-localappdata',
    tab: 'config',
    name: 'LOCALAPPDATA',
    kind: 'Windows Env Var',
    defaultOrValue: '%LOCALAPPDATA%\\EinkDisplay',
    description:
      'Runtime directory storing pair.bin, glyphs.txt, PicoGuard.exe, scripts, provider.txt, ip.txt, status.txt, startup.log, rotate.flag, and CSV caches.',
    sourcePath: 'Install.ps1',
  },
  {
    id: 'env-guard',
    tab: 'config',
    name: 'PICO_GUARD',
    kind: 'Windows Env Var',
    defaultOrValue: '"1" when supervised',
    description:
      'Set by PicoGuard.exe when spawning Monitor.ps1 so the tray app knows it is under watchdog supervision.',
    sourcePath: 'windows/PicoGuard.cs',
  },
  {
    id: 'env-gh',
    tab: 'config',
    name: 'GH_PROMPT_DISABLED',
    kind: 'Windows Env Var',
    defaultOrValue: '"1"',
    description:
      'Passed to gh.exe subprocesses in GitHubUsage.ps1 to guarantee non-interactive execution inside the hidden tray runspace.',
    sourcePath: 'windows/GitHubUsage.ps1',
  },
  // LAN Protocol & Hardware
  {
    id: 'proto-udp',
    tab: 'protocol',
    name: 'UDP Discovery (:48296)',
    kind: '52-byte Broadcast',
    defaultOrValue: '"INK2" + 16 B GUID + 32 B HMAC',
    description:
      'Broadcast to 255.255.255.255:48296; Pico replies with HMAC-SHA256("here" + query). Matched IPv4 is cached to ip.txt.',
    sourcePath: 'windows/Wireless.ps1',
  },
  {
    id: 'proto-tcp-nonce',
    tab: 'protocol',
    name: 'TCP Challenge (:48296)',
    kind: '48-byte Handshake',
    defaultOrValue: '16 B nonce + 32 B HMAC("panel" + nonce)',
    description:
      'Pico initiates every TCP connection with a fresh 16-byte nonce authenticated with pair.bin to prevent replay attacks.',
    sourcePath: 'firmware/main.py',
  },
  {
    id: 'proto-tcp-frame',
    tab: 'protocol',
    name: 'TCP Signed Frame (:48296)',
    kind: '4,777-byte Payload',
    defaultOrValue: '4,736 B bitmap + 9 B footer + 32 B HMAC',
    description:
      'PC sends frame + HMAC("image" + nonce + payload). Pico returns HMAC("done" + nonce + result) + SKIP / MONO PARTIAL / MONO FULL.',
    sourcePath: 'firmware/main.py',
  },
  {
    id: 'proto-spi',
    tab: 'protocol',
    name: 'SPI(1) Panel Bus',
    kind: 'Hardware Interface',
    defaultOrValue: '4 MHz · GP8–GP13',
    description:
      'DIN GP11, CLK GP10, CS GP9, DC GP8, RST GP12, BUSY GP13 (PULL_UP), VSYS & GND. Waveshare Pico-ePaper-2.9 SKU 19408 only.',
    sourcePath: 'PARTS.md',
  },
  // Explicit Limitations
  {
    id: 'lim-plaintext',
    tab: 'limitations',
    name: 'Plaintext LAN Transport',
    kind: 'Security Trade-Off',
    defaultOrValue: 'Authenticated only (no TLS)',
    description:
      'LAN frames use HMAC-SHA256 authentication over plaintext TCP/UDP. Run only on a trusted local network and keep settings.py, pair.bin, and backups private.',
    sourcePath: 'README.md',
  },
  {
    id: 'lim-dst',
    tab: 'limitations',
    name: 'Fixed UTC_OFFSET (No Auto-DST)',
    kind: 'Firmware Limitation',
    defaultOrValue: 'Manual settings.py edit',
    description:
      'The Pico applies a static UTC_OFFSET in seconds on top of NTP time; update firmware/settings.py manually when daylight saving time changes.',
    sourcePath: 'firmware/settings.example.py',
  },
  {
    id: 'lim-platform',
    tab: 'limitations',
    name: 'Windows Host & 2.4 GHz Wi-Fi Only',
    kind: 'Platform Scope',
    defaultOrValue: 'PowerShell 5.1 + .NET 4.x',
    description:
      'Host collector, tray app, Segoe UI font generator, and PicoGuard compilation require Windows PowerShell 5.1 and .NET Framework 4.x csc.exe. Pico 2 W supports 2.4 GHz Wi-Fi only.',
    sourcePath: 'AI-INSTALL.md',
  },
  {
    id: 'lim-panel',
    tab: 'limitations',
    name: 'Waveshare B V4 Tri-Colour Incompatible',
    kind: 'Hardware Constraint',
    defaultOrValue: 'SKU 19408 monochrome only',
    description:
      'firmware/epd_mono.py targets the monochrome black-and-white 296 × 128 Pico-ePaper-2.9 (SKU 19408). The B V4 tri-colour board uses a different controller driver.',
    sourcePath: 'PARTS.md',
  },
  {
    id: 'lim-case',
    tab: 'limitations',
    name: 'Normal Case Physical Print Unconfirmed',
    kind: 'Enclosure Status',
    defaultOrValue: 'Slim Snap-Fit verified',
    description:
      'Print-guide.md explicitly notes that only the Slim Snap-Fit build has been confirmed in a physical test; test Fit-check.stl and Snap-test.stl before full prints.',
    sourcePath: 'Case/Print-guide.md',
  },
  {
    id: 'lim-hooks',
    tab: 'limitations',
    name: 'Claude & Gemini Hook Live Verification',
    kind: 'Provider Verification',
    defaultOrValue: 'Sample events verified',
    description:
      'Provider guides note that Claude Code statusLine and Gemini CLI AfterModel hooks were tested with sample events, with live subscription/session verification still pending.',
    sourcePath: 'docs/providers/claude.md',
  },
];

export const AI_INSTALL_PROMPT = `Follow AI-INSTALL.md to set up QuotaInk on my Windows PC and Pico. Check what is already installed, help me choose a provider, and verify the display receives a Wi-Fi update. Pause for me to enter private settings locally and confirm before replacing anything on the Pico.

AI-INSTALL.md can be found at https://github.com/IPandral/QuotaInk/blob/main/AI-INSTALL.md`;
