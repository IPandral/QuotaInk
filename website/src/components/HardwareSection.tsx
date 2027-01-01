import {
  CheckCircle2,
  Clock,
  Cpu,
  Download,
  ExternalLink,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import { REPO_BLOB_BASE, REPO_RAW_BASE } from '../data/quotaink';

const HIGHLIGHTS = [
  {
    icon: Layers,
    title: '8 Live Sources',
    body: 'Switch providers from the Windows tray without reflashing.',
    tag: '30s sync',
  },
  {
    icon: Cpu,
    title: 'Crisp Partial Refresh',
    body: 'Skips identical frames and runs a full clear every 5 updates.',
    tag: 'SPI 4 MHz',
  },
  {
    icon: Clock,
    title: '90s Offline Clock',
    body: 'Auto-switches to NTP time and Open-Meteo weather when PC sleeps.',
    tag: 'Autonomous',
  },
  {
    icon: ShieldCheck,
    title: 'Signed LAN + Guard',
    body: 'HMAC-SHA256 paired frames with a self-healing C# watchdog.',
    tag: 'Port :48296',
  },
];

const CASES = [
  {
    name: 'Slim Snap-Fit',
    badge: 'Recommended',
    verified: true,
    image: './images/case-slim.png',
    depth: '22.2 mm',
    internal: '18 mm',
    clearance: '4 mm',
    note: '4 PETG locking clips confirmed flush under cable tension. Fits compact Micro-USB plugs.',
    snapZip: 'downloads/Pico-Desk-Case-Slim-Snap-Fit.zip',
    slipZip: 'downloads/Pico-Desk-Case-Slim.zip',
    guide: 'Case-Slim/Print-guide.md',
  },
  {
    name: 'Normal Snap-Fit',
    badge: '+5 mm Depth',
    verified: false,
    image: './images/case-normal.png',
    depth: '27.2 mm',
    internal: '23 mm',
    clearance: '6 mm',
    note: 'Extra rear room for bulky Micro-USB housings or stiff strain relief. Includes 15°/25°/35° stands.',
    snapZip: 'downloads/Pico-Desk-Case-Normal-Snap-Fit.zip',
    slipZip: 'downloads/Pico-Desk-Case-Normal.zip',
    guide: 'Case/Print-guide.md',
  },
];

export function HardwareSection() {
  return (
    <section id="hardware" className="scroll-mt-16 border-b border-white/[0.07] py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-signal-green">
            Hardware &amp; Enclosures
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-epaper-50 sm:text-4xl">
            Designed for a quiet desk
          </h2>
        </div>

        {/* Desk photo + 4 crisp visual highlights */}
        <div className="mt-10 grid gap-5 lg:grid-cols-12">
          <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-obsidian-900 lg:col-span-6">
            <img
              src="./images/display-on-desk.jpg"
              alt="Working 2.9-inch QuotaInk e-ink display lying flat on a desk"
              loading="lazy"
              className="h-full min-h-[260px] w-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-obsidian-950/90 via-obsidian-950/40 to-transparent p-5">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-obsidian-950/80 px-3 py-1 font-mono text-[11px] text-epaper-100 backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-signal-green" />
                Waveshare 2.9&quot; Mono · Flat or angled desk stand
              </span>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex flex-col justify-between rounded-3xl border border-white/[0.08] bg-obsidian-900/75 p-5 transition hover:border-white/15"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-signal-green">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="font-mono text-[11px] text-epaper-300/75">{item.tag}</span>
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-epaper-50">{item.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-epaper-300">{item.body}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3D-Printable Cases — clean side-by-side visual cards */}
        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {CASES.map((item) => (
            <div
              key={item.name}
              className={`overflow-hidden rounded-3xl border bg-obsidian-900/75 transition ${
                item.verified ? 'border-signal-green/40' : 'border-white/[0.08]'
              }`}
            >
              <div className="relative bg-[#e6ebf0] p-3">
                <img
                  src={item.image}
                  alt={`${item.name} 3D-printed desk enclosure render`}
                  loading="lazy"
                  className="mx-auto aspect-[1360/900] w-full rounded-2xl object-cover"
                />
                <div className="absolute left-5 top-5 flex flex-wrap gap-1.5 font-mono text-[11px]">
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-semibold backdrop-blur-md ${
                      item.verified
                        ? 'bg-obsidian-950/90 text-signal-green'
                        : 'bg-obsidian-950/80 text-epaper-100'
                    }`}
                  >
                    {item.badge}
                  </span>
                  {item.verified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-obsidian-950/80 px-2.5 py-0.5 text-epaper-100 backdrop-blur-md">
                      <CheckCircle2 className="h-3 w-3 text-signal-green" />
                      Print Verified
                    </span>
                  )}
                </div>
              </div>

              <div className="p-5 sm:p-6">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-lg font-bold text-epaper-50">{item.name}</h3>
                  <span className="font-mono text-xs text-epaper-300/75">STL + STEP · CC BY 4.0</span>
                </div>
                <p className="mt-1.5 text-sm text-epaper-300">{item.note}</p>

                <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl border border-white/[0.07] bg-obsidian-950/70 p-3 text-center font-mono">
                  <div>
                    <div className="text-[10px] text-epaper-300/65">DEPTH</div>
                    <div className="mt-0.5 text-xs font-bold text-epaper-50">{item.depth}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-epaper-300/65">INTERNAL</div>
                    <div className="mt-0.5 text-xs font-bold text-epaper-50">{item.internal}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-epaper-300/65">CLEARANCE</div>
                    <div className="mt-0.5 text-xs font-bold text-epaper-50">{item.clearance}</div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 font-mono text-xs">
                  <a
                    href={`${REPO_RAW_BASE}/${item.snapZip}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-epaper-100 px-3.5 py-1.5 font-semibold text-obsidian-950 transition hover:bg-epaper-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Snap-Fit ZIP</span>
                  </a>
                  <a
                    href={`${REPO_RAW_BASE}/${item.slipZip}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-epaper-200 transition hover:border-white/20 hover:text-epaper-50"
                  >
                    <span>Slip-Fit ZIP</span>
                  </a>
                  <a
                    href={`${REPO_BLOB_BASE}/${item.guide}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-auto inline-flex items-center gap-1 text-epaper-300 transition hover:text-signal-green"
                  >
                    <span>Print Guide</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
